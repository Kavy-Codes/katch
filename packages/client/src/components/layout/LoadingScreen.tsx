// ============================================================================
// Katch Client — Loading Screen
// Branded first-paint splash: tactile KATCH tiles assemble, progress fills,
// then the whole stage dissolves into the app.
// ============================================================================

import React from 'react';
import { motion } from 'framer-motion';

const letters = ['K', 'A', 'T', 'C', 'H'];

const stackVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.12 } },
};

const tileVariants = {
  hidden: { opacity: 0, y: 28, scale: 0.6, rotate: -10 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: 0,
    transition: { type: 'spring' as const, stiffness: 380, damping: 20 },
  },
};

export const LoadingScreen: React.FC = () => (
  <motion.div
    initial={{ opacity: 1 }}
    exit={{ opacity: 0, scale: 1.04 }}
    transition={{ duration: 0.38, ease: 'easeInOut' }}
    className="fixed inset-0 z-[200] flex flex-col items-center justify-center gap-6 bg-brand-cream dark:bg-[#191820] select-none"
  >
    {/* Tiles assemble one by one */}
    <motion.div
      variants={stackVariants}
      initial="hidden"
      animate="show"
      className="flex items-center gap-1.5 sm:gap-2.5"
    >
      {letters.map((char, i) => (
        <motion.div
          key={i}
          variants={tileVariants}
          className={`w-11 h-14 sm:w-14 sm:h-[72px] rounded-xl flex items-center justify-center font-display font-black text-2xl sm:text-3xl border-2 ${
            i === 2
              ? 'bg-brand-orange text-white border-brand-orange shadow-[0_5px_0_#BF3716]'
              : 'bg-white text-brand-ink border-brand-ink/10 shadow-[0_5px_0_#E5D5C0] dark:bg-[#24232B] dark:text-brand-cream dark:border-white/10 dark:shadow-[0_5px_0_#121117]'
          }`}
        >
          {char}
        </motion.div>
      ))}
    </motion.div>

    {/* Progress track */}
    <div className="w-40 h-1.5 rounded-full bg-brand-ink/10 dark:bg-white/10 overflow-hidden">
      <motion.div
        initial={{ width: '2%' }}
        animate={{ width: '100%' }}
        transition={{ duration: 0.85, ease: 'easeInOut' }}
        className="h-full rounded-full bg-brand-orange"
      />
    </div>

    <motion.span
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.3 }}
      className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-text-tertiary"
    >
      Loading Katch
    </motion.span>
  </motion.div>
);
