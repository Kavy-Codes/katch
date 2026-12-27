// ============================================================================
// Katch Server — Type Definitions
// ============================================================================

import type { GameState, GameConfig, Player, WordEntry, MatchStats } from '@katch/engine';

export interface Room {
  id: string;              // Internal unique ID
  code: string;            // 6-character room code (e.g., "A7K2X3")
  hostId: string;          // Current host's player ID
  gameState: GameState;
  createdAt: number;
  lastActiveAt: number;
  timerInterval?: NodeJS.Timeout | null;
  disconnectGraceTimers: Map<string, NodeJS.Timeout>;
}

export interface ClientSession {
  playerId: string;
  roomCode: string;
  sessionToken: string;
  socketId: string;
  playerName: string;
  issuedAt: number;
}

// Protocol Payloads
export interface CreateRoomPayload {
  playerName: string;
  config?: Partial<GameConfig>;
}

export interface JoinRoomPayload {
  roomCode: string;
  playerName: string;
}

export interface SubmitWordPayload {
  word: string;
}

export interface ReconnectPayload {
  sessionToken: string;
}
