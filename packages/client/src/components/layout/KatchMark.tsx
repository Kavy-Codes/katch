// ============================================================================
// Katch Client — KatchMark
// One brand mark with two forms: big hero tiles and compact header tiles.
// Each letter shares a layoutId across the two forms, so the hero flies up
// into the header cleanly — no overlapping glyphs during the crossfade.
// ============================================================================

import React from 'react';
import { motion } from 'framer-motion';

const letters = ['K', 'A', 'T', 'C', 'H'];

export interface KatchMarkProps {
  variant: 'big' | 'small';
  className?: string;
}

export const KatchMark: React.FC<KatchMarkProps> = ({ variant, className = '' }) => {
  const big = variant === 'big';

  return (
    <div
      data-katch-mark={variant}
      className={`relative flex items-center ${big ? 'gap-1.5 sm:gap-3' : 'gap-0.5 sm:gap-1'} ${className}`}
    >
      {letters.map((char, i) => {
        const highlighted = i === 2;
        return (
          <motion.div
            key={i}
            layoutId={`katch-letter-${i}`}
            transition={{ layout: { type: 'spring', stiffness: 340, damping: 30, mass: 0.85 } }}
            className={`relative inline-flex flex-col items-center justify-center font-display uppercase font-extrabold tracking-wider ${
              big
                ? `w-16 h-20 sm:w-20 sm:h-24 md:w-24 md:h-28 text-3xl sm:text-4xl md:text-5xl rounded-xl sm:rounded-2xl ${
                    highlighted ? 'orange-tile-changed' : 'white-tile-surface'
                  }`
                : `w-[18px] h-[24px] sm:w-7 sm:h-9 rounded-[6px] sm:rounded-lg text-[10px] sm:text-sm border ${
                    highlighted
                      ? 'bg-brand-orange text-black border-white/20'
                      : 'bg-white text-[#1C1C1E] border-black/10 dark:bg-[#1C1C1E] dark:text-[#F5F5F7] dark:border-white/15'
                  }`
            }`}
          >
            {char}
            {big && (
              <span
                className={`w-3/5 h-[2.5px] rounded-full mt-0.5 ${
                  highlighted ? 'bg-black/25' : 'bg-black/10 dark:bg-white/12'
                }`}
              />
            )}
          </motion.div>
        );
      })}
    </div>
  );
};
