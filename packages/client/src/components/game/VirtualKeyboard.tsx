// ============================================================================
// Katch Client — VirtualKeyboard Component
// High-tactile responsive keyboard with real-time physical key press mirroring,
// sound integration, and vibrant tactile styling.
// ============================================================================

import React, { useState, useEffect } from 'react';
import { Delete, CornerDownLeft } from 'lucide-react';
import { sounds } from '../../lib/sounds.js';
import { useSettingsStore } from '../../stores/settingsStore.js';

export interface VirtualKeyboardProps {
  onKeyPress: (char: string) => void;
  onBackspace: () => void;
  onSubmit?: () => void;
  onEnter?: () => void;
  disabled?: boolean;
}

const ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  onKeyPress,
  onBackspace,
  onSubmit,
  onEnter,
  disabled = false,
}) => {
  const { typingProfile } = useSettingsStore();
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());

  const handleTriggerSubmit = () => {
    if (disabled) return;
    if (onEnter) onEnter();
    else if (onSubmit) onSubmit();
  };

  const handleKeyClick = (char: string) => {
    if (disabled) return;
    sounds.playTypingSound(typingProfile, char);
    onKeyPress(char);
  };

  const handleBackClick = () => {
    if (disabled) return;
    sounds.playTypingSound(typingProfile, 'backspace');
    onBackspace();
  };

  // Real-time physical keyboard listener: mirrors physical keystrokes onto on-screen keys!
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture if user is typing in an explicit text input / textarea outside the game
      const target = e.target as HTMLElement;
      if (target && target.tagName === 'INPUT' && !target.classList.contains('pointer-events-none')) {
        return;
      }

      const keyUpper = e.key.toUpperCase();
      if (/^[A-Z]$/.test(keyUpper) || keyUpper === 'BACKSPACE' || keyUpper === 'ENTER') {
        setActiveKeys((prev) => {
          const next = new Set(prev);
          next.add(keyUpper);
          return next;
        });
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const keyUpper = e.key.toUpperCase();
      setActiveKeys((prev) => {
        if (!prev.has(keyUpper)) return prev;
        const next = new Set(prev);
        next.delete(keyUpper);
        return next;
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const isKeyPressed = (k: string) => activeKeys.has(k);

  return (
    <div 
      className="-mx-2 w-[calc(100%+1rem)] sm:mx-auto sm:w-full sm:max-w-xl flex flex-col gap-2 sm:gap-2.5 px-1.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:p-3.5 bg-[#E5E5EA]/90 dark:bg-[#0D0D0F] sm:bg-[#F4F4F5] sm:dark:bg-[#0A0A0B] border-t border-black/[0.08] dark:border-white/[0.08] sm:border rounded-none sm:rounded-3xl select-none"
      style={{ touchAction: 'manipulation' }}
    >
      {/* Row 1 */}
      <div className="flex justify-center gap-[5px] sm:gap-2 w-full">
        {ROWS[0].map((k) => {
          const pressed = isKeyPressed(k);
          return (
            <button
              key={k}
              type="button"
              disabled={disabled}
              onClick={() => handleKeyClick(k)}
              style={{ touchAction: 'manipulation' }}
              className={`flex-1 min-w-0 h-[54px] sm:h-16 rounded-[7px] sm:rounded-xl font-display font-semibold sm:font-bold text-[22px] sm:text-3xl transition-all duration-75 disabled:opacity-40 border select-none touch-manipulation ${
                pressed
                  ? 'scale-95 bg-brand-orange text-white border-white/20'
                  : 'bg-white dark:bg-[#1C1C1F] hover:bg-black/5 dark:hover:bg-[#27272A] active:scale-95 border-transparent sm:border-black/10 dark:border-white/10 shadow-[0_1px_0_rgba(0,0,0,0.22)] dark:shadow-[0_1px_0_rgba(0,0,0,0.6)] sm:shadow-none text-[#111113] dark:text-[#F5F5F7]'
              }`}
            >
              {k}
            </button>
          );
        })}
      </div>

      {/* Row 2 */}
      <div className="flex justify-center gap-[5px] sm:gap-2 w-full px-[5%] sm:px-2">
        {ROWS[1].map((k) => {
          const pressed = isKeyPressed(k);
          return (
            <button
              key={k}
              type="button"
              disabled={disabled}
              onClick={() => handleKeyClick(k)}
              style={{ touchAction: 'manipulation' }}
              className={`flex-1 min-w-0 h-[54px] sm:h-16 rounded-[7px] sm:rounded-xl font-display font-semibold sm:font-bold text-[22px] sm:text-3xl transition-all duration-75 disabled:opacity-40 border select-none touch-manipulation ${
                pressed
                  ? 'scale-95 bg-brand-orange text-white border-white/20'
                  : 'bg-white dark:bg-[#1C1C1F] hover:bg-black/5 dark:hover:bg-[#27272A] active:scale-95 border-transparent sm:border-black/10 dark:border-white/10 shadow-[0_1px_0_rgba(0,0,0,0.22)] dark:shadow-[0_1px_0_rgba(0,0,0,0.6)] sm:shadow-none text-[#111113] dark:text-[#F5F5F7]'
              }`}
            >
              {k}
            </button>
          );
        })}
      </div>

      {/* Row 3 with BACKSPACE on Left and ENTER on Right (physical-dock standard) */}
      <div className="flex justify-center gap-[5px] sm:gap-2 w-full">
        {/* Backspace */}
        {(() => {
          const backPressed = isKeyPressed('BACKSPACE');
          return (
            <button
              type="button"
              disabled={disabled}
              onClick={handleBackClick}
              style={{ touchAction: 'manipulation' }}
              aria-label="Backspace"
              className={`flex-[1.45] min-w-0 h-[54px] sm:h-16 rounded-[7px] sm:rounded-2xl flex items-center justify-center transition-all duration-75 disabled:opacity-40 border select-none touch-manipulation ${
                backPressed
                  ? 'scale-95 bg-brand-orange text-white border-white/20'
                  : 'bg-[#D1D1D6] dark:bg-[#141416] hover:bg-black/10 dark:hover:bg-[#18181B] active:scale-95 border-transparent sm:border-black/10 dark:border-white/10 shadow-[0_1px_0_rgba(0,0,0,0.22)] dark:shadow-[0_1px_0_rgba(0,0,0,0.6)] sm:shadow-none text-[#111113] dark:text-[#F5F5F7]'
              }`}
              title="Backspace"
            >
              <Delete className="w-6 h-6 sm:w-7 sm:h-7" />
            </button>
          );
        })()}

        {ROWS[2].map((k) => {
          const pressed = isKeyPressed(k);
          return (
            <button
              key={k}
              type="button"
              disabled={disabled}
              onClick={() => handleKeyClick(k)}
              style={{ touchAction: 'manipulation' }}
              className={`flex-1 min-w-0 h-[54px] sm:h-16 rounded-[7px] sm:rounded-xl font-display font-semibold sm:font-bold text-[22px] sm:text-3xl transition-all duration-75 disabled:opacity-40 border select-none touch-manipulation ${
                pressed
                  ? 'scale-95 bg-brand-orange text-white border-white/20'
                  : 'bg-white dark:bg-[#1C1C1F] hover:bg-black/5 dark:hover:bg-[#27272A] active:scale-95 border-transparent sm:border-black/10 dark:border-white/10 shadow-[0_1px_0_rgba(0,0,0,0.22)] dark:shadow-[0_1px_0_rgba(0,0,0,0.6)] sm:shadow-none text-[#111113] dark:text-[#F5F5F7]'
              }`}
            >
              {k}
            </button>
          );
        })}

        {/* Enter Key */}
        {(() => {
          const enterPressed = isKeyPressed('ENTER');
          return (
            <button
              type="button"
              disabled={disabled}
              onClick={handleTriggerSubmit}
              style={{ touchAction: 'manipulation' }}
              aria-label="Submit word"
              className={`flex-[1.45] min-w-0 h-[54px] sm:h-16 rounded-[7px] sm:rounded-2xl flex items-center justify-center font-display font-bold text-[11px] sm:text-sm tracking-wider uppercase transition-all duration-75 disabled:opacity-40 border select-none touch-manipulation ${
                enterPressed
                  ? 'scale-95 bg-[#FF6320] border-white/20 text-white'
                  : 'bg-brand-orange hover:bg-accent-primary-hover active:scale-95 border-white/15 text-white shadow-[0_1px_0_rgba(0,0,0,0.22)] sm:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
              }`}
              title="Submit Word"
            >
              <span>ENTER</span>
            </button>
          );
        })()}
      </div>
    </div>
  );
};
