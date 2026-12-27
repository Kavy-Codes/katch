// ============================================================================
// Katch Server — Room Manager
// Manages rooms, 6-character room codes, player sessions, and cleanups.
// ============================================================================

import crypto from 'node:crypto';
import type { GameConfig, Player } from '@katch/engine';
import { createGame } from '@katch/engine';
import type { Room, ClientSession } from './types.js';

// Alphabet without confusing characters (O, 0, I, 1, L)
const ROOM_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const cleanName = (value: unknown, fallback: string): string => {
  const name = String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 15);
  return name || fallback;
};

export class RoomManager {
  private roomsByCode = new Map<string, Room>();
  private roomsById = new Map<string, Room>();
  private sessionsByToken = new Map<string, ClientSession>();
  private sessionsBySocket = new Map<string, ClientSession>();

  constructor() {
    // Periodic cleanup of idle rooms every 2 minutes
    setInterval(() => this.cleanupIdleRooms(), 2 * 60 * 1000);
  }

  public createRoom(hostName: string, config?: Partial<GameConfig>): { room: Room; session: ClientSession } {
    const code = this.generateUniqueRoomCode();
    const roomId = crypto.randomUUID();
    const hostPlayerId = crypto.randomUUID();
    const sessionToken = crypto.randomBytes(24).toString('hex');

    const hostPlayer: Player = {
      id: hostPlayerId,
      name: cleanName(hostName, 'Player 1'),
      isHost: true,
      isReady: true,
      isConnected: true,
      isEliminated: false,
      wordsPlayed: 0,
      eliminatedRound: null,
      eliminationReason: null,
    };

    const initialGameState = createGame(roomId, config, [hostPlayer]);

    const room: Room = {
      id: roomId,
      code,
      hostId: hostPlayerId,
      gameState: initialGameState,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
      timerInterval: null,
      disconnectGraceTimers: new Map(),
    };

    const session: ClientSession = {
      playerId: hostPlayerId,
      roomCode: code,
      sessionToken,
      socketId: '',
      playerName: hostPlayer.name,
      issuedAt: Date.now(),
    };

    this.roomsByCode.set(code, room);
    this.roomsById.set(roomId, room);
    this.sessionsByToken.set(sessionToken, session);

    return { room, session };
  }

  public joinRoom(code: string, playerName: string): { room: Room; session: ClientSession } {
    const cleanCode = code.trim().toUpperCase();
    const room = this.roomsByCode.get(cleanCode);

    if (!room) {
      throw new Error('ROOM_NOT_FOUND');
    }

    if (room.gameState.phase !== 'LOBBY') {
      throw new Error('GAME_IN_PROGRESS');
    }

    if (room.gameState.players.length >= room.gameState.config.maxPlayers) {
      throw new Error('ROOM_FULL');
    }

    const playerId = crypto.randomUUID();
    const sessionToken = crypto.randomBytes(24).toString('hex');

    const newPlayer: Player = {
      id: playerId,
      name: cleanName(playerName, `Player ${room.gameState.players.length + 1}`),
      isHost: false,
      isReady: false,
      isConnected: true,
      isEliminated: false,
      wordsPlayed: 0,
      eliminatedRound: null,
      eliminationReason: null,
    };

    room.gameState.players.push(newPlayer);
    room.gameState.activePlayerIds.push(playerId);
    room.lastActiveAt = Date.now();

    const session: ClientSession = {
      playerId,
      roomCode: cleanCode,
      sessionToken,
      socketId: '',
      playerName: newPlayer.name,
      issuedAt: Date.now(),
    };

    this.sessionsByToken.set(sessionToken, session);

    return { room, session };
  }

  public getRoomByCode(code: string): Room | undefined {
    return this.roomsByCode.get(code.trim().toUpperCase());
  }

  public getRoomById(id: string): Room | undefined {
    return this.roomsById.get(id);
  }

  public getSessionByToken(token: string): ClientSession | undefined {
    const session = this.sessionsByToken.get(token);
    if (!session) return undefined;
    if (Date.now() - session.issuedAt > 24 * 60 * 60 * 1000) {
      this.sessionsByToken.delete(token);
      this.sessionsBySocket.delete(session.socketId);
      return undefined;
    }
    return session;
  }

  public getSessionBySocket(socketId: string): ClientSession | undefined {
    return this.sessionsBySocket.get(socketId);
  }

  public linkSocketToSession(socketId: string, session: ClientSession): void {
    session.socketId = socketId;
    this.sessionsBySocket.set(socketId, session);
  }

  public removeSocket(socketId: string): ClientSession | undefined {
    const session = this.sessionsBySocket.get(socketId);
    if (session) {
      this.sessionsBySocket.delete(socketId);
    }
    return session;
  }

  public leaveRoom(room: Room, playerId: string): { remainingPlayers: number; newHostId: string | null } {
    room.gameState.players = room.gameState.players.filter(p => p.id !== playerId);
    room.gameState.activePlayerIds = room.gameState.activePlayerIds.filter(id => id !== playerId);
    room.lastActiveAt = Date.now();

    if (room.gameState.players.length === 0) {
      this.deleteRoom(room);
      return { remainingPlayers: 0, newHostId: null };
    }

    let newHostId: string | null = null;
    if (room.hostId === playerId) {
      const nextHost = room.gameState.players[0];
      nextHost.isHost = true;
      room.hostId = nextHost.id;
      newHostId = nextHost.id;
    }

    return { remainingPlayers: room.gameState.players.length, newHostId };
  }

  public deleteRoom(room: Room): void {
    if (room.timerInterval) {
      clearInterval(room.timerInterval);
      room.timerInterval = null;
    }
    for (const timer of room.disconnectGraceTimers.values()) {
      clearTimeout(timer);
    }
    room.disconnectGraceTimers.clear();

    this.roomsByCode.delete(room.code);
    this.roomsById.delete(room.id);
  }

  private cleanupIdleRooms(): void {
    const now = Date.now();
    const MAX_IDLE_MS = 20 * 60 * 1000; // 20 minutes

    for (const room of this.roomsByCode.values()) {
      if (now - room.lastActiveAt > MAX_IDLE_MS) {
        console.log(`[RoomManager] Cleaning up idle room ${room.code}`);
        this.deleteRoom(room);
      }
    }
  }

  private generateUniqueRoomCode(): string {
    let code: string;
    let attempts = 0;
    do {
      code = '';
      const limit = 256 - (256 % ROOM_CODE_ALPHABET.length);
      while (code.length < 6) {
        for (const byte of crypto.randomBytes(6)) {
          if (byte < limit && code.length < 6) code += ROOM_CODE_ALPHABET[byte];
        }
      }
      attempts++;
    } while (this.roomsByCode.has(code) && attempts < 100);

    return code;
  }
}
