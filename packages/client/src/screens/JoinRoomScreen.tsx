// ============================================================================
// Katch Client — JoinRoomScreen
// Input 6-character room code or join via shared invitation link.
// ============================================================================

import React, { useState, useEffect } from 'react';
import { ArrowLeft, KeyRound, BookOpen } from 'lucide-react';
import { useGameStore } from '../stores/gameStore.js';
import { useSettingsStore } from '../stores/settingsStore.js';
import { getTransport, saveSession } from '../lib/transport.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';

export const JoinRoomScreen: React.FC = () => {
  const { setScreen, setRoomJoined, setErrorToast, setIsConnecting, isConnecting } = useGameStore();
  const { playerName } = useSettingsStore();
  const [code, setCode] = useState('');

  // Check URL query parameters for auto-filling room code (e.g. ?room=A7K2X3)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomFromUrl = params.get('room');
    if (roomFromUrl) {
      setCode(roomFromUrl.trim().toUpperCase().slice(0, 6));
    }
  }, []);

  const handleJoin = () => {
    const cleanCode = code.trim().toUpperCase();
    if (cleanCode.length !== 6) {
      setErrorToast('Please enter a valid 6-character room code');
      return;
    }

    setIsConnecting(true);
    const transport = getTransport();

    transport.emit(
      'room:join',
      {
        roomCode: cleanCode,
        playerName,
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
          setErrorToast(res?.error || 'Room not found or game already in progress');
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
          Join Room
        </h1>
      </div>

      <Card className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-bold uppercase tracking-wider text-brand-ink/70 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-brand-orange" />
            6-Character Room Code
          </label>

          <input
            type="text"
            value={code}
            maxLength={6}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
            onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
            placeholder="e.g. A7K2X3"
            autoFocus
            className="w-full bg-brand-white border-2 border-brand-ink/15 rounded-2xl px-4 py-4 text-center font-mono font-bold text-3xl tracking-widest text-brand-orange placeholder:text-brand-ink/20 focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 uppercase transition-all shadow-inner"
          />
        </div>

        <Button
          size="lg"
          fullWidth
          variant="primary"
          disabled={code.length !== 6 || isConnecting}
          onClick={handleJoin}
        >
          {isConnecting ? 'Joining...' : 'Enter Room'}
        </Button>
      </Card>

      {/* How Katch Rules Work Card */}
      <div className="p-4 rounded-2xl bg-brand-white dark:bg-[#1E1D26] border-2 border-border-default dark:border-white/10 shadow-card flex flex-col gap-2.5">
        <span className="font-display font-extrabold text-xs uppercase tracking-wider text-brand-orange flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" />
          Match Rules
        </span>
        <ul className="text-xs text-text-secondary dark:text-brand-cream/80 flex flex-col gap-1.5 leading-relaxed">
          <li>• Change <strong>exactly 1 letter</strong> on each turn to make a word.</li>
          <li>• <strong>No repeated words</strong> across the whole match.</li>
          <li>• <strong>Watch the countdown</strong> — don't let your clock hit 0s!</li>
        </ul>
      </div>
    </div>
  );
};
