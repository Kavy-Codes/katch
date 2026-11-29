// ============================================================================
// Katch Client — LobbyScreen
// Real-time pre-match lobby with share links, player readiness, and game controls.
// ============================================================================

import React, { useState } from 'react';
import { Copy, Check, Users, Play, MessageSquare, Share2 } from 'lucide-react';
import { useGameStore } from '../stores/gameStore.js';
import { getTransport } from '../lib/transport.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { Badge } from '../components/ui/Badge.js';
import { sounds } from '../lib/sounds.js';

export const LobbyScreen: React.FC = () => {
  const { gameState, roomCode, playerId, countdown } = useGameStore();
  const [copied, setCopied] = useState(false);

  if (!gameState || !roomCode) return null;

  const currentPlayer = gameState.players.find(p => p.id === playerId);
  const isHost = currentPlayer?.isHost ?? false;
  const isReady = currentPlayer?.isReady ?? false;
  const canStart = isHost && gameState.players.length >= 2;

  const inviteUrl = `${window.location.origin}/?room=${roomCode}`;

  const handleCopyLink = () => {
    sounds.playClick();
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleWhatsAppShare = () => {
    sounds.playClick();
    const msg = encodeURIComponent(`Let's battle on Katch! Join my word duel room with code: ${roomCode}\n${inviteUrl}`);
    window.open(`https://api.whatsapp.com/send?text=${msg}`, '_blank');
  };

  const handleToggleReady = () => {
    const transport = getTransport();
    transport.emit('lobby:ready', { isReady: !isReady });
  };

  const handleStartGame = () => {
    if (!canStart) return;
    const transport = getTransport();
    transport.emit('lobby:start');
  };

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col gap-5 py-6 px-4">
      {/* Countdown Overlay (3, 2, 1, Go!) */}
      {countdown !== null && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-brand-cream/95 backdrop-blur-md">
          <span className="font-display font-extrabold text-8xl sm:text-9xl text-brand-orange animate-ping">
            {countdown > 0 ? countdown : 'GO!'}
          </span>
          <span className="text-sm font-bold text-brand-ink mt-8 uppercase tracking-widest">
            Starting Battle...
          </span>
        </div>
      )}

      {/* Room Code Ticket Surface */}
      <div className="w-full game-surface p-6 flex flex-col items-center gap-3 text-center border-2 border-brand-orange/30 shadow-card">
        <span className="text-xs uppercase font-bold tracking-wider text-brand-ink/50">
          Private Room Code
        </span>
        <div className="flex items-center gap-2">
          <span className="font-mono font-extrabold text-5xl sm:text-6xl tracking-widest text-brand-orange drop-shadow-[0_4px_16px_rgba(255,97,61,0.25)]">
            {roomCode}
          </span>
        </div>

        {/* Share Action Row */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-2 w-full">
          <Button
            size="sm"
            variant="secondary"
            onClick={handleCopyLink}
            className="flex-1 min-w-[140px]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-brand-lime mr-1" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-1" />
                Copy Link
              </>
            )}
          </Button>

          <Button
            size="sm"
            variant="secondary"
            onClick={handleWhatsAppShare}
            className="flex-1 min-w-[140px]"
          >
            <MessageSquare className="w-4 h-4 mr-1 text-brand-lime" />
            WhatsApp
          </Button>
        </div>
      </div>

      {/* Match Configuration Overview */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="bg-brand-white border-2 border-brand-ink/10 rounded-2xl p-3 flex flex-col shadow-tile">
          <span className="text-[11px] text-brand-ink/50 font-bold uppercase">Letters</span>
          <span className="font-mono font-extrabold text-xl text-brand-ink">
            {gameState.config.wordLength}
          </span>
        </div>

        <div className="bg-brand-white border-2 border-brand-ink/10 rounded-2xl p-3 flex flex-col shadow-tile">
          <span className="text-[11px] text-brand-ink/50 font-bold uppercase">Turn Time</span>
          <span className="font-mono font-extrabold text-xl text-brand-ink">
            {gameState.config.turnDuration}s
          </span>
        </div>

        <div className="bg-brand-white border-2 border-brand-ink/10 rounded-2xl p-3 flex flex-col shadow-tile">
          <span className="text-[11px] text-brand-ink/50 font-bold uppercase">Mode</span>
          <span className="font-bold text-sm text-brand-blue capitalize mt-1">
            {gameState.config.mode}
          </span>
        </div>
      </div>

      {/* Players List */}
      <div className="w-full game-surface p-5 flex flex-col gap-3 shadow-card">
        <div className="flex items-center justify-between border-b-2 border-brand-ink/10 pb-3">
          <span className="font-display font-bold text-sm text-brand-ink flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-blue" />
            Players ({gameState.players.length}/2)
          </span>
          <span className="text-xs font-semibold text-brand-ink/50">
            {gameState.players.length < 2 ? 'Waiting for opponent...' : 'All ready!'}
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {gameState.players.map((p) => {
            const isSelf = p.id === playerId;
            return (
              <div
                key={p.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-brand-white border-2 border-brand-ink/10 shadow-tile"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-blue text-brand-white flex items-center justify-center font-display font-bold text-base shadow-sm">
                    {p.name[0]?.toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-sm text-brand-ink">
                        {p.name}
                      </span>
                      {isSelf && (
                        <span className="text-[11px] font-semibold text-brand-blue">(you)</span>
                      )}
                    </div>
                    {p.isHost && (
                      <span className="text-[10px] text-brand-orange font-bold">Room Host</span>
                    )}
                  </div>
                </div>

                <div>
                  {p.isHost ? (
                    <Badge variant="gold">Host</Badge>
                  ) : p.isReady ? (
                    <Badge variant="success">Ready</Badge>
                  ) : (
                    <Badge variant="default">Not ready</Badge>
                  )}
                </div>
              </div>
            );
          })}

          {/* Pulsing Slot when waiting for opponent */}
          {gameState.players.length < 2 && (
            <div className="border-2 border-dashed border-brand-orange/40 bg-brand-orange/5 rounded-2xl p-4 text-center flex flex-col items-center gap-1.5 animate-pulse">
              <span className="text-xs font-bold text-brand-orange">
                Waiting for Player 2 to join...
              </span>
              <span className="text-[11px] text-brand-ink/60 font-medium">
                Send the room code or invite link above
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action CTA */}
      <div className="flex flex-col gap-2 mt-2">
        {isHost ? (
          <Button
            size="lg"
            fullWidth
            variant="primary"
            disabled={!canStart}
            onClick={handleStartGame}
          >
            <Play className="w-5 h-5 mr-1" />
            {canStart ? 'Start Match' : 'Waiting for Player 2...'}
          </Button>
        ) : (
          <Button
            size="lg"
            fullWidth
            variant={isReady ? 'secondary' : 'primary'}
            onClick={handleToggleReady}
          >
            {isReady ? 'Mark As Not Ready' : 'Ready Up!'}
          </Button>
        )}
      </div>
    </div>
  );
};
