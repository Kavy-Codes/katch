// ============================================================================
// Katch Client — WordInput Component
// Interactive physical letter slots with spring pop animations, cursor pulse, and Enter submit.
// Styled in Pure White, Electric Orange, and Deep Ink.
// ============================================================================

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Delete } from 'lucide-react';
import { sounds } from '../../lib/sounds.js';
import { useSettingsStore } from '../../stores/settingsStore.js';

export interface WordInputProps {
  wordLength: number;
  disabled?: boolean;
  onSubmit: (word: string) => void;
  hasError?: boolean;
  value?: string;
  onChange?: (val: string) => void;
}

export const WordInput: React.FC<WordInputProps> = ({
  wordLength,
  disabled = false,
  onSubmit,
  hasError = false,
  value: controlledValue,
  onChange: controlledOnChange,
}) => {
  const [internalValue, setInternalValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const typingProfile = useSettingsStore((s) => s.typingProfile);

  const value = controlledValue !== undefined ? controlledValue : internalValue;

  const setValue = (newVal: string) => {
    if (controlledOnChange) {
      controlledOnChange(newVal);
    } else {
      setInternalValue(newVal);
    }
  };

  // Listen to physical keyboard events globally so desktop players can type effortlessly
  useEffect(() => {
    if (disabled) return;

    const handleWindowKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && target.tagName === 'INPUT' && !target.classList.contains('pointer-events-none')) {
        return;
      }

      if (e.key === 'Enter') {
        handleSubmit();
      } else if (e.key === 'Backspace') {
        if (value.length > 0) {
          setValue(value.slice(0, -1));
          sounds.playTypingSound(typingProfile, 'BACKSPACE');
        }
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        if (value.length < wordLength) {
          const char = e.key.toUpperCase();
          setValue(value + char);
          sounds.playTypingSound(typingProfile, char);
        }
      }
    };

    window.addEventListener('keydown', handleWindowKeyDown);
    return () => window.removeEventListener('keydown', handleWindowKeyDown);
  }, [disabled, value, wordLength, typingProfile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
    if (raw.length <= wordLength) {
      const addedChar = raw.length > value.length ? raw[raw.length - 1] : undefined;
      setValue(raw);
      if (addedChar) {
        sounds.playTypingSound(typingProfile, addedChar);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Backspace' && value.length > 0) {
      sounds.playTypingSound(typingProfile, 'BACKSPACE');
    }
  };

  const handleSubmit = () => {
    if (disabled) return;
    const clean = value.trim().toUpperCase();
    if (clean.length === wordLength) {
      onSubmit(clean);
      setValue('');
    } else {
      sounds.playInvalid();
    }
  };

  const handleSlotClick = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  };

  const letters = value.split('');
  const activeSlotIndex = value.length < wordLength ? value.length : -1;

  return (
    <motion.div
      animate={hasError ? { x: [-12, 12, -8, 8, -4, 4, 0] } : { x: 0 }}
      transition={{ duration: 0.35 }}
      className="w-full max-w-md mx-auto flex flex-col items-center gap-1.5 sm:gap-3"
    >
      {/* Hidden real input that captures hardware keyboard without summoning mobile OS keyboard */}
      <input
        ref={inputRef}
        type="text"
        inputMode="none"
        value={value}
        disabled={disabled}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className="opacity-0 absolute -z-10 pointer-events-none"
      />

      {/* Visual Interactive Letter Slots */}
      <div
        onClick={handleSlotClick}
        className={`w-full flex items-center justify-center gap-1.5 sm:gap-3 p-2 sm:p-3 rounded-2xl bg-white/90 dark:bg-[#1E1D26]/90 border-2 transition-all cursor-text select-none shadow-sm ${
          disabled
            ? 'border-border-default dark:border-white/10 opacity-50 cursor-not-allowed'
            : hasError
            ? 'border-brand-orange ring-2 ring-brand-orange/30'
            : 'border-border-default dark:border-white/10 hover:border-brand-ink/40 dark:hover:border-white/30 focus-within:border-brand-orange focus-within:ring-2 focus-within:ring-brand-orange/20'
        }`}
      >
        {Array.from({ length: wordLength }).map((_, i) => {
          const char = letters[i];
          const isCurrentCaret = i === activeSlotIndex && !disabled;

          return (
            <div
              key={i}
              className={`relative flex-1 max-w-[56px] h-12 sm:h-16 rounded-xl flex items-center justify-center font-display font-extrabold text-2xl sm:text-3xl uppercase transition-all ${
                char
                  ? 'bg-white dark:bg-[#FFFFFF] text-brand-ink border-2 border-brand-ink/15 dark:border-white/30 shadow-[0_3px_0_#C4B5A0] sm:shadow-[0_4px_0_#C4B5A0] dark:shadow-[0_3px_0_#C4B5A0,0_6px_14px_rgba(0,0,0,0.55)] scale-100'
                  : isCurrentCaret
                  ? 'bg-brand-cream/80 dark:bg-brand-orange/20 border-2 border-brand-orange shadow-[0_0_12px_rgba(255,97,61,0.25)]'
                  : 'bg-bg-overlay/60 dark:bg-[#1C1B24] border-2 border-dashed border-border-default dark:border-white/15 text-text-disabled shadow-inner'
              }`}
            >
              <AnimatePresence mode="popLayout">
                {char ? (
                  <motion.span
                    key={`char-${char}-${i}`}
                    initial={{ scale: 0.5, y: -6, opacity: 0 }}
                    animate={{ scale: 1, y: 0, opacity: 1 }}
                    exit={{ scale: 0.5, y: 6, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                  >
                    {char}
                  </motion.span>
                ) : isCurrentCaret ? (
                  /* Pulsing Cursor Line */
                  <motion.div
                    animate={{ opacity: [0.2, 1, 0.2] }}
                    transition={{ repeat: Infinity, duration: 0.8 }}
                    className="w-1.5 h-6 bg-brand-orange rounded-full"
                  />
                ) : (
                  <span className="text-border-default text-sm font-mono">•</span>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {/* Backspace button at end of the input dock */}
        <button
          type="button"
          disabled={disabled || value.length === 0}
          onClick={(e) => {
            e.stopPropagation();
            if (value.length > 0) {
              setValue(value.slice(0, -1));
              sounds.playTypingSound(typingProfile, 'BACKSPACE');
            }
          }}
          aria-label="Backspace"
          className="p-3 rounded-xl bg-brand-cream/80 dark:bg-white/10 text-brand-ink/80 dark:text-brand-cream font-bold transition-all shadow-[0_4px_0_#D5C5AE] dark:shadow-[0_4px_0_#15141D] hover:bg-brand-cream dark:hover:bg-white/20 active:translate-y-1 active:shadow-none disabled:opacity-30 disabled:shadow-none"
          title="Backspace"
        >
          <Delete className="w-5 h-5" />
        </button>
      </div>

      {/* Helper text / Status */}
      <div className="flex items-center justify-between w-full px-2 text-xs text-text-secondary">
        <span>
          {disabled
            ? 'Waiting for opponent...'
            : value.length === wordLength
            ? 'Word ready!'
            : `Type ${wordLength - value.length} more letter${wordLength - value.length === 1 ? '' : 's'}`}
        </span>
        <span className="font-mono text-brand-orange font-bold">
          {value.length}/{wordLength}
        </span>
      </div>
    </motion.div>
  );
};
