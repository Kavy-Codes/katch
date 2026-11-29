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
    <div className="w-full max-w-xl mx-auto flex flex-col gap-1.5 p-1.5 sm:p-3 bg-white/85 dark:bg-[#1E1D26]/90 border-2 border-border-default dark:border-white/10 rounded-2xl shadow-card backdrop-blur-sm select-none">
      {/* Row 1 */}
      <div className="flex justify-center gap-1 sm:gap-1.5 w-full">
        {ROWS[0].map((k) => {
          const pressed = isKeyPressed(k);
          return (
            <button
              key={k}
              type="button"
              disabled={disabled}
              onClick={() => handleKeyClick(k)}
              className={`flex-1 min-w-0 h-11 sm:h-13 rounded-xl font-display font-extrabold text-base sm:text-lg transition-all duration-75 disabled:opacity-40 border-2 ${
                pressed
                  ? 'translate-y-1 shadow-none bg-brand-orange text-white border-brand-orange ring-2 ring-brand-orange/40'
                  : 'bg-white dark:bg-[#2C2A37] hover:bg-brand-cream/60 dark:hover:bg-[#383646] active:translate-y-1 border-brand-ink/10 dark:border-white/20 text-brand-ink dark:text-brand-cream shadow-[0_3.5px_0_#E5D5C0] dark:shadow-[0_3.5px_0_#15141D,0_5px_10px_rgba(0,0,0,0.45)] active:shadow-none'
              }`}
            >
              {k}
            </button>
          );
        })}
      </div>

      {/* Row 2 */}
      <div className="flex justify-center gap-1 sm:gap-1.5 w-full px-1.5 sm:px-2">
        {ROWS[1].map((k) => {
          const pressed = isKeyPressed(k);
          return (
            <button
              key={k}
              type="button"
              disabled={disabled}
              onClick={() => handleKeyClick(k)}
              className={`flex-1 min-w-0 h-11 sm:h-13 rounded-xl font-display font-extrabold text-base sm:text-lg transition-all duration-75 disabled:opacity-40 border-2 ${
                pressed
                  ? 'translate-y-1 shadow-none bg-brand-orange text-white border-brand-orange ring-2 ring-brand-orange/40'
                  : 'bg-white dark:bg-[#2C2A37] hover:bg-brand-cream/60 dark:hover:bg-[#383646] active:translate-y-1 border-brand-ink/10 dark:border-white/20 text-brand-ink dark:text-brand-cream shadow-[0_3.5px_0_#E5D5C0] dark:shadow-[0_3.5px_0_#15141D,0_5px_10px_rgba(0,0,0,0.45)] active:shadow-none'
              }`}
            >
              {k}
            </button>
          );
        })}
      </div>

      {/* Row 3 with Backspace and Enter */}
      <div className="flex justify-center gap-1 sm:gap-1.5 w-full">
        {/* Backspace */}
        {(() => {
          const backPressed = isKeyPressed('BACKSPACE');
          return (
            <button
              type="button"
              disabled={disabled}
              onClick={handleBackClick}
              className={`flex-[1.3] min-w-0 h-11 sm:h-13 rounded-xl flex items-center justify-center transition-all duration-75 disabled:opacity-40 border-2 ${
                backPressed
                  ? 'translate-y-1 shadow-none bg-brand-orange text-white border-brand-orange'
                  : 'bg-brand-cream/80 dark:bg-[#24232E] hover:bg-brand-cream dark:hover:bg-[#302E3B] active:translate-y-1 border-border-default dark:border-white/20 text-brand-ink/80 dark:text-brand-cream shadow-[0_3.5px_0_#D5C5AE] dark:shadow-[0_3.5px_0_#15141D,0_5px_10px_rgba(0,0,0,0.45)] active:shadow-none'
              }`}
              title="Backspace"
            >
              <Delete className="w-5 h-5" />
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
              className={`flex-1 min-w-0 h-11 sm:h-13 rounded-xl font-display font-extrabold text-base sm:text-lg transition-all duration-75 disabled:opacity-40 border-2 ${
                pressed
                  ? 'translate-y-1 shadow-none bg-brand-orange text-white border-brand-orange ring-2 ring-brand-orange/40'
                  : 'bg-white dark:bg-[#2C2A37] hover:bg-brand-cream/60 dark:hover:bg-[#383646] active:translate-y-1 border-brand-ink/10 dark:border-white/20 text-brand-ink dark:text-brand-cream shadow-[0_3.5px_0_#E5D5C0] dark:shadow-[0_3.5px_0_#15141D,0_5px_10px_rgba(0,0,0,0.45)] active:shadow-none'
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
              className={`flex-[1.3] min-w-0 h-11 sm:h-13 rounded-xl flex items-center justify-center font-extrabold transition-all duration-75 disabled:opacity-40 border-2 ${
                enterPressed
                  ? 'translate-y-1 shadow-none bg-[#BF3716] border-[#BF3716] text-white'
                  : 'bg-brand-orange hover:bg-accent-primary-hover active:translate-y-1 border-brand-orange text-white shadow-[0_3.5px_0_#BF3716] dark:shadow-[0_3.5px_0_#94250C,0_6px_14px_rgba(255,97,61,0.4)] active:shadow-none'
              }`}
              title="Submit Word"
            >
              <CornerDownLeft className="w-5 h-5" />
            </button>
          );
        })()}
      </div>
    </div>
  );
};
