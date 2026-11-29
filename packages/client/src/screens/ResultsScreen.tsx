// ============================================================================
// Katch Client — ResultsScreen
// Match conclusion: victory celebration, detailed stats, and word chain replay.
// ============================================================================

import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, RotateCcw, Home, Share2, Check, Clock, Swords } from 'lucide-react';
import { useGameStore } from '../stores/gameStore.js';
import { getTransport } from '../lib/transport.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { WordHistory } from '../components/game/WordHistory.js';
import { sounds } from '../lib/sounds.js';

export const ResultsScreen: React.FC = () => {
  const { gameState, playerId, matchStats, resetGame } = useGameStore();
  const [copied, setCopied] = useState(false);

  const isWinner = gameState?.winner === playerId;
  const winnerPlayer = gameState?.players.find(p => p.id === gameState.winner);

  // Trigger celebration on mount
  useEffect(() => {
    if (isWinner) {
      sounds.playVictory();
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF613D', '#FFD84D', '#B8E66B', '#405CFF', '#FFFFFF'],
      });
    } else {
      sounds.playDefeat();
    }
  }, [isWinner]);

  if (!gameState) return null;

  const handleRematch = () => {
    const transport = getTransport();
    transport.emit('game:rematch');
  };

  const handleShareResult = () => {
    sounds.playClick();
    const durationSec = Math.round((matchStats?.durationMs || 0) / 1000);
    const movesCount = gameState.wordHistory.length - 1;
    const text = `🎮 Katch Word Battle\nWinner: ${winnerPlayer?.name || 'Draw'}!\nWords: ${movesCount} | Rounds: ${gameState.round} | Time: ${durationSec}s\nPlay now: ${window.location.origin}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center gap-6 py-6 px-4 text-center">
      {/* Victory Header */}
      <div className="flex flex-col items-center gap-2">
        <div
          className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-card border-2 transition-transform hover:scale-105 ${
            isWinner
              ? 'bg-brand-yellow text-brand-ink border-brand-ink/20 shadow-tile'
              : 'bg-brand-white border-brand-ink/10 text-brand-ink/50 shadow-tile'
          }`}
        >
          <Trophy className="w-10 h-10 fill-current" />
        </div>

        <h1 className="font-display font-bold text-3xl sm:text-4xl text-brand-ink mt-2">
          {isWinner ? (
            <span className="text-brand-orange drop-shadow-[0_2px_8px_rgba(255,97,61,0.25)]">
              Victory! You Won
            </span>
          ) : winnerPlayer ? (
            <span>{winnerPlayer.name} Wins!</span>
          ) : (
            <span>Match Draw!</span>
          )}
        </h1>

        <p className="text-sm text-brand-ink/70">
          {isWinner
            ? 'Your vocabulary outlasted the opponent!'
            : 'Out of time on the word chain. Good battle!'}
        </p>
      </div>

      {/* Match Stats Grid */}
      <div className="w-full grid grid-cols-3 gap-2.5">
        <Card className="p-3 text-center flex flex-col">
          <span className="text-[11px] text-brand-ink/50 font-bold uppercase flex items-center justify-center gap-1">
            <Swords className="w-3.5 h-3.5 text-brand-orange" /> Moves
          </span>
          <span className="font-mono font-extrabold text-2xl text-brand-ink mt-0.5">
            {gameState.wordHistory.length - 1}
          </span>
        </Card>

        <Card className="p-3 text-center flex flex-col">
          <span className="text-[11px] text-brand-ink/50 font-bold uppercase flex items-center justify-center gap-1">
            <Clock className="w-3.5 h-3.5 text-brand-yellow" /> Rounds
          </span>
          <span className="font-mono font-extrabold text-2xl text-brand-ink mt-0.5">
            {gameState.round}
          </span>
        </Card>

        <Card className="p-3 text-center flex flex-col">
          <span className="text-[11px] text-brand-ink/50 font-bold uppercase">Letters</span>
          <span className="font-mono font-extrabold text-2xl text-brand-blue mt-0.5">
            {gameState.config.wordLength}
          </span>
        </Card>
      </div>

      {/* Full Word Chain Replay */}
      <Card className="w-full text-left">
        <WordHistory history={gameState.wordHistory} />
      </Card>

      {/* Action Buttons */}
      <div className="w-full flex flex-col gap-2.5 max-w-xs mt-1">
        <Button size="lg" fullWidth variant="primary" onClick={handleRematch}>
          <RotateCcw className="w-5 h-5 mr-1" />
          Play Rematch
        </Button>

        <Button size="md" fullWidth variant="secondary" onClick={handleShareResult}>
          {copied ? (
            <>
              <Check className="w-4 h-4 text-brand-lime mr-1" />
              Copied to Clipboard!
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4 mr-1" />
              Share Match Result
            </>
          )}
        </Button>

        <Button size="md" fullWidth variant="ghost" onClick={resetGame}>
          <Home className="w-4 h-4 mr-1" />
          Back to Home
        </Button>
      </div>
    </div>
  );
};
