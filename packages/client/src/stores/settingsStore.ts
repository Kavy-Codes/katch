// ============================================================================
// Katch Client — Settings Store
// Manages player preferences, audio volume, reduced motion, and the VFX library.
// ============================================================================

import { create } from 'zustand';
import { sounds, type TypingSoundProfile } from '../lib/sounds.js';

export type SingleVFXStyle =
  | 'pop'
  | 'eraser'
  | 'electric'
  | 'burn'
  | 'snap'
  | 'ink'
  | 'glitch'
  | 'portal'
  | 'drop';

export type VFXStyleOption = 'rotate' | 'random' | SingleVFXStyle;

export const ALL_VFX_STYLES: SingleVFXStyle[] = [
  'pop',
  'eraser',
  'electric',
  'burn',
  'snap',
  'ink',
  'glitch',
  'portal',
  'drop',
];

export type ThemeMode = 'light' | 'dark' | 'oled';

interface SettingsState {
  playerName: string;
  isMuted: boolean;
  volume: number;
  reducedMotion: boolean;
  vfxStyle: VFXStyleOption;
  rotationIndex: number;
  theme: ThemeMode;
  typingProfile: TypingSoundProfile;
  setPlayerName: (name: string) => void;
  setVfxStyle: (style: VFXStyleOption) => void;
  resolveActiveVfxStyle: () => SingleVFXStyle;
  toggleMute: () => void;
  setVolume: (vol: number) => void;
  setReducedMotion: (reduced: boolean) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setTypingProfile: (profile: TypingSoundProfile) => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => {
  const initialName = localStorage.getItem('katch_player_name') || 'WordSlayer';
  const initialMuted = localStorage.getItem('katch_sound_muted') === 'true';
  const initialVolume = parseFloat(localStorage.getItem('katch_sound_volume') || '0.6');
  const initialMotion = localStorage.getItem('katch_reduced_motion') === 'true';
  const savedVfx = localStorage.getItem('katch_vfx_style') as VFXStyleOption;
  const initialVfx = savedVfx || 'rotate'; // Default to auto-rotation!
  const savedTheme = (localStorage.getItem('katch_theme') as ThemeMode) || 'light';
  const savedTyping = (localStorage.getItem('katch_typing_profile') as TypingSoundProfile) || 'thocky';

  // Apply initial theme to document root
  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('dark', 'oled');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (savedTheme === 'oled') {
      document.documentElement.classList.add('dark', 'oled');
    }
  }

  return {
    playerName: initialName,
    isMuted: initialMuted,
    volume: initialVolume,
    reducedMotion: initialMotion,
    vfxStyle: initialVfx,
    rotationIndex: 0,
    theme: savedTheme,
    typingProfile: savedTyping,

    setTypingProfile: (profile: TypingSoundProfile) => {
      localStorage.setItem('katch_typing_profile', profile);
      set({ typingProfile: profile });
    },

    setTheme: (theme: ThemeMode) => {
      localStorage.setItem('katch_theme', theme);
      if (typeof document !== 'undefined') {
        document.documentElement.classList.remove('dark', 'oled');
        if (theme === 'dark') {
          document.documentElement.classList.add('dark');
        } else if (theme === 'oled') {
          document.documentElement.classList.add('dark', 'oled');
        }
      }
      set({ theme });
    },

    toggleTheme: () => {
      const current = get().theme;
      // Cycle: light -> dark -> oled -> light
      const next: ThemeMode = current === 'light' ? 'dark' : current === 'dark' ? 'oled' : 'light';
      get().setTheme(next);
    },

    setVfxStyle: (style: VFXStyleOption) => {
      localStorage.setItem('katch_vfx_style', style);
      set({ vfxStyle: style });
    },

    resolveActiveVfxStyle: () => {
      const { vfxStyle, rotationIndex } = get();

      if (vfxStyle === 'rotate') {
        const nextStyle = ALL_VFX_STYLES[rotationIndex % ALL_VFX_STYLES.length];
        set({ rotationIndex: (rotationIndex + 1) % ALL_VFX_STYLES.length });
        return nextStyle;
      }

      if (vfxStyle === 'random') {
        return ALL_VFX_STYLES[Math.floor(Math.random() * ALL_VFX_STYLES.length)];
      }

      return vfxStyle;
    },

    setPlayerName: (name: string) => {
      const clean = name.slice(0, 16);
      localStorage.setItem('katch_player_name', clean);
      set({ playerName: clean });
    },

    toggleMute: () => {
      set((state) => {
        const next = !state.isMuted;
        sounds.setMuted(next);
        return { isMuted: next };
      });
    },

    setVolume: (vol: number) => {
      sounds.setVolume(vol);
      set({ volume: vol });
    },

    setReducedMotion: (reduced: boolean) => {
      localStorage.setItem('katch_reduced_motion', String(reduced));
      set({ reducedMotion: reduced });
    },
  };
});
