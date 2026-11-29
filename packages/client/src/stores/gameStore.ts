// ============================================================================
// Katch Client — Game Store
// Central reactive state for rooms, active game transitions, and screen navigation.
// ============================================================================

import { create } from 'zustand';
import { computeMatchStats, type GameState, type MatchStats } from '@katch/engine';
import { clearSession } from '../lib/transport.js';

export type ScreenType =
  | 'home'
  | 'create'
  | 'join'
  | 'lobby'
  | 'game'
  | 'results'
  | 'practice';

interface GameStoreState {
  screen: ScreenType;
  roomCode: string | null;
  roomId: string | null;
  playerId: string | null;
  sessionToken: string | null;
  gameState: GameState | null;
  countdown: number | null;
  matchStats: MatchStats | null;
  errorToast: string | null;
  isConnecting: boolean;
  practiceScore: number;
  practiceBest: number;
  showPracticeRules: boolean;
  showPracticeHistory: boolean;
  showGameHistory: boolean;

  // Actions
  setScreen: (screen: ScreenType) => void;
  setRoomJoined: (data: { roomCode: string; roomId: string; playerId: string; sessionToken: string; gameState: GameState }) => void;
  syncSession: (data: { roomCode: string; roomId: string; playerId: string; sessionToken: string; gameState: GameState }) => void;
  updateGameState: (gameState: GameState) => void;
  setCountdown: (count: number | null) => void;
  setMatchStats: (stats: MatchStats | null) => void;
  setErrorToast: (msg: string | null) => void;
  setIsConnecting: (connecting: boolean) => void;
  setPracticeScore: (score: number) => void;
  setPracticeBest: (best: number) => void;
  setShowPracticeRules: (show: boolean) => void;
  setShowPracticeHistory: (show: boolean) => void;
  setShowGameHistory: (show: boolean) => void;
  resetGame: () => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  screen: 'home',
  roomCode: null,
  roomId: null,
  playerId: null,
  sessionToken: null,
  gameState: null,
  countdown: null,
  matchStats: null,
  errorToast: null,
  isConnecting: false,
  practiceScore: 0,
  practiceBest: typeof window !== 'undefined' ? parseInt(localStorage.getItem('katch_practice_best') || '0', 10) : 0,
  showPracticeRules: false,
  showPracticeHistory: false,
  showGameHistory: false,

  setScreen: (screen) => set({ screen }),
  setPracticeScore: (practiceScore) => set({ practiceScore }),
  setPracticeBest: (practiceBest) => set({ practiceBest }),
  setShowPracticeRules: (showPracticeRules) => set({ showPracticeRules }),
  setShowPracticeHistory: (showPracticeHistory) => set({ showPracticeHistory }),
  setShowGameHistory: (showGameHistory) => set({ showGameHistory }),

  setRoomJoined: (data) =>
    set({
      roomCode: data.roomCode,
      roomId: data.roomId,
      playerId: data.playerId,
      sessionToken: data.sessionToken,
      gameState: data.gameState,
      screen: data.gameState.phase === 'PLAYING' ? 'game' : 'lobby',
    }),

  // Reconnect resync: restores credentials and derives the correct screen,
  // including GAME_OVER (which setRoomJoined would incorrectly map to lobby).
  syncSession: (data) =>
    set((state) => ({
      roomCode: data.roomCode,
      roomId: data.roomId,
      playerId: data.playerId,
      sessionToken: data.sessionToken,
      gameState: data.gameState,
      screen:
        data.gameState.phase === 'GAME_OVER'
          ? 'results'
          : data.gameState.phase === 'PLAYING'
          ? 'game'
          : data.gameState.phase === 'LOBBY'
          ? 'lobby'
          : state.screen,
      matchStats:
        data.gameState.phase === 'GAME_OVER'
          ? state.matchStats ?? computeMatchStats(data.gameState)
          : state.matchStats,
      isConnecting: false,
    })),

  updateGameState: (gameState) => {
    set((state) => {
      let nextScreen = state.screen;
      if (gameState.phase === 'LOBBY' && state.screen !== 'lobby') {
        nextScreen = 'lobby';
      } else if (gameState.phase === 'PLAYING' && state.screen !== 'game') {
        nextScreen = 'game';
      } else if (gameState.phase === 'GAME_OVER' && state.screen !== 'results') {
        nextScreen = 'results';
      }
      return { gameState, screen: nextScreen };
    });
  },

  setCountdown: (countdown) => set({ countdown }),
  setMatchStats: (matchStats) => set({ matchStats }),
  setErrorToast: (errorToast) => set({ errorToast }),
  setIsConnecting: (isConnecting) => set({ isConnecting }),

  resetGame: () => {
    clearSession();
    set({
      screen: 'home',
      roomCode: null,
      roomId: null,
      playerId: null,
      sessionToken: null,
      gameState: null,
      countdown: null,
      matchStats: null,
      errorToast: null,
      isConnecting: false,
      showPracticeRules: false,
      showPracticeHistory: false,
      showGameHistory: false,
    });
  },
}));
