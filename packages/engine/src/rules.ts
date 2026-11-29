// ============================================================================
// Katch Game Engine — Configurable Game Rules
// All game rules as a plain object, not hardcoded.
// ============================================================================

import type { GameConfig } from './types.js';
import { DEFAULT_CONFIG, VALID_TURN_DURATIONS, VALID_WORD_LENGTHS } from './types.js';

/**
 * Validates a game configuration, returning a sanitized version.
 * Clamps invalid values to nearest valid option.
 */
export function validateConfig(partial: Partial<GameConfig>): GameConfig {
  const config: GameConfig = { ...DEFAULT_CONFIG, ...partial };

  // Clamp turn duration to valid values
  if (!VALID_TURN_DURATIONS.includes(config.turnDuration as typeof VALID_TURN_DURATIONS[number])) {
    config.turnDuration = findClosest(config.turnDuration, [...VALID_TURN_DURATIONS]);
  }

  // Clamp word length to valid values
  if (!VALID_WORD_LENGTHS.includes(config.wordLength as typeof VALID_WORD_LENGTHS[number])) {
    config.wordLength = findClosest(config.wordLength, [...VALID_WORD_LENGTHS]);
  }

  // Clamp max players
  config.maxPlayers = Math.max(2, Math.min(12, config.maxPlayers));

  // Validate mode
  if (!['classic', 'speed', 'practice'].includes(config.mode)) {
    config.mode = 'classic';
  }

  // Speed mode override: force 15s turns
  if (config.mode === 'speed') {
    config.turnDuration = 15;
  }

  return config;
}

/**
 * Returns the grace period in ms for disconnected players.
 */
export function getDisconnectGracePeriod(config: GameConfig): number {
  // During your own turn: shorter grace (matches turn duration)
  // During opponent's turn: longer grace
  return config.turnDuration * 1000;
}

/**
 * Returns the room cleanup timeout in ms.
 */
export function getRoomCleanupTimeout(): number {
  return 5 * 60 * 1000; // 5 minutes
}

/**
 * Returns the countdown duration before game starts.
 */
export function getCountdownDuration(): number {
  return 3; // 3 seconds: 3, 2, 1, Go!
}

function findClosest(value: number, options: number[]): number {
  return options.reduce((closest, opt) =>
    Math.abs(opt - value) < Math.abs(closest - value) ? opt : closest
  );
}
