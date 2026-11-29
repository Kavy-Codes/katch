// ============================================================================
// Katch Client — KatchMark
// One brand mark with two forms: the big hero tiles and the compact header logo.
// Sharing a layoutId lets the hero KATCH fly up and shrink into the header.
// ============================================================================

import React from 'react';
import { motion } from 'framer-motion';
import { LetterTile } from '../game/LetterTile.js';

const letters = ['K', 'A', 'T', 'C', 'H'];

export interface KatchMarkProps {
  variant: 'big' | 'small';
  layoutId?: string;
  className?: string;
}

export const KatchMark: React.FC<KatchMarkProps> = ({ variant, layoutId, className = '' }) => {
  const big = variant === 'big';

  return (
    <motion.div
      layoutId={layoutId}
      data-katch-mark={variant}
      transition={{ layout: { type: 'spring', stiffness: 340, damping: 30, mass: 0.85 } }}
      className={`relative flex items-center ${className}`}
    >
      {/* Big tactile tiles — visible only in the hero */}
      <motion.div
        aria-hidden={!big}
        initial={false}
        animate={{ opacity: big ? 1 : 0, scale: big ? 1 : 0.86 }}
        transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
        className={`flex items-center gap-1.5 sm:gap-3 ${big ? '' : 'pointer-events-none absolute inset-0'}`}
      >
        {letters.map((char, i) => (
          <LetterTile
            key={i}
            letter={char}
            size="xl"
            index={i}
            isChanged={i === 2}
          />
        ))}
      </motion.div>

      {/* Compact 3D tiles — same visual language as the hero mark */}
      <motion.div
        aria-hidden={big}
        initial={false}
        animate={{ opacity: big ? 0 : 1, scale: big ? 1.12 : 1 }}
        transition={{ duration: 0.22, delay: big ? 0 : 0.06 }}
        className={`flex items-center gap-0.5 sm:gap-1 ${big ? 'pointer-events-none absolute inset-0' : ''}`}
      >
        {letters.map((char, i) => (
          <div
            key={i}
            className={`w-[18px] h-[24px] sm:w-7 sm:h-9 rounded-[6px] sm:rounded-lg flex items-center justify-center font-display font-black text-[10px] sm:text-sm border ${
              i === 2
                ? 'bg-brand-orange text-white border-brand-orange shadow-[0_2px_0_#BF3716]'
                : 'bg-white text-brand-ink border-brand-ink/10 shadow-[0_2px_0_#E5D5C0] dark:bg-[#24232B] dark:text-brand-cream dark:border-white/10 dark:shadow-[0_2px_0_#121117]'
            }`}
          >
            {char}
          </div>
        ))}
      </motion.div>

      {/* Arrival burst: glow ring + orbiting sparks */}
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
    </motion.div>
  );
};
