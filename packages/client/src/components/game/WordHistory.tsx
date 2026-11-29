// ============================================================================
// Katch Client — WordHistory Component
// Dual-mode chain history: horizontal scrollable strip on mobile, vertical
// timeline ladder rail on desktop widescreen.
// ============================================================================

import React, { useRef, useEffect } from 'react';
import type { WordEntry } from '@katch/engine';
import { LetterTile } from './LetterTile.js';
import { GitCommit, Sparkles } from 'lucide-react';

export interface WordHistoryProps {
  history: WordEntry[];
  className?: string;
  orientation?: 'horizontal' | 'vertical' | 'responsive';
}

export const WordHistory: React.FC<WordHistoryProps> = ({
  history,
  className = '',
  orientation = 'responsive',
}) => {
  const horizontalRef = useRef<HTMLDivElement>(null);
  const verticalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (horizontalRef.current) {
      horizontalRef.current.scrollLeft = horizontalRef.current.scrollWidth;
    }
    if (verticalRef.current) {
      verticalRef.current.scrollTop = verticalRef.current.scrollHeight;
    }
  }, [history.length]);

  if (history.length === 0) return null;

  const showHorizontal = orientation === 'horizontal' || orientation === 'responsive';
  const showVertical = orientation === 'vertical' || orientation === 'responsive';

  return (
    <div className={`w-full flex flex-col gap-2.5 ${className}`}>
      {/* Header Info */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <GitCommit className="w-4 h-4 text-brand-orange" />
          <span className="text-xs font-bold uppercase tracking-wider text-brand-ink/70 dark:text-brand-cream/70">
            Word Chain
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-brand-orange/15 text-brand-orange">
            {history.length}
          </span>
        </div>
        <span className="text-xs font-medium text-brand-ink/50 dark:text-brand-cream/50 truncate max-w-[120px]">
          Start: <strong className="font-bold text-brand-ink dark:text-brand-cream">{history[0]?.word}</strong>
        </span>
      </div>

      {/* Horizontal Strip (Visible on mobile / small screens if responsive, or always if horizontal) */}
      {showHorizontal && (
        <div
          ref={horizontalRef}
          className={`items-center gap-2 overflow-x-auto py-2 px-1 scroll-smooth ${
            orientation === 'responsive' ? 'flex lg:hidden' : 'flex'
          }`}
        >
          {history.map((entry, index) => {
            const isOrigin = entry.playerId === 'SYSTEM';
            const isLatest = index === history.length - 1;

            return (
              <React.Fragment key={`${index}-${entry.word}`}>
                {index > 0 && (
                  <span className="text-brand-ink/30 dark:text-white/20 font-bold text-sm select-none">→</span>
                )}

                <div
                  className={`flex flex-col items-center gap-1 shrink-0 px-2.5 py-1.5 rounded-xl border-2 transition-all ${
                    isLatest
                      ? 'bg-brand-white dark:bg-[#2A2833] border-brand-orange shadow-sm ring-1 ring-brand-orange/30'
                      : 'bg-brand-cream/60 dark:bg-[#22202A] border-brand-ink/10 dark:border-white/10'
                  }`}
                >
                  {/* Mini Letter Tiles */}
                  <div className="flex gap-1">
                    {entry.word.split('').map((char, charIdx) => (
                      <LetterTile
                        key={charIdx}
                        letter={char}
                        isChanged={charIdx === entry.changedIndex}
                        size="sm"
                      />
                    ))}
                  </div>

                  {/* Subtitle / Player label */}
                  <span className="text-[10px] text-brand-ink/60 dark:text-brand-cream/60 font-semibold truncate max-w-[70px]">
                    {isOrigin ? 'Origin' : entry.playerName}
                  </span>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      )}

      {/* Vertical Timeline Ladder (Visible on desktop if responsive, or always if vertical) */}
      {showVertical && (
        <div
          className={`flex-col gap-3 ${
            orientation === 'responsive' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          {/* Scrollable Timeline List Container with custom scrollbar */}
          <div
            ref={verticalRef}
            className="overflow-y-auto max-h-[380px] xl:max-h-[420px] pr-2.5 py-1 scroll-smooth space-y-3 relative"
            style={{ scrollbarWidth: 'thin' }}
          >
            {/* Continuous Vertical Guide Spine Line — Runs all the way down */}
            <div className="absolute left-[13px] top-3 bottom-6 w-0.5 bg-gradient-to-b from-brand-orange via-brand-orange/60 to-brand-ink/20 dark:to-white/20 rounded-full" />

            {history.map((entry, index) => {
              const isOrigin = entry.playerId === 'SYSTEM';
              const isLatest = index === history.length - 1;

              return (
                <div key={`vert-${index}-${entry.word}`} className="relative flex items-center gap-3">
                  {/* Timeline Node Marker */}
                  <div
                    className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-black border-2 transition-all shrink-0 ${
                      isLatest
                        ? 'bg-brand-orange text-white border-brand-orange shadow-[0_0_12px_rgba(255,97,61,0.6)] ring-2 ring-brand-orange/30 scale-105'
                        : 'bg-brand-white dark:bg-[#24232B] text-brand-ink/70 dark:text-brand-cream/70 border-brand-ink/20 dark:border-white/20'
                    }`}
                  >
                    {index + 1}
                  </div>

                  {/* Tile Row Card — Generous room, no text clipping */}
                  <div
                    className={`flex-1 flex items-center justify-between px-3 py-2 sm:py-2.5 rounded-xl border-2 transition-all min-w-0 ${
                      isLatest
                        ? 'bg-brand-white dark:bg-[#2A2833] border-brand-orange shadow-md ring-1 ring-brand-orange/30'
                        : 'bg-brand-cream/50 dark:bg-[#22202A] border-brand-ink/10 dark:border-white/10 hover:border-brand-ink/20'
                    }`}
                  >
                    {/* Letter Tiles in Tray */}
                    <div className="flex gap-1.5 shrink-0">
                      {entry.word.split('').map((char, charIdx) => (
                        <div
                          key={charIdx}
                          className={`w-7.5 h-8.5 sm:w-8 sm:h-9 rounded-lg flex items-center justify-center font-display font-black text-sm select-none border transition-all ${
                            charIdx === entry.changedIndex
                              ? 'bg-brand-orange text-white border-brand-orange shadow-[0_2.5px_0_#BF3716]'
                              : 'bg-white dark:bg-[#2C2A37] text-brand-ink dark:text-brand-cream border-brand-ink/15 dark:border-white/15 shadow-[0_2.5px_0_#C4B5A0] dark:shadow-[0_2.5px_0_#15141D]'
                          }`}
                        >
                          {char}
                        </div>
                      ))}
                    </div>

                    {/* Metadata & Player pill — Guaranteed no clipping */}
                    <div className="flex items-center gap-1.5 shrink-0 pl-2">
                      {isLatest && (
                        <span className="flex items-center gap-1 text-[10px] font-extrabold text-brand-orange uppercase whitespace-nowrap px-1.5 py-0.5 rounded bg-brand-orange/10">
                          <Sparkles className="w-3 h-3" />
                          Now
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-brand-ink/5 dark:bg-white/10 text-brand-ink/80 dark:text-brand-cream/80 whitespace-nowrap">
                        {isOrigin ? 'Origin' : entry.playerName}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Anticipated Next Move Slot & Extended Spine */}
            <div className="relative flex items-center gap-3 pt-1 opacity-70">
              <div className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-black border-2 border-dashed border-brand-orange/50 text-brand-orange bg-brand-orange/10 shrink-0">
                {history.length + 1}
              </div>
              <div className="flex-1 flex items-center justify-between px-3 py-2 rounded-xl border-2 border-dashed border-brand-orange/30 dark:border-brand-orange/30 bg-brand-orange/5">
                <span className="text-xs font-mono font-bold tracking-widest text-brand-orange/70">
                  ● ● ● ●
                </span>
                <span className="text-[10px] font-bold text-brand-orange uppercase tracking-wide">
                  Next Link
                </span>
              </div>
            </div>
          </div>

          {/* Scroll Cue hint when chain has 4+ words */}
          {history.length >= 4 && (
            <div className="text-[10px] font-semibold text-brand-ink/40 dark:text-brand-cream/40 text-center -mt-1 select-none">
              ↕ Scroll to view full chain history
            </div>
          )}

          {/* Chain Milestones Tracker */}
          <div className="mt-3 pt-3 border-t-2 border-brand-ink/5 dark:border-white/10 flex flex-col gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-text-tertiary">
              Chain Milestones
            </span>
            <div className="flex flex-col gap-1.5 text-xs">
              {[
                { count: 1, label: 'First Link', desc: 'Kickoff' },
                { count: 5, label: 'Word Spark', desc: '5x streak' },
                { count: 10, label: 'Flow State', desc: '10x streak' },
                { count: 15, label: 'Grand Lexicon', desc: 'Elite mastery' },
              ].map((m) => {
                const reached = history.length >= m.count;
                return (
                  <div
                    key={m.count}
                    className={`flex items-center justify-between p-2 rounded-xl border transition-all ${
                      reached
                        ? 'bg-brand-lime/10 border-brand-lime/30 text-brand-lime font-bold'
                        : 'bg-brand-cream/30 dark:bg-white/5 border-transparent text-text-tertiary'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                          reached
                            ? 'bg-brand-lime text-brand-ink font-black'
                            : 'bg-brand-ink/10 dark:bg-white/10 text-text-tertiary font-bold'
                        }`}
                      >
                        {reached ? '✓' : m.count}
                      </span>
                      <span className={reached ? 'text-brand-ink dark:text-brand-cream' : ''}>
                        {m.label}
                      </span>
                    </div>
                    <span className="text-[10px] opacity-75">{m.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
