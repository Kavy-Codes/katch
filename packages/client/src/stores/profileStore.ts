// ============================================================================
// Katch Client — Local Profile Store
// Name, avatar and personal records live only in this browser. There is no
// account, no sign-in and no server-side identity.
// ============================================================================

import { create } from 'zustand';

export interface PlayerProfile {
  name: string;
  avatarUrl: string;
  gamesPlayed: number;
  gamesWon: number;
  bestChain: number;
  rankTier: 'Novice' | 'WordSmith' | 'Grand Lexicon' | 'Katch Champion';
}

export const DEFAULT_AVATARS = [
  'https://api.dicebear.com/7.x/bottts/svg?seed=Katch1&backgroundColor=FC4C02',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Katch2&backgroundColor=38BDF8',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Katch3&backgroundColor=FACC15',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Katch4&backgroundColor=22C55E',
  'https://api.dicebear.com/7.x/bottts/svg?seed=Katch5&backgroundColor=24232B',
];

interface ProfileState {
  profile: PlayerProfile;
  isProfileOpen: boolean;
  openProfile: () => void;
  closeProfile: () => void;
  updateName: (name: string) => void;
  setAvatar: (avatarUrl: string) => void;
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
      name: 'WordSlayer',
      avatarUrl: DEFAULT_AVATARS[0],
      gamesPlayed: 0,
      gamesWon: 0,
      bestChain: 0,
      rankTier: 'Novice',
    };
  }

  const base: PlayerProfile = {
    name: localStorage.getItem('katch_player_name') || 'WordSlayer',
    avatarUrl: DEFAULT_AVATARS[0],
    gamesPlayed: 0,
    gamesWon: 0,
    bestChain: parseInt(localStorage.getItem('katch_practice_best') || '0', 10) || 0,
    rankTier: 'Novice',
  };

  const raw = localStorage.getItem('katch_player_profile');
  if (raw) {
    try {
      const saved = JSON.parse(raw) as Partial<PlayerProfile>;
      return {
        name: typeof saved.name === 'string' ? saved.name.slice(0, 15) : base.name,
        avatarUrl: typeof saved.avatarUrl === 'string' ? saved.avatarUrl : base.avatarUrl,
        gamesPlayed: Number.isFinite(saved.gamesPlayed) ? Number(saved.gamesPlayed) : 0,
        gamesWon: Number.isFinite(saved.gamesWon) ? Number(saved.gamesWon) : 0,
        bestChain: Number.isFinite(saved.bestChain) ? Number(saved.bestChain) : base.bestChain,
        rankTier: getRankTier(
          Number(saved.gamesWon) || 0,
          Number(saved.bestChain) || base.bestChain
        ),
      };
    } catch {
      // Use defaults when the saved value is corrupt.
    }
  }

  return { ...base, rankTier: getRankTier(0, base.bestChain) };
};

const persist = (profile: PlayerProfile) => {
  localStorage.setItem('katch_player_profile', JSON.stringify(profile));
  localStorage.setItem('katch_player_name', profile.name);
};

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: loadSavedProfile(),
  isProfileOpen: false,

  openProfile: () => set({ isProfileOpen: true }),
  closeProfile: () => set({ isProfileOpen: false }),

  updateName: (name: string) => {
    const clean = name.trim().slice(0, 15) || 'WordSlayer';
    const updated = { ...get().profile, name: clean };
    persist(updated);
    set({ profile: updated });
  },

  setAvatar: (avatarUrl: string) => {
    const updated = { ...get().profile, avatarUrl };
    persist(updated);
    set({ profile: updated });
  },

  recordGameResult: (won: boolean, chainLength: number) => {
    const current = get().profile;
    const gamesPlayed = current.gamesPlayed + 1;
    const gamesWon = current.gamesWon + (won ? 1 : 0);
    const bestChain = Math.max(current.bestChain, chainLength);
    const updated: PlayerProfile = {
      ...current,
      gamesPlayed,
      gamesWon,
      bestChain,
      rankTier: getRankTier(gamesWon, bestChain),
    };
    persist(updated);
    set({ profile: updated });
  },
}));
