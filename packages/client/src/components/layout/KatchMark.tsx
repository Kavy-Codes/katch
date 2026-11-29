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
                : `w-[18px] h-[24px] sm:w-7 sm:h-9 rounded-[6px] sm:rounded-lg text-[10px] sm:text-sm border-2 ${
                    highlighted
                      ? 'bg-brand-orange text-white border-brand-orange shadow-[0_2px_0_#BF3716]'
                      : 'bg-white text-brand-ink border-brand-ink/10 shadow-[0_2px_0_#E5D5C0] dark:bg-[#24232B] dark:text-brand-cream dark:border-white/10 dark:shadow-[0_2px_0_#121117]'
                  }`
            }`}
          >
            {char}
            {big && (
              <span
                className={`w-3/5 h-[2.5px] rounded-full mt-0.5 ${
                  highlighted ? 'bg-white/40' : 'bg-brand-ink/10 dark:bg-white/10'
                }`}
              />
            )}
          </motion.div>
        );
      })}

      {/* Arrival burst — only mounted with the compact header mark */}
      {!big && (
        <div className="pointer-events-none absolute inset-0 -z-10">
          <motion.div
            className="absolute -inset-3 rounded-3xl bg-brand-orange/25 blur-lg"
            initial={{ opacity: 0, scale: 0.55 }}
            animate={{ opacity: [0, 0.9, 0], scale: [0.55, 1.35, 0.9] }}
            transition={{ duration: 0.8, times: [0, 0.4, 1], ease: 'easeOut' }}
          />
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={i}
              className="absolute left-1/2 top-1/2 w-1 h-1 rounded-full bg-brand-orange"
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
              animate={{
                opacity: [0, 1, 0],
                x: Math.cos((i * Math.PI * 2) / 5) * 32,
                y: Math.sin((i * Math.PI * 2) / 5) * 24,
                scale: [0.4, 1.2, 0.2],
              }}
              transition={{ duration: 0.7, delay: 0.08 + i * 0.02, ease: 'easeOut' }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
