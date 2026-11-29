// ============================================================================
// Katch Game Engine — Type Definitions
// ============================================================================

/** Phase of the overall game lifecycle */
export type GamePhase =
  | 'IDLE'
  | 'LOBBY'
  | 'COUNTDOWN'
  | 'PLAYING'
  | 'GAME_OVER';

/** Phase within an active turn */
export type TurnPhase =
  | 'AWAITING_INPUT'
  | 'VALIDATING'
  | 'TRANSITION'
  | 'TIMEOUT';

/** Reasons a word can be rejected */
export type RejectionReason =
  | 'NOT_IN_DICTIONARY'
  | 'WRONG_LENGTH'
  | 'NO_CHANGE'
  | 'TOO_MANY_CHANGES'
  | 'WORD_ALREADY_USED'
  | 'NOT_YOUR_TURN'
  | 'TURN_EXPIRED'
  | 'GAME_NOT_ACTIVE';

/** Reasons a player can be eliminated */
export type EliminationReason =
  | 'TIMEOUT'
  | 'GAVE_UP'
  | 'DISCONNECTED';

/** Result of validating a word transformation */
export interface ValidationResult {
  valid: boolean;
  reason?: RejectionReason;
  changedIndex?: number;
}

/** A single word entry in the game chain */
export interface WordEntry {
  word: string;
  playerId: string;
  playerName: string;
  changedIndex: number;
  timestamp: number;
  round: number;
}

/** A player in the game */
export interface Player {
  id: string;
  name: string;
  isHost: boolean;
  isReady: boolean;
  isConnected: boolean;
  isEliminated: boolean;
  wordsPlayed: number;
  eliminatedRound: number | null;
  eliminationReason: EliminationReason | null;
}

/** Configurable game rules */
export interface GameConfig {
  turnDuration: number;    // seconds: 15 | 30 | 45 | 60
  wordLength: number;      // 3 | 4 | 5 | 6
  mode: GameMode;
  maxPlayers: number;
}

export type GameMode = 'classic' | 'speed' | 'practice';

/** The complete game state — single source of truth */
export interface GameState {
  id: string;
  phase: GamePhase;
  turnPhase: TurnPhase;
  players: Player[];
  activePlayerIds: string[];
  currentPlayerIndex: number;
  currentWord: string;
  wordHistory: WordEntry[];
  turnStartTime: number;
  config: GameConfig;
  round: number;
  winner: string | null;
  createdAt: number;
}

/** A move submitted by a player */
export interface Move {
  playerId: string;
  word: string;
  timestamp: number;
}

/** Game match statistics for results screen */
export interface MatchStats {
  winnerId: string;
  winnerName: string;
  totalMoves: number;
  totalRounds: number;
  durationMs: number;
  longestChain: number;
  playerStats: PlayerStats[];
}

export interface PlayerStats {
  playerId: string;
  playerName: string;
  wordsPlayed: number;
  eliminatedRound: number | null;
  eliminationReason: EliminationReason | null;
}

/** Default game configuration */
export const DEFAULT_CONFIG: GameConfig = {
  turnDuration: 30,
  wordLength: 4,
  mode: 'classic',
  maxPlayers: 2,
};

/** Valid turn durations */
export const VALID_TURN_DURATIONS = [15, 30, 45, 60] as const;

/** Valid word lengths */
export const VALID_WORD_LENGTHS = [3, 4, 5, 6] as const;
