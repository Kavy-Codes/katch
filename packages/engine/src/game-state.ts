// ============================================================================
// Katch Game Engine — Game State Machine
// Pure, deterministic state transitions for Katch matches.
// ============================================================================

import type {
  GameState,
  GameConfig,
  Player,
  Move,
  WordEntry,
  ValidationResult,
  MatchStats,
} from './types.js';
import { DEFAULT_CONFIG } from './types.js';
import { validateTransformation, normalizeWord, findChangedIndex } from './word-validator.js';
import { validateConfig } from './rules.js';

/**
 * Creates a brand new game state initialized in LOBBY phase.
 */
export function createGame(
  id: string,
  config: Partial<GameConfig> = {},
  initialPlayers: Player[] = []
): GameState {
  const sanitizedConfig = validateConfig(config);

  return {
    id,
    phase: 'LOBBY',
    turnPhase: 'AWAITING_INPUT',
    players: [...initialPlayers],
    activePlayerIds: initialPlayers.filter(p => !p.isEliminated).map(p => p.id),
    currentPlayerIndex: 0,
    currentWord: '',
    wordHistory: [],
    turnStartTime: 0,
    config: sanitizedConfig,
    round: 1,
    winner: null,
    createdAt: Date.now(),
  };
}

/**
 * Starts the game with an authoritative starting word.
 * Sets the first active player, initializes turn timer, transitions to PLAYING.
 */
export function startGame(state: GameState, startingWord: string): GameState {
  if (state.players.length < 2 && state.config.mode !== 'practice') {
    throw new Error('Need at least 2 players to start a multiplayer game');
  }

  const normalizedWord = normalizeWord(startingWord);
  if (normalizedWord.length !== state.config.wordLength) {
    throw new Error(`Starting word length must be ${state.config.wordLength}`);
  }

  const activePlayers = state.players
    .filter(p => p.isConnected && !p.isEliminated)
    .map(p => p.id);

  if (activePlayers.length < 2 && state.config.mode !== 'practice') {
    throw new Error('Not enough connected players to start');
  }

  const now = Date.now();

  const initialEntry: WordEntry = {
    word: normalizedWord,
    playerId: 'SYSTEM',
    playerName: 'ORIGIN',
    changedIndex: -1,
    timestamp: now,
    round: 1,
  };

  return {
    ...state,
    phase: 'PLAYING',
    turnPhase: 'AWAITING_INPUT',
    activePlayerIds: activePlayers,
    currentPlayerIndex: 0,
    currentWord: normalizedWord,
    wordHistory: [initialEntry],
    turnStartTime: now,
    round: 1,
    winner: null,
  };
}

/**
 * Attempts a word submission from a player.
 * Validates turn ownership, word rules against dictionary, updates word history,
 * rotates turn to the next player, and resets the timer.
 */
export function submitMove(
  state: GameState,
  move: Move,
  dictionary: Set<string>
): { state: GameState; result: ValidationResult } {
  if (state.phase !== 'PLAYING') {
    return {
      state,
      result: { valid: false, reason: 'GAME_NOT_ACTIVE' },
    };
  }

  const currentActivePlayerId = state.activePlayerIds[state.currentPlayerIndex];
  if (move.playerId !== currentActivePlayerId) {
    return {
      state,
      result: { valid: false, reason: 'NOT_YOUR_TURN' },
    };
  }

  // Validate the transformation
  const usedWords = new Set(state.wordHistory.map(entry => entry.word));
  const validation = validateTransformation(
    state.currentWord,
    move.word,
    usedWords,
    dictionary
  );

  if (!validation.valid) {
    return { state, result: validation };
  }

  const normalizedNewWord = normalizeWord(move.word);
  const changedIndex = validation.changedIndex ?? findChangedIndex(state.currentWord, normalizedNewWord);
  const submittingPlayer = state.players.find(p => p.id === move.playerId);

  const newEntry: WordEntry = {
    word: normalizedNewWord,
    playerId: move.playerId,
    playerName: submittingPlayer?.name || 'Player',
    changedIndex,
    timestamp: move.timestamp || Date.now(),
    round: state.round,
  };

  // Update players stats
  const updatedPlayers = state.players.map(p => {
    if (p.id === move.playerId) {
      return { ...p, wordsPlayed: p.wordsPlayed + 1 };
    }
    return p;
  });

  // Rotate to next active player
  const nextIndex = (state.currentPlayerIndex + 1) % state.activePlayerIds.length;
  const nextRound = nextIndex === 0 ? state.round + 1 : state.round;

  const nextState: GameState = {
    ...state,
    players: updatedPlayers,
    currentWord: normalizedNewWord,
    wordHistory: [...state.wordHistory, newEntry],
    currentPlayerIndex: nextIndex,
    turnStartTime: Date.now(),
    turnPhase: 'AWAITING_INPUT',
    round: nextRound,
  };

  return { state: nextState, result: validation };
}

