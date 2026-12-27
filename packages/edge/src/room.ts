// ============================================================================
// Katch — Room Durable Object
// One authoritative room per invite code. No heartbeat: turn deadlines are
// alarm-driven, and clients animate locally then submit for server validation.
// ============================================================================

import { DurableObject } from 'cloudflare:workers';
import type { GameConfig, GameState, Player } from '@katch/engine';
import { createGame, startGame, submitMove, expireTurn, computeMatchStats, validateConfig } from '@katch/engine';
import { dictionaryFor, randomStartingWord } from './dictionary.js';
import type {
  AckMessage,
  ClientMessage,
  ServerMessage,
  SocketAttachment,
} from './protocol.js';

type AlarmKind = 'countdown' | 'turn' | 'grace';

interface PendingAlarm {
  kind: AlarmKind;
  at: number;
  playerId?: string;
}

interface RoomSession {
  playerId: string;
  playerName: string;
  issuedAt: number;
}

interface RoomState {
  code: string;
  id: string;
  hostId: string;
  gameState: GameState;
  sessions: Record<string, RoomSession>;
  lastActiveAt: number;
  countdown: number | null;
  turnExpiresAt: number | null;
  pendingAlarms: PendingAlarm[];
}

export interface Env {
  ROOM: DurableObjectNamespace<RoomDO>;
}

