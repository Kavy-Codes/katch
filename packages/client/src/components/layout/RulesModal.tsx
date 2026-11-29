// ============================================================================
// Katch Client — Home Rules Modal
// Lightweight "How to play" briefing opened from the pre-game header.
// ============================================================================

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, BookOpen } from 'lucide-react';
import { Button } from '../ui/Button.js';

export interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-brand-ink/65 dark:bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 16 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-brand-white dark:bg-[#1E1D26] border-2 border-border-default dark:border-white/15 rounded-3xl p-5 sm:p-7 shadow-popup flex flex-col gap-4 sm:gap-5 text-brand-ink dark:text-brand-cream"
        >
          <div className="flex items-center justify-between pb-3 border-b-2 border-border-default dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-orange/15 flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-brand-orange" />
              </div>
              <div>
                <h2 className="font-display font-extrabold text-xl tracking-tight leading-tight">
                  How To Play Katch
                </h2>
                <span className="text-xs text-text-tertiary">The 30-second word chain duel</span>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close rules"
              className="p-1.5 rounded-xl hover:bg-brand-ink/5 dark:hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 text-text-secondary dark:text-brand-cream/60" />
            </button>
          </div>

          <ol className="flex flex-col gap-3 text-xs sm:text-sm text-text-secondary dark:text-brand-cream/80">
            <li className="flex items-start gap-3">
              <span className="font-mono font-black text-white shrink-0 bg-brand-orange w-5 h-5 rounded-md flex items-center justify-center text-xs shadow-sm">1</span>
              <span>Look at the active word. Change <strong>exactly one letter</strong> to form another valid dictionary word.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono font-black text-white shrink-0 bg-brand-orange w-5 h-5 rounded-md flex items-center justify-center text-xs shadow-sm">2</span>
              <span>Words can't be repeated in the same chain. Outsmart your opponent before the clock runs out.</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-mono font-black text-white shrink-0 bg-brand-orange w-5 h-5 rounded-md flex items-center justify-center text-xs shadow-sm">3</span>
              <span>Every correct move <strong>refills the 30s timer</strong>. Keep the chain alive to win.</span>
            </li>
          </ol>

          <Button size="lg" fullWidth variant="primary" onClick={onClose} className="text-base">
            Got It
          </Button>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);
