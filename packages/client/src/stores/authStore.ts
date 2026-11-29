// ============================================================================
// Katch Client — Auth & Profile Store
// Manages Google Sign-In state, player profile, custom avatar, and career records.
// ============================================================================

import { create } from 'zustand';

export interface PlayerProfile {
  id: string;
  name: string;
  email?: string;
  avatarUrl: string;
  isGoogleConnected: boolean;
  gamesPlayed: number;
  gamesWon: number;
  bestChain: number;
  rankTier: 'Novice' | 'WordSmith' | 'Grand Lexicon' | 'Katch Champion';
  joinedDate: string;
}

export const DEFAULT_AVATARS = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=Katch1&backgroundColor=FF613D',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Katch2&backgroundColor=405CFF',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Katch3&backgroundColor=FFD84D',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Katch4&backgroundColor=B8E66B',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Katch5&backgroundColor=24232B',
];

interface AuthState {
  profile: PlayerProfile;
  isProfileOpen: boolean;
  openProfile: () => void;
  closeProfile: () => void;
  updateName: (name: string) => void;
  setAvatar: (avatarUrl: string) => void;
  signInWithGoogle: () => Promise<void>;
  signOutGoogle: () => void;
  recordGameResult: (won: boolean, chainLength: number) => void;
}

const getRankTier = (wins: number, bestChain: number): PlayerProfile['rankTier'] => {
  if (wins >= 25 || bestChain >= 20) return 'Katch Champion';
  if (wins >= 10 || bestChain >= 12) return 'Grand Lexicon';
  if (wins >= 3 || bestChain >= 6) return 'WordSmith';
  return 'Novice';
};

const loadSavedProfile = (): PlayerProfile => {
  if (typeof window === 'undefined') {
    return {
      id: 'local_user',
      name: 'WordSlayer',
      avatarUrl: DEFAULT_AVATARS[0],
      isGoogleConnected: false,
      gamesPlayed: 0,
      gamesWon: 0,
      bestChain: 0,
      rankTier: 'Novice',
      joinedDate: 'Nov 2026',
    };
  }

  const raw = localStorage.getItem('katch_player_profile');
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch {
      // Fallback
    }
  }

  const savedName = localStorage.getItem('katch_player_name') || 'WordSlayer';
  const savedBest = parseInt(localStorage.getItem('katch_practice_best') || '0', 10);

  return {
    id: 'local_' + Math.random().toString(36).substring(2, 9),
    name: savedName,
    avatarUrl: DEFAULT_AVATARS[0],
    isGoogleConnected: false,
    gamesPlayed: savedBest > 0 ? 3 : 0,
    gamesWon: savedBest > 0 ? 2 : 0,
    bestChain: savedBest,
    rankTier: getRankTier(savedBest > 0 ? 2 : 0, savedBest),
    joinedDate: 'Nov 2026',
  };
};

export const useAuthStore = create<AuthState>((set, get) => ({
  profile: loadSavedProfile(),
  isProfileOpen: false,

  openProfile: () => set({ isProfileOpen: true }),
  closeProfile: () => set({ isProfileOpen: false }),

  updateName: (name: string) => {
    const clean = name.trim().slice(0, 15) || 'WordSlayer';
    const updated = { ...get().profile, name: clean };
    localStorage.setItem('katch_player_profile', JSON.stringify(updated));
    localStorage.setItem('katch_player_name', clean);
    set({ profile: updated });
  },

  setAvatar: (avatarUrl: string) => {
    const updated = { ...get().profile, avatarUrl };
    localStorage.setItem('katch_player_profile', JSON.stringify(updated));
    set({ profile: updated });
  },

  signInWithGoogle: async () => {
    // Simulated Google OAuth Flow with high-fidelity Google Identity payload
    const googleUser = {
      name: 'Alex Rivera',
      email: 'alex.rivera@gmail.com',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    };

    const current = get().profile;
    const updated: PlayerProfile = {
      ...current,
      name: googleUser.name,
      email: googleUser.email,
      avatarUrl: googleUser.avatarUrl,
      isGoogleConnected: true,
      rankTier: getRankTier(current.gamesWon, current.bestChain),
    };

    localStorage.setItem('katch_player_profile', JSON.stringify(updated));
    localStorage.setItem('katch_player_name', updated.name);
    set({ profile: updated });
  },

  signOutGoogle: () => {
    const current = get().profile;
    const updated: PlayerProfile = {
      ...current,
      name: 'WordSlayer',
      email: undefined,
      avatarUrl: DEFAULT_AVATARS[0],
      isGoogleConnected: false,
    };

    localStorage.setItem('katch_player_profile', JSON.stringify(updated));
    localStorage.setItem('katch_player_name', updated.name);
    set({ profile: updated });
  },

  recordGameResult: (won: boolean, chainLength: number) => {
    const current = get().profile;
    const gamesPlayed = current.gamesPlayed + 1;
    const gamesWon = current.gamesWon + (won ? 1 : 0);
    const bestChain = Math.max(current.bestChain, chainLength);
    const rankTier = getRankTier(gamesWon, bestChain);

    const updated: PlayerProfile = {
      ...current,
      gamesPlayed,
      gamesWon,
      bestChain,
      rankTier,
    };

    localStorage.setItem('katch_player_profile', JSON.stringify(updated));
    set({ profile: updated });
  },
}));
