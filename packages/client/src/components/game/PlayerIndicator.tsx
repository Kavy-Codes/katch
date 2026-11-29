// ============================================================================
// Katch Client — PlayerIndicator Component
// Displays player card, active turn state, and connection status.
// ============================================================================

import React from 'react';
import type { Player } from '@katch/engine';
import { Badge } from '../ui/Badge.js';

export interface PlayerIndicatorProps {
  player: Player;
  isActive: boolean;
  isSelf: boolean;
}

export const PlayerIndicator: React.FC<PlayerIndicatorProps> = ({
  player,
  isActive,
  isSelf,
}) => {
  const initial = player.name ? player.name[0].toUpperCase() : '?';

  return (
    <div
      className={`relative flex items-center gap-2 sm:gap-3 p-2 sm:px-4 sm:py-2.5 rounded-2xl border-2 transition-all ${
        isActive
          ? 'bg-brand-white dark:bg-[#24232B] border-brand-orange ring-2 ring-brand-orange/25 shadow-card'
          : 'bg-brand-white/85 dark:bg-[#1E1D26] border-brand-ink/10 dark:border-white/10 shadow-tile'
      } ${player.isEliminated ? 'opacity-40 grayscale line-through' : ''}`}
    >
      {/* Avatar Circle */}
      <div
        className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center font-display font-bold text-base sm:text-lg shrink-0 shadow-sm ${
          isActive
            ? 'bg-brand-orange text-brand-white'
            : isSelf
            ? 'bg-brand-blue text-brand-white'
            : 'bg-brand-ink/10 dark:bg-white/10 text-brand-ink dark:text-brand-cream'
        }`}
      >
        {initial}
      </div>

      <div className="flex flex-col min-w-0">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="font-bold text-xs sm:text-sm text-brand-ink dark:text-brand-cream truncate max-w-[80px] sm:max-w-[150px]">
            {player.name}
          </span>
          {isSelf && <span className="text-[10px] sm:text-[11px] font-semibold text-brand-blue shrink-0">(you)</span>}
          {player.isHost && (
            <span className="text-[9px] sm:text-[10px] bg-brand-yellow/30 text-brand-ink dark:text-brand-yellow font-bold px-1.5 py-0.5 rounded border border-brand-yellow/60 shrink-0">
              HOST
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 mt-0.5">
          {/* Active Turn Dot */}
          {isActive ? (
            <span className="inline-flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs text-brand-orange font-bold">
              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-brand-orange animate-pulse" />
              Active Turn
            </span>
          ) : (
            <span className="text-[11px] sm:text-xs text-brand-ink/50 dark:text-brand-cream/50 font-medium">
              {player.isEliminated ? 'Eliminated' : `${player.wordsPlayed} words`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
