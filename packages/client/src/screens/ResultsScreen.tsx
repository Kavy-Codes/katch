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
import { duelShareText, shareText } from '../lib/share.js';
import { findNextWords } from '../lib/next-word.js';
import { NextWordHint } from '../components/ui/NextWordHint.js';

export const ResultsScreen: React.FC = () => {
  const { gameState, playerId, matchStats, resetGame } = useGameStore();
  const [copied, setCopied] = useState(false);
  const [hintWords, setHintWords] = useState<string[]>([]);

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
        colors: ['#FF9F0A', '#FFD60A', '#30D158', '#0A84FF', '#FFFFFF'],
      });
    } else {
      sounds.playDefeat();
    }
  }, [isWinner]);

  useEffect(() => {
    if (!gameState || isWinner) {
      setHintWords([]);
      return;
    }
    let cancelled = false;
    findNextWords(gameState.currentWord, gameState.wordHistory.map((entry) => entry.word))
      .then((words) => {
        if (!cancelled) setHintWords(words);
      })
      .catch(() => {
        // A failed hint must never break the results screen.
      });
    return () => {
      cancelled = true;
    };
  }, [gameState, isWinner]);

  if (!gameState) return null;

  const handleRematch = () => {
    const transport = getTransport();
    transport.emit('game:rematch');
  };

  const handleShareResult = async () => {
    sounds.playClick();
    const text = duelShareText({
      wordLength: gameState.config.wordLength,
      moves: Math.max(0, gameState.wordHistory.length - 1),
      matchSeconds: Math.max(1, Math.round((matchStats?.durationMs || 0) / 1000)),
      won: isWinner,
      mode: gameState.config.mode,
    });

    try {
      await shareText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // The player dismissed the native share sheet. Nothing to report.
    }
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
            <span className="text-brand-orange">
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

      {!isWinner && (
        <NextWordHint stuckWord={gameState.currentWord} words={hintWords} />
      )}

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
