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
      className={`relative flex items-center gap-3 px-4 py-2.5 rounded-2xl border-2 transition-all ${
        isActive
          ? 'bg-brand-white border-brand-orange ring-2 ring-brand-orange/25 shadow-card'
          : 'bg-brand-white/85 border-brand-ink/10 shadow-tile'
      } ${player.isEliminated ? 'opacity-40 grayscale line-through' : ''}`}
    >
      {/* Avatar Circle */}
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center font-display font-bold text-lg shadow-sm ${
          isActive
            ? 'bg-brand-orange text-brand-white'
            : isSelf
            ? 'bg-brand-blue text-brand-white'
            : 'bg-brand-ink/10 text-brand-ink'
        }`}
      >
        {initial}
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm text-brand-ink truncate max-w-[110px] sm:max-w-[150px]">
            {player.name}
          </span>
          {isSelf && <span className="text-[11px] font-semibold text-brand-blue">(you)</span>}
          {player.isHost && (
            <span className="text-[10px] bg-brand-yellow/30 text-brand-ink font-bold px-1.5 py-0.5 rounded border border-brand-yellow/60">
              HOST
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 mt-0.5">
          {/* Active Turn Dot */}
          {isActive ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-brand-orange font-bold">
              <span className="w-2 h-2 rounded-full bg-brand-orange animate-pulse" />
              Active Turn
            </span>
          ) : (
            <span className="text-xs text-brand-ink/50 font-medium">
              {player.isEliminated ? 'Eliminated' : `${player.wordsPlayed} words`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
