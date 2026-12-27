// ============================================================================
// Katch Client — CreateRoomScreen
// Configure word length, countdown turn duration, and match options.
// ============================================================================

import React, { useState } from 'react';
import { ArrowLeft, Clock, Type, Swords, BookOpen } from 'lucide-react';
import { useGameStore } from '../stores/gameStore.js';
import { useSettingsStore } from '../stores/settingsStore.js';
import { getTransport, saveSession } from '../lib/transport.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';

export const CreateRoomScreen: React.FC = () => {
  const { setScreen, setRoomJoined, setErrorToast, setIsConnecting, isConnecting } = useGameStore();
  const { playerName } = useSettingsStore();

  const [wordLength, setWordLength] = useState<number>(4);
  const [turnDuration, setTurnDuration] = useState<number>(30);
  const [mode, setMode] = useState<'classic' | 'speed'>('classic');

  const handleCreate = () => {
    setIsConnecting(true);
    const transport = getTransport();

    transport.emit(
      'room:create',
      {
        playerName,
        config: {
          wordLength,
          turnDuration: mode === 'speed' ? 15 : turnDuration,
          mode,
          maxPlayers: 2,
        },
      },
      (res: any) => {
        setIsConnecting(false);
        if (res && res.success) {
          saveSession(res.sessionToken, res.roomCode, res.playerId);
          setRoomJoined({
            roomCode: res.roomCode,
            roomId: res.roomId,
            playerId: res.playerId,
            sessionToken: res.sessionToken,
            gameState: res.roomState,
          });
        } else {
          setErrorToast(res?.error || 'Failed to create room');
        }
      }
    );
  };

  return (
    <div className="w-full max-w-md mx-auto flex flex-col gap-6 py-6 px-4">
      {/* Top Navigation */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setScreen('home')}
          className="p-2 rounded-xl text-brand-ink/70 hover:text-brand-ink hover:bg-brand-ink/5 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-brand-ink">
          Create Private Room
        </h1>
      </div>

      <Card className="flex flex-col gap-6">
        {/* Game Mode */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-brand-ink/70 flex items-center gap-2">
            <Swords className="w-4 h-4 text-brand-orange" />
            Game Mode
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMode('classic');
                setTurnDuration(30);
              }}
              className={`py-3 px-4 rounded-xl border text-sm font-bold flex flex-col items-center gap-1 transition-colors ${
                mode === 'classic'
                  ? 'bg-brand-orange text-black border-white/15'
                  : 'bg-white dark:bg-[#1C1C1E] border-black/10 dark:border-white/12 text-[#1C1C1E] dark:text-[#F5F5F7] hover:border-black/25 dark:hover:border-white/25'
              }`}
            >
              <span>Classic Duel</span>
              <span className={`text-[11px] ${mode === 'classic' ? 'text-black/75' : 'text-[#8E8E93]'}`}>
                30s standard turn
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('speed');
                setTurnDuration(15);
              }}
              className={`py-3 px-4 rounded-xl border text-sm font-bold flex flex-col items-center gap-1 transition-colors ${
                mode === 'speed'
                  ? 'bg-brand-orange text-black border-white/15'
                  : 'bg-white dark:bg-[#1C1C1E] border-black/10 dark:border-white/12 text-[#1C1C1E] dark:text-[#F5F5F7] hover:border-black/25 dark:hover:border-white/25'
              }`}
            >
              <span>Speed Duel</span>
              <span className={`text-[11px] ${mode === 'speed' ? 'text-black/75' : 'text-[#8E8E93]'}`}>
                15s fast & intense
              </span>
            </button>
          </div>
        </div>

        {/* Word Length Selector */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink/70 flex items-center gap-2">
              <Type className="w-4 h-4 text-brand-blue" />
              Word Length
            </label>
            <span className="text-xs font-semibold text-brand-ink/50">
              {wordLength === 3 ? 'Easy' : wordLength === 4 ? 'Standard' : wordLength === 5 ? 'Challenging' : 'Expert'}
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[3, 4, 5, 6].map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => setWordLength(len)}
                className={`py-2.5 rounded-xl border font-mono font-bold text-base transition-colors ${
                  wordLength === len
                    ? 'bg-brand-orange text-black border-white/15'
                    : 'bg-white dark:bg-[#1C1C1E] border-black/10 dark:border-white/12 text-[#1C1C1E] dark:text-[#F5F5F7] hover:border-black/25 dark:hover:border-white/25'
                }`}
              >
                {len}
              </button>
            ))}
          </div>
        </div>

        {/* Turn Duration (only in Classic mode) */}
        {mode === 'classic' && (
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-brand-ink/70 flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-yellow" />
              Turn Countdown
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[15, 30, 45, 60].map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setTurnDuration(sec)}
                  className={`py-2.5 rounded-xl border font-mono font-bold text-sm transition-colors ${
                    turnDuration === sec
                      ? 'bg-brand-orange text-black border-white/15'
                      : 'bg-white dark:bg-[#1C1C1E] border-black/10 dark:border-white/12 text-[#1C1C1E] dark:text-[#F5F5F7] hover:border-black/25 dark:hover:border-white/25'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Create Button */}
        <Button
          size="lg"
          fullWidth
          variant="primary"
          disabled={isConnecting}
          onClick={handleCreate}
          className="mt-2"
        >
          {isConnecting ? 'Creating Room...' : 'Create Room & Get Link'}
        </Button>
      </Card>

      {/* How Katch Rules Work Card */}
      <div className="p-4 rounded-2xl bg-brand-white dark:bg-[#1E1D26] border-2 border-border-default dark:border-white/10 shadow-card flex flex-col gap-2.5">
        <span className="font-display font-extrabold text-xs uppercase tracking-wider text-brand-orange flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          Match Rules
        </span>
        <ul className="text-xs text-text-secondary dark:text-brand-cream/80 flex flex-col gap-1.5 leading-relaxed">
          <li>• Change <strong>exactly 1 letter</strong> to form a valid word.</li>
          <li>• <strong>No repeated words</strong> across the entire match chain.</li>
          <li>• <strong>Clock counts down</strong> — submit before 0s to pass the turn!</li>
        </ul>
      </div>
    </div>
  );
};
