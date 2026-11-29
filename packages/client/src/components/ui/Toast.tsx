import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, X } from 'lucide-react';
import { useGameStore } from '../../stores/gameStore.js';

export const Toast: React.FC = () => {
  const { errorToast, setErrorToast } = useGameStore();

  useEffect(() => {
    if (errorToast) {
      const timer = setTimeout(() => setErrorToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [errorToast, setErrorToast]);

  return (
    <AnimatePresence>
      {errorToast && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 15, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-brand-ink border-2 border-brand-orange/80 px-4 py-3 rounded-xl shadow-card text-brand-cream max-w-sm w-full mx-4"
        >
          <AlertCircle className="w-5 h-5 text-brand-orange shrink-0" />
          <p className="text-sm font-semibold flex-1">{errorToast}</p>
          <button
            onClick={() => setErrorToast(null)}
            className="text-brand-cream/60 hover:text-brand-cream transition-colors p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
