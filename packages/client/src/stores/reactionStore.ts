// ============================================================================
// Katch Client — Quick Reaction Store
// Transient animated emoji floats from the network, then cleans itself up.
// ============================================================================

import { create } from 'zustand';

export interface Reaction {
  id: string;
  codepoint: string;
  playerName: string;
  fromSelf: boolean;
}

interface ReactionState {
  items: Reaction[];
  push: (codepoint: string, playerName: string, fromSelf?: boolean) => void;
  remove: (id: string) => void;
}

export const useReactionStore = create<ReactionState>((set) => ({
  items: [],
  push: (codepoint, playerName, fromSelf = false) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({ items: [...state.items, { id, codepoint, playerName, fromSelf }] }));
    window.setTimeout(() => {
      set((state) => ({ items: state.items.filter((item) => item.id !== id) }));
    }, 2600);
  },
  remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
}));