export class RoomDO extends DurableObject<Env> {
  private state: RoomState | null = null;
  private readonly ready: Promise<void>;
  private readonly eventHits = new Map<string, { count: number; resetAt: number }>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    // Never set an alarm in the constructor: an alarm may be firing right now.
    this.ready = ctx.storage.get<RoomState>('room').then((saved) => {
      this.state = saved ?? null;
    });
  }

  private async room(): Promise<RoomState> {
    await this.ready;
    if (!this.state) throw new Error('ROOM_NOT_INITIALIZED');
    return this.state;
  }

  private async persist(): Promise<void> {
    if (this.state) await this.ctx.storage.put('room', this.state);
  }

  // -------------------------------------------------------------------------
  // Room lifecycle (called by the Worker over RPC before the socket connects)
  // -------------------------------------------------------------------------

  async create(input: {
    code: string;
    roomId: string;
    hostId: string;
    sessionToken: string;
    playerName: string;
    config: Partial<GameConfig>;
  }): Promise<GameState> {
    await this.ready;
    const host: Player = {
      id: input.hostId,
      name: input.playerName.slice(0, 15) || 'Player 1',
      isHost: true,
      isReady: true,
      isConnected: true,
      isEliminated: false,
      wordsPlayed: 0,
      eliminatedRound: null,
      eliminationReason: null,
    };

    this.state = {
      code: input.code,
      id: input.roomId,
      hostId: input.hostId,
      gameState: createGame(input.roomId, input.config, [host]),
      sessions: {
        [input.sessionToken]: { playerId: input.hostId, playerName: host.name, issuedAt: Date.now() },
      },
      lastActiveAt: Date.now(),
      countdown: null,
      turnExpiresAt: null,
      pendingAlarms: [],
    };
    await this.persist();
    return this.state.gameState;
  }

  async join(input: {
    playerName: string;
    sessionToken: string;
  }): Promise<{ playerId: string; playerName: string; gameState: GameState }> {
    const state = await this.room();
    if (state.gameState.phase !== 'LOBBY') throw new Error('GAME_IN_PROGRESS');
    if (state.gameState.players.length >= state.gameState.config.maxPlayers) {
      throw new Error('ROOM_FULL');
    }

    const playerId = crypto.randomUUID();
    const name = input.playerName.trim().slice(0, 15) || `Player ${state.gameState.players.length + 1}`;
    const player: Player = {
      id: playerId,
      name,
      isHost: false,
      isReady: false,
      isConnected: true,
      isEliminated: false,
      wordsPlayed: 0,
      eliminatedRound: null,
      eliminationReason: null,
    };

    state.gameState.players.push(player);
    state.gameState.activePlayerIds.push(playerId);
    state.sessions[input.sessionToken] = { playerId, playerName: name, issuedAt: Date.now() };
    state.lastActiveAt = Date.now();
    await this.persist();

    this.broadcast('lobby:update', this.lobbyPayload(state));
    return { playerId, playerName: name, gameState: state.gameState };
  }

  async validateSession(token: string): Promise<{
    playerId: string;
    playerName: string;
    gameState: GameState;
  } | null> {
    const state = await this.room();
    const session = state.sessions[token];
    if (!session) return null;
    if (Date.now() - session.issuedAt > 24 * 60 * 60 * 1000) {
      delete state.sessions[token];
      await this.persist();
      return null;
    }
    return { ...session, gameState: state.gameState };
  }

  // -------------------------------------------------------------------------
  // WebSocket (Hibernation API)
  // -------------------------------------------------------------------------

  async fetch(request: Request): Promise<Response> {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected websocket', { status: 400 });
    }

    const token = new URL(request.url).searchParams.get('token') ?? '';
    const state = await this.room();
    const session = state.sessions[token];
    if (!session) return new Response('Invalid session', { status: 403 });

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ token, playerId: session.playerId } as SocketAttachment);

    const player = state.gameState.players.find((p) => p.id === session.playerId);
    if (player) player.isConnected = true;
    await this.persist();

    this.send(server, 'state:sync', {
      success: true,
      roomCode: state.code,
      roomId: state.id,
      playerId: session.playerId,
      sessionToken: token,
      fullGameState: state.gameState,
    });
    this.broadcast('player:reconnected', {
      playerId: session.playerId,
      playerName: session.playerName,
    });
    return new Response(null, { status: 101, webSocket: client });
  }

  private allowEvent(playerId: string): boolean {
    const now = Date.now();
    const entry = this.eventHits.get(playerId);
    if (!entry || now >= entry.resetAt) {
      if (this.eventHits.size > 100) this.eventHits.clear();
      this.eventHits.set(playerId, { count: 1, resetAt: now + 60_000 });
      return true;
    }
    entry.count += 1;
    return entry.count <= 60;
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    let msg: ClientMessage;
    try {
      msg = JSON.parse(
        typeof message === 'string' ? message : new TextDecoder().decode(message)
      ) as ClientMessage;
    } catch {
      return;
    }

    const attachment = ws.deserializeAttachment() as SocketAttachment | null;
    const state = await this.room();
    const session = attachment ? state.sessions[attachment.token] : undefined;
    if (!session || !attachment) {
      if (msg.id) this.send(ws, 'ack', { ackId: msg.id, ok: false, response: { error: 'SESSION_EXPIRED' } } satisfies AckMessage);
      return;
    }

    const ack = (ok: boolean, response: any = {}) => {
      if (msg.id) this.send(ws, 'ack', { ackId: msg.id, ok, response } satisfies AckMessage);
    };

    if (!this.allowEvent(attachment.playerId)) {
      ack(false, { error: 'RATE_LIMITED' });
      return;
    }

    switch (msg.event) {
      case 'lobby:ready': {
        if (state.gameState.phase !== 'LOBBY') return;
        const player = state.gameState.players.find((p) => p.id === attachment.playerId);
        if (player) {
          player.isReady = Boolean(msg.payload?.isReady);
          await this.persist();
          this.broadcast('lobby:update', this.lobbyPayload(state));
        }
        ack(true);
        return;
      }

      case 'lobby:config': {
        if (state.hostId !== attachment.playerId || state.gameState.phase !== 'LOBBY') return;
        const partial = msg.payload as Partial<GameConfig> | null;
        if (!partial || typeof partial !== 'object') {
          ack(false, { error: 'INVALID_CONFIG' });
          return;
        }
        const next: Partial<GameConfig> = { ...state.gameState.config };
        if (typeof partial.turnDuration === 'number') next.turnDuration = partial.turnDuration;
        if (typeof partial.wordLength === 'number') next.wordLength = partial.wordLength;
        if (typeof partial.mode === 'string') next.mode = partial.mode;
        state.gameState.config = validateConfig(next);
        await this.persist();
        this.broadcast('lobby:update', this.lobbyPayload(state));
        ack(true);
        return;
      }

      case 'lobby:start': {
        if (state.hostId !== attachment.playerId) {
          this.send(ws, 'room:error', { message: 'Only the room host can start the game' });
          return;
        }
        if (state.gameState.players.length < 2 && state.gameState.config.mode !== 'practice') {
          this.send(ws, 'room:error', { message: 'Need at least 2 players to start' });
          return;
        }
        if (state.gameState.phase !== 'LOBBY') return;

        state.gameState.phase = 'COUNTDOWN';
        state.countdown = 3;
        await this.persist();
        this.broadcast('game:countdown', { count: 3 });
        await this.schedule('countdown', Date.now() + 1000);
        ack(true);
        return;
      }

      case 'game:submit': {
        if (state.gameState.phase !== 'PLAYING') {
          ack(false, { success: false, result: { valid: false, reason: 'GAME_NOT_ACTIVE' } });
          return;
        }
        const { state: next, result } = submitMove(
          state.gameState,
          { playerId: attachment.playerId, word: String(msg.payload?.word ?? ''), timestamp: Date.now() },
          dictionaryFor(state.gameState.config.wordLength)
        );
        if (!result.valid) {
          ack(false, { success: false, result });
          this.send(ws, 'game:invalid', { reason: result.reason || 'INVALID_TRANSFORMATION' });
          return;
        }

        state.gameState = next;
        state.lastActiveAt = Date.now();
        const lastEntry = next.wordHistory[next.wordHistory.length - 1];
        await this.persist();
        this.broadcast('game:valid', {
          word: lastEntry.word,
          changedIndex: lastEntry.changedIndex,
          playerId: attachment.playerId,
          playerName: lastEntry.playerName,
          nextPlayerId: next.activePlayerIds[next.currentPlayerIndex],
          turnStartTime: next.turnStartTime,
          turnDuration: next.config.turnDuration,
          round: next.round,
          fullGameState: next,
        });
        await this.armTurn();
        ack(true, { success: true, result });
        return;
      }

      case 'game:giveup': {
        if (state.gameState.phase === 'PLAYING') await this.eliminate(attachment.playerId, 'GAVE_UP');
        ack(true);
        return;
      }

      case 'game:rematch': {
        if (state.gameState.phase !== 'GAME_OVER') return;
        state.pendingAlarms = [];
        state.countdown = null;
        state.turnExpiresAt = null;
        state.gameState.phase = 'LOBBY';
        state.gameState.turnPhase = 'AWAITING_INPUT';
        state.gameState.currentWord = '';
        state.gameState.wordHistory = [];
        state.gameState.round = 1;
        state.gameState.winner = null;
        state.gameState.players = state.gameState.players.map((p) => ({
          ...p,
          isReady: p.isHost,
          isEliminated: false,
          wordsPlayed: 0,
          eliminatedRound: null,
          eliminationReason: null,
        }));
        state.gameState.activePlayerIds = state.gameState.players.map((p) => p.id);
        await this.persist();
        this.broadcast('lobby:update', this.lobbyPayload(state));
        ack(true);
        return;
      }

      case 'game:reaction': {
        const emoji = msg.payload?.emoji;
        if (typeof emoji !== 'string' || !/^[0-9a-f]{3,16}$/.test(emoji)) {
          ack(false, { error: 'INVALID_REACTION' });
          return;
        }
        this.broadcast('game:reaction', {
          playerId: attachment.playerId,
          playerName: session.playerName,
          emoji,
        });
        ack(true);
        return;
      }

      default:
        ack(false, { error: 'UNKNOWN_EVENT' });
    }
  }

  async webSocketClose(
    ws: WebSocket,
    _code: number,
    _reason: string,
    _wasClean: boolean
  ): Promise<void> {
    const attachment = ws.deserializeAttachment() as SocketAttachment | null;
    if (!attachment) return;
    const state = await this.room();
    const player = state.gameState.players.find((p) => p.id === attachment.playerId);
    if (!player) return;

    player.isConnected = false;
    await this.persist();
    this.broadcast('player:disconnected', {
      playerId: player.id,
      playerName: player.name,
    });

    if (state.gameState.phase === 'PLAYING') {
      await this.schedule('grace', Date.now() + 15000, player.id);
    } else if (state.gameState.phase === 'LOBBY') {
      await this.schedule('grace', Date.now() + 30000, player.id);
    }
  }

  async webSocketError(_ws: WebSocket, _error: Error): Promise<void> {
    // Hibernation requires the handler to exist; no action needed.
  }

  // -------------------------------------------------------------------------
  // Alarm-driven countdown / turn expiry / disconnect grace
  // -------------------------------------------------------------------------

  async alarm(): Promise<void> {
    const state = await this.room();
    const now = Date.now();
    const due = state.pendingAlarms.filter((a) => a.at <= now);
    state.pendingAlarms = state.pendingAlarms.filter((a) => a.at > now);
    await this.persist();

    for (const item of due) {
      if (item.kind === 'countdown') await this.tickCountdown();
      else if (item.kind === 'turn') await this.expireActiveTurn();
      else if (item.kind === 'grace' && item.playerId) await this.handleGrace(item.playerId);
    }
    await this.rescheduleNext();
  }

  private async tickCountdown(): Promise<void> {
    const state = await this.room();
    if (state.gameState.phase !== 'COUNTDOWN') return;
    const next = (state.countdown ?? 3) - 1;
    state.countdown = next;
    if (next > 0) {
      await this.persist();
      this.broadcast('game:countdown', { count: next });
      await this.schedule('countdown', Date.now() + 1000);
      return;
    }
    await this.beginMatch();
  }

  private async beginMatch(): Promise<void> {
    const state = await this.room();
    try {
      state.gameState = startGame(
        state.gameState,
        randomStartingWord(state.gameState.config.wordLength)
      );
      state.gameState.phase = 'PLAYING';
      state.countdown = null;
      await this.persist();
      this.broadcast('game:start', { gameState: state.gameState });
      await this.armTurn();
    } catch (err: any) {
      this.broadcast('room:error', { message: err?.message || 'Failed to start match' });
    }
  }

  private async armTurn(): Promise<void> {
    const state = await this.room();
    const expiresAt = state.gameState.turnStartTime + state.gameState.config.turnDuration * 1000;
    state.turnExpiresAt = expiresAt;
    await this.persist();
    await this.schedule('turn', expiresAt);
  }

  private async expireActiveTurn(): Promise<void> {
    const state = await this.room();
    if (state.gameState.phase !== 'PLAYING') return;
    if (Date.now() < (state.turnExpiresAt ?? 0)) {
      await this.schedule('turn', state.turnExpiresAt!);
      return;
    }
    const activeId = state.gameState.activePlayerIds[state.gameState.currentPlayerIndex];
    if (activeId) await this.eliminate(activeId, 'TIMEOUT');
  }

  private async eliminate(playerId: string, reason: 'TIMEOUT' | 'GAVE_UP' | 'DISCONNECTED'): Promise<void> {
    const state = await this.room();
    if (state.gameState.phase !== 'PLAYING') return;

    state.gameState = expireTurn(state.gameState, playerId);
    state.turnExpiresAt = null;
    state.pendingAlarms = state.pendingAlarms.filter((a) => a.kind !== 'turn');
    await this.persist();

    const eliminated = state.gameState.players.find((p) => p.id === playerId);
    this.broadcast('game:elimination', {
      playerId,
      playerName: eliminated?.name || 'Player',
      reason,
      remainingPlayerIds: state.gameState.activePlayerIds,
    });

    if (state.gameState.phase === 'GAME_OVER') {
      this.broadcast('game:over', {
        winnerId: state.gameState.winner,
        stats: computeMatchStats(state.gameState),
        fullGameState: state.gameState,
      });
      return;
    }

    this.broadcast('game:turn', {
      currentPlayerId: state.gameState.activePlayerIds[state.gameState.currentPlayerIndex],
      turnStartTime: state.gameState.turnStartTime,
      turnDuration: state.gameState.config.turnDuration,
      word: state.gameState.currentWord,
      fullGameState: state.gameState,
    });
    await this.armTurn();
  }

  private async handleGrace(playerId: string): Promise<void> {
    const state = await this.room();
    const player = state.gameState.players.find((p) => p.id === playerId);
    if (!player || player.isConnected) return;

    if (state.gameState.phase === 'PLAYING') {
      await this.eliminate(playerId, 'DISCONNECTED');
      return;
    }
    if (state.gameState.phase === 'LOBBY') {
      state.gameState.players = state.gameState.players.filter((p) => p.id !== playerId);
      state.gameState.activePlayerIds = state.gameState.activePlayerIds.filter((id) => id !== playerId);
      for (const [token, session] of Object.entries(state.sessions)) {
        if (session.playerId === playerId) delete state.sessions[token];
      }
      if (state.hostId === playerId && state.gameState.players[0]) {
        state.hostId = state.gameState.players[0].id;
        state.gameState.players[0].isHost = true;
      }
      await this.persist();
      this.broadcast('lobby:update', this.lobbyPayload(state));
    }
  }

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  private async schedule(kind: AlarmKind, at: number, playerId?: string): Promise<void> {
    const state = await this.room();
    state.pendingAlarms.push({ kind, at, playerId });
    await this.persist();
    await this.rescheduleNext();
  }

  private async rescheduleNext(): Promise<void> {
    const state = await this.room();
    let next: PendingAlarm | null = null;
    for (const alarm of state.pendingAlarms) {
      if (!next || alarm.at < next.at) next = alarm;
    }
    if (next) await this.ctx.storage.setAlarm(next.at);
    else await this.ctx.storage.deleteAlarm();
  }

  private lobbyPayload(state: RoomState) {
    return {
      players: state.gameState.players,
      config: state.gameState.config,
      fullGameState: state.gameState,
    };
  }

  private send(ws: WebSocket, event: string, payload: any): void {
    try {
      ws.send(JSON.stringify({ event, payload } satisfies ServerMessage));
    } catch {
      // Socket already closing — harmless.
    }
  }

  private broadcast(event: string, payload: any): void {
    const message = JSON.stringify({ event, payload } satisfies ServerMessage);
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.send(message);
      } catch {
        // Ignore dead sockets; close handler will clean them up.
      }
    }
  }
}
