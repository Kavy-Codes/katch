// ============================================================================
// Katch Client — Main App Component
// Routes screens, orchestrates Socket.IO event listeners, and manages global modals.
// ============================================================================

import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { useGameStore } from './stores/gameStore.js';
import { useSettingsStore } from './stores/settingsStore.js';
import { useReactionStore } from './stores/reactionStore.js';
import { getTransport, getSavedSession, clearSession } from './lib/transport.js';
import { Header } from './components/layout/Header.js';
import { SettingsModal } from './components/layout/SettingsModal.js';
import { ProfileModal } from './components/layout/ProfileModal.js';
import { RulesModal } from './components/layout/RulesModal.js';
import { LoadingScreen } from './components/layout/LoadingScreen.js';
import { VFXOverlay } from './components/game/VFXOverlay.js';
import { Toast } from './components/ui/Toast.js';
import { sounds } from './lib/sounds.js';

// Screen Components
import { HomeScreen } from './screens/HomeScreen.js';
import { CreateRoomScreen } from './screens/CreateRoomScreen.js';
import { JoinRoomScreen } from './screens/JoinRoomScreen.js';
import { LobbyScreen } from './screens/LobbyScreen.js';
import { GameScreen } from './screens/GameScreen.js';
import { ResultsScreen } from './screens/ResultsScreen.js';
import { PracticeScreen } from './screens/PracticeScreen.js';

export const App: React.FC = () => {
  const {
    screen,
    updateGameState,
    setCountdown,
    setMatchStats,
    setErrorToast,
  } = useGameStore();

  const { reducedMotion } = useSettingsStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const reconnectAttempted = useRef(false);

  // Branded splash while the app mounts (shortened for reduced-motion users)
  useEffect(() => {
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setIsLoading(false), reduce ? 80 : 350);
    return () => window.clearTimeout(timer);
  }, []);

  // Setup Socket Listeners
  useEffect(() => {
    const transport = getTransport();

    // Resync authoritative state after any (re)connection — prevents stale UI.
    const resync = () => {
      const saved = getSavedSession();
      if (!saved || reconnectAttempted.current) return;
      reconnectAttempted.current = true;
      transport.emit('reconnect', { sessionToken: saved.sessionToken }, (res: any) => {
        reconnectAttempted.current = false;
        if (!res?.success) {
          clearSession();
          setErrorToast(
            res?.error === 'ROOM_CLOSED'
              ? 'That room is closed — create a new one'
              : 'Session expired — please join again'
          );
          useGameStore.getState().setIsConnecting(false);
        }
      });
    };

    transport.on('connect', resync);
    transport.on('disconnect', () => {
      useGameStore.getState().setIsConnecting(true);
    });

    // 1. Lobby Update
    transport.on('lobby:update', (data) => {
      if (data.fullGameState) {
        updateGameState(data.fullGameState);
      }
    });

    // 2. Countdown tick
    transport.on('game:countdown', ({ count }) => {
      setCountdown(count);
      sounds.playCountdown(count);
      if (count === 0) {
        setTimeout(() => setCountdown(null), 800);
      }
    });

    // 3. Game Start
    transport.on('game:start', ({ gameState }) => {
      setCountdown(null);
      updateGameState(gameState);
      sounds.playValidWord();
    });

    // 4. Word accepted
    transport.on('game:valid', (data) => {
      sounds.playValidWord();
      if (data.fullGameState) {
        updateGameState(data.fullGameState);
      }
    });

    // 5. Turn update
    transport.on('game:turn', (data) => {
      if (data.fullGameState) {
        updateGameState(data.fullGameState);
      }
    });

    // 6. Elimination
    transport.on('game:elimination', ({ playerName, reason }) => {
      sounds.playDefeat();
      setErrorToast(`${playerName} was eliminated (${reason.toLowerCase()})`);
    });

    // 7. Game Over
    transport.on('game:over', (data) => {
      if (data.stats) {
        setMatchStats(data.stats);
      }
      if (data.fullGameState) {
        updateGameState(data.fullGameState);
      }
    });

    // 8. Room Error
    transport.on('room:error', ({ message }) => {
      setErrorToast(message || 'A network error occurred');
    });

    // 9. State synchronization on reconnect
    transport.on('state:sync', (data) => {
      if (data.fullGameState) {
        useGameStore.getState().syncSession({
          roomCode: data.roomCode,
          roomId: data.roomId,
          playerId: data.playerId,
          sessionToken: data.sessionToken || '',
          gameState: data.fullGameState,
        });
      }
    });

    // 10. Quick animated reactions from the other player
    transport.on('game:reaction', (data) => {
      const codepoint = String(data?.emoji ?? '');
      if (!codepoint) return;
      useReactionStore.getState().push(
        codepoint,
        String(data?.playerName ?? 'Player'),
        data?.playerId === useGameStore.getState().playerId
      );
    });

    // Attempt reconnection if a session was saved from a previous visit
    resync();

    return () => {
      transport.off('lobby:update');
      transport.off('game:countdown');
      transport.off('game:start');
      transport.off('game:valid');
      transport.off('game:turn');
      transport.off('game:elimination');
      transport.off('game:over');
      transport.off('room:error');
      transport.off('state:sync');
      transport.off('game:reaction');
      transport.off('connect');
      transport.off('disconnect');
    };
  }, [updateGameState, setCountdown, setMatchStats, setErrorToast]);

  // Screen Selection
  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return <HomeScreen />;
      case 'create':
        return <CreateRoomScreen />;
      case 'join':
        return <JoinRoomScreen />;
      case 'lobby':
        return <LobbyScreen />;
      case 'game':
        return <GameScreen />;
      case 'results':
        return <ResultsScreen />;
      case 'practice':
        return <PracticeScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <LayoutGroup id="katch-shell">
      <AnimatePresence>{isLoading && <LoadingScreen />}</AnimatePresence>
      <div className="h-[100dvh] max-h-[100dvh] overflow-hidden sm:h-auto sm:max-h-none sm:min-h-screen sm:overflow-visible bg-[#F5F5F7] dark:bg-black text-[#111113] dark:text-[#F5F5F7] flex flex-col font-sans selection:bg-brand-orange selection:text-white transition-colors duration-150">
        {/* Master Top Navigation — Animates smoothly between screens */}
        <Header
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenRules={() => setIsRulesOpen(true)}
        />

        {/* Main Content Arena */}
        <main className="flex-1 flex flex-col w-full min-h-0 overflow-y-auto overflow-x-hidden sm:overflow-visible">
          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={reducedMotion ? undefined : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={
                reducedMotion
                  ? undefined
                  : { opacity: 0, y: -8, transition: { duration: 0.08 } }
              }
              transition={{ duration: 0.18 }}
              className="flex-1 flex flex-col w-full min-h-0 h-full"
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Full-Screen Hardware-Accelerated Particle VFX Canvas */}
        <VFXOverlay />

        {/* Toast Alert Notifications */}
        <Toast />

        {/* Global Settings Modal */}
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />

        {/* Local player profile (no account or sign-in) */}
        <ProfileModal />

        {/* Pre-game "How to play" briefing */}
        <RulesModal isOpen={isRulesOpen} onClose={() => setIsRulesOpen(false)} />
      </div>
    </LayoutGroup>
  );
};