/**
 * Handles turn expiration when a player's timer hits zero.
 * Eliminates the active player. If 1 or 0 players remain, triggers GAME_OVER.
 */
export function expireTurn(state: GameState, timedOutPlayerId?: string): GameState {
  if (state.phase !== 'PLAYING') return state;

  const targetPlayerId = timedOutPlayerId || state.activePlayerIds[state.currentPlayerIndex];
  return eliminatePlayer(state, targetPlayerId, 'TIMEOUT');
}

/**
 * Eliminates a player (timeout, forfeit, or disconnect).
 */
export function eliminatePlayer(
  state: GameState,
  playerId: string,
  reason: 'TIMEOUT' | 'GAVE_UP' | 'DISCONNECTED'
): GameState {
  if (!state.activePlayerIds.includes(playerId)) return state;

  const updatedPlayers = state.players.map(p => {
    if (p.id === playerId) {
      return {
        ...p,
        isEliminated: true,
        eliminatedRound: state.round,
        eliminationReason: reason,
      };
    }
    return p;
  });

  const remainingActiveIds = state.activePlayerIds.filter(id => id !== playerId);

  // Check Game Over condition
  if (state.config.mode === 'practice') {
    // In practice mode, eliminating the player immediately ends the session
    return {
      ...state,
      players: updatedPlayers,
      activePlayerIds: [],
      phase: 'GAME_OVER',
      turnPhase: 'TIMEOUT',
      winner: null,
    };
  }

  if (remainingActiveIds.length <= 1) {
    const winnerId = remainingActiveIds.length === 1 ? remainingActiveIds[0] : null;
    return {
      ...state,
      players: updatedPlayers,
      activePlayerIds: remainingActiveIds,
      phase: 'GAME_OVER',
      turnPhase: 'TIMEOUT',
      winner: winnerId,
    };
  }

  // Adjust current player index if needed
  let nextIndex = state.currentPlayerIndex;
  if (state.activePlayerIds[state.currentPlayerIndex] === playerId) {
    nextIndex = nextIndex % remainingActiveIds.length;
  } else {
    // If an eliminated player came before current in the array, shift index down
    const eliminatedOriginalIndex = state.activePlayerIds.indexOf(playerId);
    if (eliminatedOriginalIndex < state.currentPlayerIndex) {
      nextIndex = Math.max(0, state.currentPlayerIndex - 1);
    }
  }

  return {
    ...state,
    players: updatedPlayers,
    activePlayerIds: remainingActiveIds,
    currentPlayerIndex: nextIndex,
    turnStartTime: Date.now(),
    turnPhase: 'AWAITING_INPUT',
  };
}

/**
 * Computes end-of-match stats for the results screen.
 */
export function computeMatchStats(state: GameState): MatchStats {
  const winner = state.players.find(p => p.id === state.winner);
  const now = Date.now();
  const durationMs = Math.max(0, (state.wordHistory[state.wordHistory.length - 1]?.timestamp || now) - (state.wordHistory[0]?.timestamp || state.createdAt));

  return {
    winnerId: state.winner || '',
    winnerName: winner?.name || 'Draw',
    totalMoves: state.wordHistory.filter(w => w.playerId !== 'SYSTEM').length,
    totalRounds: state.round,
    durationMs,
    longestChain: state.wordHistory.length,
    playerStats: state.players.map(p => ({
      playerId: p.id,
      playerName: p.name,
      wordsPlayed: p.wordsPlayed,
      eliminatedRound: p.eliminatedRound,
      eliminationReason: p.eliminationReason,
    })),
  };
}
