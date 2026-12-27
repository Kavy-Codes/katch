// ============================================================================
// Katch — NextWordHint
// Shown after a loss. Answers the question every player asks: what could I
// have played there? Words already used in the chain never appear.
// ============================================================================

import React from 'react';

interface NextWordHintProps {
  stuckWord: string;
  words: string[];
}

export const NextWordHint: React.FC<NextWordHintProps> = ({ stuckWord, words }) => {
  if (!words.length) return null;

  return (
    <div className="w-full rounded-2xl border-2 border-brand-orange/30 bg-brand-orange/5 p-3.5 text-center">
      <p className="text-[11px] font-bold uppercase tracking-widest text-brand-orange mb-1">
        What you could have played
      </p>
      <p className="text-xs text-brand-ink/60 dark:text-brand-cream/60 mb-3">
        From <span className="font-mono font-bold">{stuckWord}</span>, these were still available:
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {words.map((word) => (
          <div key={word} className="flex gap-1" aria-label={`Play ${word}`}>
            {word.split('').map((letter, index) => (
              <span
                key={`${word}-${index}`}
                className="w-7 h-8 sm:w-8 sm:h-9 rounded-lg bg-brand-white dark:bg-[#18181B] border border-black/10 dark:border-white/15 flex items-center justify-center font-mono font-bold text-sm text-[#111113] dark:text-[#F5F5F7]"
              >
                {letter}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
