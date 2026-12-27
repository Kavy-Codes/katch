// ============================================================================
// Katch Server — Socket Event Handlers
// Routes incoming Socket.IO events to RoomManager and GameController.
// ============================================================================

import { validateConfig } from '@katch/engine';
import type { Server, Socket } from 'socket.io';
import type { RoomManager } from './room-manager.js';
import type { GameController } from './game-controller.js';
import type { CreateRoomPayload, JoinRoomPayload, SubmitWordPayload, ReconnectPayload } from './types.js';

export function registerSocketHandlers(
  io: Server,
  socket: Socket,
  roomManager: RoomManager,
  gameController: GameController
): void {
  // Per-connection event throttle. 60 events per minute is far above normal play.
  let hits = 0;
  let resetAt = Date.now() + 60_000;
  socket.use((_packet, next) => {
    const now = Date.now();
    if (now >= resetAt) {
      hits = 0;
      resetAt = now + 60_000;
    }
    hits += 1;
    next(hits > 60 ? new Error('RATE_LIMITED') : undefined);
  });

  // 1. Create Room
  socket.on('room:create', ({ playerName, config }: CreateRoomPayload, callback) => {
    try {
      const { room, session } = roomManager.createRoom(playerName, config);
      roomManager.linkSocketToSession(socket.id, session);
      socket.join(room.code);

      const response = {
        success: true,
        roomCode: room.code,
        roomId: room.id,
        playerId: session.playerId,
        sessionToken: session.sessionToken,
        roomState: room.gameState,
      };

      if (typeof callback === 'function') callback(response);
      socket.emit('room:created', response);
    } catch (err: any) {
      const errResponse = { success: false, error: err.message || 'Failed to create room' };
      if (typeof callback === 'function') callback(errResponse);
      socket.emit('room:error', errResponse);
    }
  });

  // 2. Join Room
  socket.on('room:join', ({ roomCode, playerName }: JoinRoomPayload, callback) => {
    try {
      const { room, session } = roomManager.joinRoom(roomCode, playerName);
      roomManager.linkSocketToSession(socket.id, session);
      socket.join(room.code);

      const response = {
        success: true,
        roomCode: room.code,
        roomId: room.id,
        playerId: session.playerId,
        sessionToken: session.sessionToken,
        roomState: room.gameState,
      };

      if (typeof callback === 'function') callback(response);
      socket.emit('room:joined', response);

      // Notify others in room
      io.to(room.code).emit('lobby:update', {
        players: room.gameState.players,
        config: room.gameState.config,
        fullGameState: room.gameState,
      });
    } catch (err: any) {
      const errResponse = { success: false, error: err.message || 'Failed to join room' };
      if (typeof callback === 'function') callback(errResponse);
      socket.emit('room:error', errResponse);
    }
  });

  // 3. Toggle Ready
  socket.on('lobby:ready', ({ isReady }: { isReady: boolean }) => {
    const session = roomManager.getSessionBySocket(socket.id);
    if (!session) return;

    const room = roomManager.getRoomByCode(session.roomCode);
    if (!room || room.gameState.phase !== 'LOBBY') return;

    const player = room.gameState.players.find(p => p.id === session.playerId);
    if (player) {
      player.isReady = isReady;
      room.lastActiveAt = Date.now();

      io.to(room.code).emit('lobby:update', {
        players: room.gameState.players,
        config: room.gameState.config,
        fullGameState: room.gameState,
      });
    }
  });

  // 4. Update Room Config (Host only)
  socket.on('lobby:config', (partialConfig: any) => {
    const session = roomManager.getSessionBySocket(socket.id);
    if (!session) return;

    const room = roomManager.getRoomByCode(session.roomCode);
    if (!room || room.gameState.phase !== 'LOBBY' || room.hostId !== session.playerId) return;

    if (!partialConfig || typeof partialConfig !== 'object') return;
    const next = { ...room.gameState.config };
    if (typeof partialConfig.turnDuration === 'number') next.turnDuration = partialConfig.turnDuration;
    if (typeof partialConfig.wordLength === 'number') next.wordLength = partialConfig.wordLength;
    if (typeof partialConfig.mode === 'string') next.mode = partialConfig.mode;
    room.gameState.config = validateConfig(next);

    io.to(room.code).emit('lobby:update', {
      players: room.gameState.players,
      config: room.gameState.config,
      fullGameState: room.gameState,
    });
  });

  // 5. Start Game (Host only)
  socket.on('lobby:start', () => {
    const session = roomManager.getSessionBySocket(socket.id);
    if (!session) return;

    const room = roomManager.getRoomByCode(session.roomCode);
    if (!room || room.gameState.phase !== 'LOBBY') return;

    if (room.hostId !== session.playerId) {
      socket.emit('room:error', { message: 'Only the room host can start the game' });
      return;
    }

    if (room.gameState.players.length < 2 && room.gameState.config.mode !== 'practice') {
      socket.emit('room:error', { message: 'Need at least 2 players to start' });
      return;
    }

    gameController.startMatchCountdown(room);
  });

  // 6. Submit Word
  socket.on('game:submit', ({ word }: SubmitWordPayload, callback) => {
    const session = roomManager.getSessionBySocket(socket.id);
    if (!session) return;

    const room = roomManager.getRoomByCode(session.roomCode);
    if (!room || room.gameState.phase !== 'PLAYING') return;

    const { success, result } = gameController.handleWordSubmission(
      room,
      session.playerId,
      word
    );

    if (typeof callback === 'function') {
      callback({ success, result });
    }

    if (!success) {
      socket.emit('game:invalid', { reason: result.reason || 'INVALID_TRANSFORMATION' });
    }
  });

  // 7. Give Up (Forfeit)
  socket.on('game:giveup', () => {
    const session = roomManager.getSessionBySocket(socket.id);
    if (!session) return;

    const room = roomManager.getRoomByCode(session.roomCode);
    if (!room || room.gameState.phase !== 'PLAYING') return;

    gameController.handleForfeit(room, session.playerId);
  });

  // 7b. Quick animated reaction
  socket.on('game:reaction', ({ emoji }: { emoji: string }) => {
    const session = roomManager.getSessionBySocket(socket.id);
    if (!session) return;
    const room = roomManager.getRoomByCode(session.roomCode);
    if (!room) return;
    if (typeof emoji !== 'string' || !/^[0-9a-f]{3,16}$/.test(emoji)) return;
    io.to(room.code).emit('game:reaction', {
      playerId: session.playerId,
      playerName: session.playerName,
      emoji,
    });
  });

  // 8. Rematch
  socket.on('game:rematch', () => {
    const session = roomManager.getSessionBySocket(socket.id);
    if (!session) return;

    const room = roomManager.getRoomByCode(session.roomCode);
    if (!room || room.gameState.phase !== 'GAME_OVER') return;

    gameController.resetToLobby(room);
  });

  // 9. Reconnect with Session Token
  socket.on('reconnect', ({ sessionToken }: ReconnectPayload, callback) => {
    const session = roomManager.getSessionByToken(sessionToken);
    if (!session) {
      const err = { success: false, error: 'SESSION_EXPIRED' };
      if (typeof callback === 'function') callback(err);
      return;
    }

    const room = roomManager.getRoomByCode(session.roomCode);
    if (!room) {
      const err = { success: false, error: 'ROOM_CLOSED' };
      if (typeof callback === 'function') callback(err);
      return;
    }

    // Cancel disconnect grace timer if running
    const graceTimer = room.disconnectGraceTimers.get(session.playerId);
    if (graceTimer) {
      clearTimeout(graceTimer);
      room.disconnectGraceTimers.delete(session.playerId);
    }

    roomManager.linkSocketToSession(socket.id, session);
    socket.join(room.code);

    const player = room.gameState.players.find(p => p.id === session.playerId);
    if (player) {
      player.isConnected = true;
    }

    const response = {
      success: true,
      roomCode: room.code,
      roomId: room.id,
      playerId: session.playerId,
      fullGameState: room.gameState,
    };

    if (typeof callback === 'function') callback(response);
    socket.emit('state:sync', response);

    // Notify others
    io.to(room.code).emit('player:reconnected', {
      playerId: session.playerId,
      playerName: session.playerName,
    });
  });

  // 10. Disconnect Handling
  socket.on('disconnect', () => {
    const session = roomManager.removeSocket(socket.id);
    if (!session) return;

    const room = roomManager.getRoomByCode(session.roomCode);
    if (!room) return;

    const player = room.gameState.players.find(p => p.id === session.playerId);
    if (player) {
      player.isConnected = false;
    }

    io.to(room.code).emit('player:disconnected', {
      playerId: session.playerId,
      playerName: session.playerName,
    });

    // If game is actively playing, give 15s grace period before eliminating
    if (room.gameState.phase === 'PLAYING') {
      const graceMs = 15000;
      const timer = setTimeout(() => {
        room.disconnectGraceTimers.delete(session.playerId);
        if (player && !player.isConnected && !player.isEliminated) {
          console.log(`[Disconnect] Eliminating disconnected player ${player.name} in room ${room.code}`);
          gameController.eliminatePlayer(room, session.playerId, 'DISCONNECTED');
        }
      }, graceMs);

      room.disconnectGraceTimers.set(session.playerId, timer);
    } else if (room.gameState.phase === 'LOBBY') {
      // In lobby, if disconnected for 30s, remove player
      const timer = setTimeout(() => {
        room.disconnectGraceTimers.delete(session.playerId);
        if (player && !player.isConnected) {
          roomManager.leaveRoom(room, session.playerId);
          io.to(room.code).emit('lobby:update', {
            players: room.gameState.players,
            config: room.gameState.config,
            fullGameState: room.gameState,
          });
        }
      }, 30000);
      room.disconnectGraceTimers.set(session.playerId, timer);
    }
  });
}
