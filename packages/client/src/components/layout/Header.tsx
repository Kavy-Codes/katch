// ============================================================================
// Katch Client — Header Component
// Top navigation bar with Warm Cream styling, Electric Orange logo badge, and clean controls.
// ============================================================================

import React from 'react';
import { Volume2, VolumeX, Settings, LogOut, Sun, Moon, Contrast, User } from 'lucide-react';
import { useGameStore } from '../../stores/gameStore.js';
import { useSettingsStore } from '../../stores/settingsStore.js';
import { useAuthStore } from '../../stores/authStore.js';
import { sounds } from '../../lib/sounds.js';

export interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  const { screen, roomCode, resetGame } = useGameStore();
  const { isMuted, toggleMute, theme, toggleTheme } = useSettingsStore();
  const { profile, openProfile } = useAuthStore();

  const handleLogoClick = () => {
    sounds.playClick();
    if (screen !== 'home') {
      if (confirm('Leave current screen and return home?')) {
        resetGame();
      }
    }
  };

  return (
    <header className="w-full max-w-[1560px] mx-auto flex items-center justify-between px-4 sm:px-8 xl:px-12 py-4 sm:py-5 border-b border-border-default dark:border-white/10">
      {/* Brand Logo: The tactile orange tile IS the 'K' in KATCH */}
      <button
        onClick={handleLogoClick}
        className="flex items-center group text-left focus:outline-none"
      >
        <div className="w-8 h-8 rounded-xl bg-brand-orange text-white flex items-center justify-center font-display font-black text-xl shadow-[0_3px_0_#BF3716] group-hover:scale-105 transition-transform mr-1">
          K
        </div>
        <span className="font-display font-black text-xl sm:text-2xl tracking-tight text-brand-ink dark:text-brand-cream group-hover:text-brand-orange transition-colors">
          ATCH
        </span>
      </button>

      {/* Middle: Active Room Code (if in room) */}
      {roomCode && (
        <div className="flex items-center gap-1.5 bg-brand-white dark:bg-brand-ink border-2 border-border-default dark:border-white/15 px-3.5 py-1 rounded-full text-xs font-mono shadow-sm">
          <span className="text-text-tertiary">ROOM:</span>
          <span className="text-brand-blue font-bold tracking-wider">{roomCode}</span>
        </div>
      )}

      {/* Right Controls */}
      <div className="flex items-center gap-1 sm:gap-2">
        {/* Theme Toggle — 3 Modes: Light -> Dark -> OLED Black */}
        <button
          onClick={() => {
            sounds.playClick();
            toggleTheme();
          }}
          className="p-2 rounded-xl text-text-secondary hover:text-brand-ink dark:hover:text-brand-cream hover:bg-white/80 dark:hover:bg-white/10 transition-colors focus:outline-none flex items-center gap-1.5"
          title={
            theme === 'light'
              ? 'Switch to Dark Mode'
              : theme === 'dark'
              ? 'Switch to OLED Black Mode'
              : 'Switch to Light Mode'
          }
        >
          {theme === 'light' ? (
            <Moon className="w-5 h-5 text-brand-ink/80" />
          ) : theme === 'dark' ? (
            <Contrast className="w-5 h-5 text-brand-orange" />
          ) : (
            <div className="flex items-center gap-1">
              <Sun className="w-5 h-5 text-brand-yellow" />
              <span className="text-[9px] font-mono font-black px-1.5 py-0.5 rounded bg-brand-orange text-white">
                OLED
              </span>
            </div>
          )}
        </button>

        {/* Mute Toggle */}
        <button
          onClick={toggleMute}
          className="p-2 rounded-xl text-text-secondary hover:text-brand-ink dark:hover:text-brand-cream hover:bg-white/80 dark:hover:bg-white/10 transition-colors focus:outline-none"
          title={isMuted ? 'Unmute sound' : 'Mute sound'}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 text-text-disabled" />
          ) : (
            <Volume2 className="w-5 h-5 text-brand-orange" />
          )}
        </button>

        {/* Profile Modal Trigger */}
        <button
          onClick={() => {
            sounds.playClick();
            openProfile();
          }}
          className="flex items-center gap-1.5 p-1 sm:px-2 rounded-xl border border-border-default dark:border-white/10 hover:border-brand-orange/40 bg-white/80 dark:bg-white/5 transition-all focus:outline-none"
          title="Player Profile & Account"
        >
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            className="w-6 h-6 rounded-lg object-cover bg-brand-cream border border-brand-orange/50"
          />
          <span className="hidden sm:inline-block font-display font-bold text-xs text-brand-ink dark:text-brand-cream max-w-[80px] truncate">
            {profile.name}
          </span>
        </button>

        {/* Settings Modal Trigger */}
        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl text-text-secondary hover:text-brand-ink dark:hover:text-brand-cream hover:bg-white/80 dark:hover:bg-white/10 transition-colors focus:outline-none"
          title="Game Settings"
        >
          <Settings className="w-5 h-5" />
        </button>

        {/* Exit / Leave Game */}
        {screen !== 'home' && (
          <button
            onClick={() => {
              if (confirm('Leave match and return home?')) {
                resetGame();
              }
            }}
            className="p-2 rounded-xl text-text-secondary hover:text-brand-orange hover:bg-white/80 transition-colors focus:outline-none"
            title="Leave Game"
          >
            <LogOut className="w-5 h-5" />
          </button>
        )}
      </div>
    </header>
  );
};
