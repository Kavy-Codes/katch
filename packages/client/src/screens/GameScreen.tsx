// ============================================================================
// Katch Client — GameScreen (The Main Arena)
// Flagship gameplay view with beveled stone blocks, circular timer, input, and history.
// ============================================================================

import React, { useState, useEffect } from 'react';
import { Flag, Keyboard, Volume2, Shield, Swords, Command } from 'lucide-react';
import { useGameStore } from '../stores/gameStore.js';
import { useSettingsStore } from '../stores/settingsStore.js';
import { getSocket } from '../lib/socket.js';
import { WordDisplay } from '../components/game/WordDisplay.js';
import { Timer } from '../components/game/Timer.js';
import { PlayerIndicator } from '../components/game/PlayerIndicator.js';
import { WordHistory } from '../components/game/WordHistory.js';
import { WordInput } from '../components/game/WordInput.js';
import { VirtualKeyboard } from '../components/game/VirtualKeyboard.js';
import { sounds, type TypingSoundProfile } from '../lib/sounds.js';

export const GameScreen: React.FC = () => {
  const { gameState, playerId, setErrorToast } = useGameStore();
  const { typingProfile, setTypingProfile } = useSettingsStore();
  const [hasInputError, setHasInputError] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [typedBuffer, setTypedBuffer] = useState('');

  if (!gameState) return null;

  const currentActivePlayerId = gameState.activePlayerIds[gameState.currentPlayerIndex];
  const isYourTurn = currentActivePlayerId === playerId;
  const selfPlayer = gameState.players.find(p => p.id === playerId);
  const opponentPlayer = gameState.players.find(p => p.id !== playerId);

  // Play sound when turn passes to you
  useEffect(() => {
    if (isYourTurn) {
      sounds.playTurnYourTurn();
      setTypedBuffer('');
    }
  }, [currentActivePlayerId, isYourTurn]);

  // Find changed letter index of the current word compared to predecessor
  const lastEntry = gameState.wordHistory[gameState.wordHistory.length - 1];
  const changedIndex = lastEntry ? lastEntry.changedIndex : -1;

  const handleSubmitWord = (word: string) => {
    if (!isYourTurn) {
      setErrorToast("It's not your turn!");
      return;
    }

    const socket = getSocket();
    socket.emit('game:submit', { word }, (res: any) => {
      if (res && !res.success) {
        setHasInputError(true);
        setTimeout(() => setHasInputError(false), 500);

        const reasonMap: Record<string, string> = {
          NOT_IN_DICTIONARY: 'Word not found in official dictionary!',
          NO_CHANGE: 'You must change exactly 1 letter!',
          TOO_MANY_CHANGES: 'Change exactly 1 letter, not more!',
          WRONG_LENGTH: `Must be exactly ${gameState.config.wordLength} letters!`,
          WORD_ALREADY_USED: 'This word was already played in this match!',
          NOT_YOUR_TURN: 'Wait for your turn!',
          TURN_EXPIRED: 'Turn timer expired!',
        };

        const msg = reasonMap[res.result?.reason] || 'Invalid transformation!';
        setErrorToast(msg);
      } else {
        setTypedBuffer('');
      }
    });
  };

  const handleGiveUp = () => {
    if (confirm('Are you sure you want to give up this match?')) {
      const socket = getSocket();
      socket.emit('game:giveup');
    }
  };

  const handleProfileSwitch = (p: TypingSoundProfile) => {
    setTypingProfile(p);
    sounds.playTypingSound(p, 'K');
  };

  const typingProfiles: { id: TypingSoundProfile; label: string; desc: string }[] = [
    { id: 'thocky', label: 'Thocky', desc: 'Linear switch' },
    { id: 'bubbly', label: 'Bubbly', desc: 'Soft pop' },
    { id: 'typewriter', label: 'Typewriter', desc: 'Mechanical bell' },
    { id: 'clicky', label: 'Clicky', desc: 'Blue click' },
  ];

  return (
    <div className="w-full max-w-[1560px] mx-auto flex flex-col gap-6 py-4 px-4 sm:px-8 xl:px-12 min-h-[calc(100vh-80px)]">
      {/* Top: Players Duel Strip */}
      <div className="w-full grid grid-cols-2 gap-3 max-w-4xl mx-auto">
        {selfPlayer && (
          <PlayerIndicator
            player={selfPlayer}
            isActive={currentActivePlayerId === selfPlayer.id}
            isSelf={true}
          />
        )}
        {opponentPlayer && (
          <PlayerIndicator
            player={opponentPlayer}
            isActive={currentActivePlayerId === opponentPlayer.id}
            isSelf={false}
          />
        )}
      </div>

      {/* Main 3-Column Desktop Layout (Left Rail + Center Arena + Right Intel Wing) */}
      <div className="w-full flex flex-col lg:flex-row gap-6 xl:gap-8 items-start justify-center">
        {/* Desktop Left Rail: Word Chain History Ladder — Wide and Expansive */}
        <aside className="hidden lg:flex flex-col w-[380px] xl:w-[420px] shrink-0 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-3xl p-5 shadow-card sticky top-20 min-h-[620px]">
          <WordHistory history={gameState.wordHistory} orientation="vertical" />
        </aside>

        {/* Center Stage: The Main Arena */}
        <div className="w-full max-w-2xl flex-1 flex flex-col items-center">
          {/* Main Arena Table Surface */}
          <div className="w-full game-surface p-6 sm:p-7 flex flex-col items-center gap-5 shadow-card rounded-3xl">
            {/* Turn Status Heading */}
            <div className="text-center flex flex-col items-center gap-1">
              <div className="inline-flex items-center gap-1.5 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 px-3 py-1 rounded-full text-xs font-mono font-bold text-brand-ink/60 dark:text-brand-cream/60 shadow-sm">
                <span>ROUND {gameState.round}</span>
                <span>•</span>
                <span>{gameState.config.wordLength} LETTERS</span>
              </div>

              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-brand-ink dark:text-brand-cream mt-1">
                {isYourTurn ? (
                  <span className="text-brand-orange drop-shadow-[0_2px_8px_rgba(255,97,61,0.25)]">
                    It's your turn!
                  </span>
                ) : (
                  <span className="text-brand-ink/70 dark:text-brand-cream/70">
                    {opponentPlayer?.name}'s turn...
                  </span>
                )}
              </h2>
            </div>

            {/* Current Active Word in XL Stone Blocks */}
            <div className="py-2">
              <WordDisplay
                word={gameState.currentWord}
                changedIndex={changedIndex}
                size="xl"
              />
            </div>

            {/* Circular Countdown Timer */}
            <Timer
              turnStartTime={gameState.turnStartTime}
              turnDuration={gameState.config.turnDuration}
              isYourTurn={isYourTurn}
              size={120}
            />

            {/* Input Bar — Controlled and Synced */}
            <div className="w-full max-w-md">
              <WordInput
                wordLength={gameState.config.wordLength}
                disabled={!isYourTurn}
                value={typedBuffer}
                onChange={setTypedBuffer}
                onSubmit={handleSubmitWord}
                hasError={hasInputError}
              />
            </div>

            {/* On-Screen Virtual Keyboard Toggle & View */}
            {showKeyboard && isYourTurn && (
              <div className="w-full pt-1">
                <VirtualKeyboard
                  disabled={!isYourTurn}
                  onKeyPress={(char) => {
                    setTypedBuffer((prev) =>
                      prev.length < gameState.config.wordLength ? prev + char : prev
                    );
                  }}
                  onBackspace={() => setTypedBuffer((prev) => prev.slice(0, -1))}
                  onSubmit={() => {
                    if (typedBuffer.length === gameState.config.wordLength) {
                      handleSubmitWord(typedBuffer);
                    }
                  }}
                />
              </div>
            )}

            {/* Forfeit and Keyboard Toggle Options */}
            <div className="flex items-center gap-4 text-xs font-medium text-brand-ink/50 dark:text-brand-cream/50 pt-1">
              <button
                type="button"
                onClick={() => setShowKeyboard(!showKeyboard)}
                className="hover:text-brand-ink dark:hover:text-brand-cream transition-colors flex items-center gap-1.5"
              >
                <Keyboard className="w-3.5 h-3.5" />
                {showKeyboard ? 'Hide On-Screen Keyboard' : 'Show On-Screen Keyboard'}
              </button>

              {isYourTurn && (
                <>
                  <span>•</span>
                  <button
                    type="button"
                    onClick={handleGiveUp}
                    className="hover:text-brand-orange transition-colors flex items-center gap-1"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    I give up
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Mobile-Only Word History (Horizontal Strip at Bottom) */}
          <div className="lg:hidden w-full bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-2xl p-4 shadow-card">
            <WordHistory history={gameState.wordHistory} orientation="horizontal" />
          </div>
        </div>

        {/* Right Wing: Match Intel Deck on Desktop */}
        <aside className="hidden xl:flex flex-col w-[330px] xl:w-[350px] shrink-0 gap-4 sticky top-20">
          {/* Card 1: Match Intel */}
          <div className="bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-3xl p-5 shadow-card flex flex-col gap-3">
            <div className="flex items-center gap-2 border-b-2 border-brand-ink/5 dark:border-white/5 pb-2.5">
              <Swords className="w-4 h-4 text-brand-blue" />
              <span className="font-display font-extrabold text-xs uppercase tracking-wider text-brand-ink/80 dark:text-brand-cream/80">
                Match Intel
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-left">
              <div className="p-2.5 rounded-xl bg-brand-cream/60 dark:bg-white/5 border border-brand-ink/5 dark:border-white/5">
                <span className="text-[10px] uppercase font-bold text-brand-ink/50 dark:text-brand-cream/50 block">Round</span>
                <span className="font-mono font-black text-xl text-brand-blue">{gameState.round}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-brand-cream/60 dark:bg-white/5 border border-brand-ink/5 dark:border-white/5">
                <span className="text-[10px] uppercase font-bold text-brand-ink/50 dark:text-brand-cream/50 block">Total Words</span>
                <span className="font-mono font-black text-xl text-brand-ink dark:text-brand-cream">{gameState.wordHistory.length}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-brand-blue/10 border border-brand-blue/20 text-xs font-bold text-brand-ink/80 dark:text-brand-cream/90">
              <Shield className="w-3.5 h-3.5 text-brand-blue shrink-0" />
              <span>{isYourTurn ? 'Your move — transform 1 letter!' : `Waiting for ${opponentPlayer?.name || 'opponent'}...`}</span>
            </div>
          </div>

          {/* Card 2: Quick Sound Switcher */}
          <div className="bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-3xl p-5 shadow-card flex flex-col gap-3">
            <div className="flex items-center justify-between border-b-2 border-brand-ink/5 dark:border-white/5 pb-2.5">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-brand-orange" />
                <span className="font-display font-extrabold text-xs uppercase tracking-wider text-brand-ink/80 dark:text-brand-cream/80">
                  Typing Profile
                </span>
              </div>
              <span className="text-[10px] font-bold text-brand-orange uppercase">{typingProfile}</span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {typingProfiles.map((tp) => (
                <button
                  key={tp.id}
                  type="button"
                  onClick={() => handleProfileSwitch(tp.id)}
                  className={`p-2 rounded-xl border text-left transition-all ${
                    typingProfile === tp.id
                      ? 'bg-brand-orange/10 border-brand-orange text-brand-orange font-bold shadow-sm'
                      : 'bg-brand-cream/40 dark:bg-white/5 border-transparent text-brand-ink/70 dark:text-brand-cream/70 hover:bg-brand-cream/80'
                  }`}
                >
                  <span className="text-xs font-bold block">{tp.label}</span>
                  <span className="text-[10px] opacity-60 block truncate">{tp.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Card 3: Shortcuts */}
          <div className="bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-2xl p-4 shadow-card flex flex-col gap-2.5">
            <div className="flex items-center gap-2 border-b-2 border-brand-ink/5 dark:border-white/5 pb-2">
              <Command className="w-4 h-4 text-brand-yellow" />
              <span className="font-display font-extrabold text-xs uppercase tracking-wider text-brand-ink/80 dark:text-brand-cream/80">
                Hotkeys
              </span>
            </div>

            <div className="flex flex-col gap-1.5 text-xs text-brand-ink/70 dark:text-brand-cream/70">
              <div className="flex items-center justify-between">
                <span>Type directly</span>
                <kbd className="px-1.5 py-0.5 rounded bg-brand-ink/5 dark:bg-white/10 font-mono text-[10px] font-bold">A-Z</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Submit word</span>
                <kbd className="px-1.5 py-0.5 rounded bg-brand-ink/5 dark:bg-white/10 font-mono text-[10px] font-bold">Enter ⏎</kbd>
              </div>
              <div className="flex items-center justify-between">
                <span>Erase letter</span>
                <kbd className="px-1.5 py-0.5 rounded bg-brand-ink/5 dark:bg-white/10 font-mono text-[10px] font-bold">Backspace ⌫</kbd>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
