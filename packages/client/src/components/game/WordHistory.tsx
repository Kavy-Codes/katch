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
          ref={verticalRef}
          className={`flex-col gap-3 overflow-y-auto max-h-[500px] pr-2 py-1 scroll-smooth ${
            orientation === 'responsive' ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="relative pl-6 space-y-3 before:absolute before:top-2 before:bottom-3 before:left-2.5 before:w-0.5 before:bg-brand-ink/15 dark:before:bg-white/15">
            {history.map((entry, index) => {
              const isOrigin = entry.playerId === 'SYSTEM';
              const isLatest = index === history.length - 1;

              return (
                <div key={`vert-${index}-${entry.word}`} className="relative flex items-center gap-3">
                  {/* Timeline Node Marker */}
                  <div
                    className={`absolute -left-6 w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold border-2 transition-all ${
                      isLatest
                        ? 'bg-brand-orange text-white border-brand-orange shadow-[0_0_10px_rgba(255,97,61,0.5)] scale-110'
                        : 'bg-brand-white dark:bg-[#24232B] text-brand-ink/60 dark:text-brand-cream/60 border-brand-ink/20 dark:border-white/20'
                    }`}
                  >
                    {index + 1}
                  </div>

                  {/* Tile Row Card */}
                  <div
                    className={`flex-1 flex items-center justify-between p-2 rounded-xl border-2 transition-all ${
                      isLatest
                        ? 'bg-brand-white dark:bg-[#2A2833] border-brand-orange shadow-sm ring-1 ring-brand-orange/30'
                        : 'bg-brand-cream/50 dark:bg-[#22202A] border-brand-ink/10 dark:border-white/10'
                    }`}
                  >
                    {/* Square Letter Tiles */}
                    <div className="flex gap-1.5">
                      {entry.word.split('').map((char, charIdx) => (
                        <LetterTile
                          key={charIdx}
                          letter={char}
                          isChanged={charIdx === entry.changedIndex}
                          size="sm"
                        />
                      ))}
                    </div>

                    {/* Metadata & Player pill */}
                    <div className="flex items-center gap-2 pl-2">
                      {isLatest && (
                        <span className="flex items-center gap-1 text-[10px] font-bold text-brand-orange uppercase">
                          <Sparkles className="w-3 h-3" />
                          Now
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-brand-ink/5 dark:bg-white/5 text-brand-ink/70 dark:text-brand-cream/70">
                        {isOrigin ? 'Origin' : entry.playerName}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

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
