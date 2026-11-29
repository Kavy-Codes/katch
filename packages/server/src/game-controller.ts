// ============================================================================
// Katch Server — Game Controller
// Manages real-time game progression, authoritative timers, and broadcasts.
// ============================================================================

import type { Server } from 'socket.io';
import type { GameState, ValidationResult } from '@katch/engine';
import { startGame, submitMove, expireTurn, computeMatchStats } from '@katch/engine';
import type { Room } from './types.js';
import type { DictionaryService } from './dictionary.js';

export class GameController {
  private io: Server;
  private dictionaryService: DictionaryService;

  constructor(io: Server, dictionaryService: DictionaryService) {
    this.io = io;
    this.dictionaryService = dictionaryService;
  }

  /**
   * Starts match countdown (3, 2, 1, GO) then initializes the match.
   */
  public startMatchCountdown(room: Room): void {
    room.gameState.phase = 'COUNTDOWN';
    this.io.to(room.code).emit('game:countdown', { count: 3 });

    let count = 2;
    const interval = setInterval(() => {
      if (count > 0) {
        this.io.to(room.code).emit('game:countdown', { count });
        count--;
      } else {
        clearInterval(interval);
        this.beginMatch(room);
      }
    }, 1000);
  }

  /**
   * Initializes the match with a starting word and starts the authoritative turn timer.
   */
  public beginMatch(room: Room): void {
    try {
      const startingWord = this.dictionaryService.getRandomStartingWord(room.gameState.config.wordLength);
      room.gameState = startGame(room.gameState, startingWord);
      room.lastActiveAt = Date.now();

      // Emit game started event
      this.io.to(room.code).emit('game:start', { gameState: room.gameState });

      // Start authoritative turn timer
      this.startTurnTimer(room);
    } catch (err: any) {
      console.error(`[GameController] Error starting match in room ${room.code}:`, err);
      this.io.to(room.code).emit('room:error', { message: err.message || 'Failed to start match' });
    }
  }

  /**
   * Handles player word submission.
   */
  public handleWordSubmission(
    room: Room,
    playerId: string,
    word: string
  ): { success: boolean; result: ValidationResult } {
    if (room.gameState.phase !== 'PLAYING') {
      return { success: false, result: { valid: false, reason: 'GAME_NOT_ACTIVE' } };
    }

    const dict = this.dictionaryService.getDictionaryForLength(room.gameState.config.wordLength);
    const { state: nextState, result } = submitMove(
      room.gameState,
      { playerId, word, timestamp: Date.now() },
      dict
    );

    if (!result.valid) {
      return { success: false, result };
    }

    // Success! Update game state
    room.gameState = nextState;
    room.lastActiveAt = Date.now();

    // Broadcast valid transformation to all players in the room
    const lastEntry = nextState.wordHistory[nextState.wordHistory.length - 1];
    const nextPlayerId = nextState.activePlayerIds[nextState.currentPlayerIndex];

    this.io.to(room.code).emit('game:valid', {
      word: lastEntry.word,
      changedIndex: lastEntry.changedIndex,
      playerId,
      playerName: lastEntry.playerName,
      nextPlayerId,
      turnStartTime: nextState.turnStartTime,
      turnDuration: nextState.config.turnDuration,
      round: nextState.round,
      fullGameState: nextState,
    });

    // Reset turn timer for the next player
    this.startTurnTimer(room);

    return { success: true, result };
  }

  /**
   * Handles voluntary forfeit ("give up").
   */
  public handleForfeit(room: Room, playerId: string): void {
    if (room.gameState.phase !== 'PLAYING') return;

    this.eliminatePlayer(room, playerId, 'GAVE_UP');
  }

  /**
   * Authoritative turn timer.
   * Checks every 500ms if the active turn duration has elapsed.
   */
  private startTurnTimer(room: Room): void {
    if (room.timerInterval) {
      clearInterval(room.timerInterval);
      room.timerInterval = null;
    }

    const durationSeconds = room.gameState.config.turnDuration;
    const expiresAt = room.gameState.turnStartTime + durationSeconds * 1000;

    room.timerInterval = setInterval(() => {
      const now = Date.now();
      const remainingMs = expiresAt - now;

      if (remainingMs <= 0) {
        // Turn expired!
        if (room.timerInterval) {
          clearInterval(room.timerInterval);
          room.timerInterval = null;
        }

        const timedOutPlayerId = room.gameState.activePlayerIds[room.gameState.currentPlayerIndex];
        this.eliminatePlayer(room, timedOutPlayerId, 'TIMEOUT');
      }
    }, 500);
  }

  /**
   * Eliminates a player and either transitions turn or triggers Game Over.
   */
  public eliminatePlayer(
    room: Room,
    playerId: string,
    reason: 'TIMEOUT' | 'GAVE_UP' | 'DISCONNECTED'
  ): void {
    if (room.timerInterval) {
      clearInterval(room.timerInterval);
      room.timerInterval = null;
    }

    room.gameState = expireTurn(room.gameState, playerId);
    room.lastActiveAt = Date.now();

    const eliminatedPlayer = room.gameState.players.find(p => p.id === playerId);

    this.io.to(room.code).emit('game:elimination', {
      playerId,
      playerName: eliminatedPlayer?.name || 'Player',
      reason,
      remainingPlayerIds: room.gameState.activePlayerIds,
    });

    if (room.gameState.phase === 'GAME_OVER') {
      const stats = computeMatchStats(room.gameState);
      this.io.to(room.code).emit('game:over', {
        winnerId: room.gameState.winner,
        stats,
        fullGameState: room.gameState,
      });
    } else {
      // Continue game with next player
      const nextPlayerId = room.gameState.activePlayerIds[room.gameState.currentPlayerIndex];
      this.io.to(room.code).emit('game:turn', {
        currentPlayerId: nextPlayerId,
        turnStartTime: room.gameState.turnStartTime,
        turnDuration: room.gameState.config.turnDuration,
        word: room.gameState.currentWord,
        fullGameState: room.gameState,
      });

      this.startTurnTimer(room);
    }
  }

  /**
   * Resets room to lobby for a rematch.
   */
  public resetToLobby(room: Room): void {
    if (room.timerInterval) {
      clearInterval(room.timerInterval);
      room.timerInterval = null;
    }

    room.gameState.phase = 'LOBBY';
    room.gameState.turnPhase = 'AWAITING_INPUT';
    room.gameState.currentWord = '';
    room.gameState.wordHistory = [];
    room.gameState.round = 1;
    room.gameState.winner = null;

    // Reset player states
    room.gameState.players = room.gameState.players.map(p => ({
      ...p,
      isReady: p.isHost, // Host is ready by default
      isEliminated: false,
      wordsPlayed: 0,
      eliminatedRound: null,
      eliminationReason: null,
    }));
    room.gameState.activePlayerIds = room.gameState.players.map(p => p.id);

    this.io.to(room.code).emit('lobby:update', {
      players: room.gameState.players,
      config: room.gameState.config,
      fullGameState: room.gameState,
    });
  }
}
