// ============================================================================
// Katch Client — GameScreen (The Main Arena)
// Flagship gameplay view with beveled stone blocks, circular timer, input, and history.
// ============================================================================

import React, { useState, useEffect } from 'react';
import { Flag, Keyboard, Volume2, Shield, Swords, Command, History, X, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../stores/gameStore.js';
import { useSettingsStore } from '../stores/settingsStore.js';
import { useReactionStore } from '../stores/reactionStore.js';
import { getTransport } from '../lib/transport.js';
import { WordDisplay } from '../components/game/WordDisplay.js';
import { Timer } from '../components/game/Timer.js';
import { PlayerIndicator } from '../components/game/PlayerIndicator.js';
import { WordHistory } from '../components/game/WordHistory.js';
import { WordInput } from '../components/game/WordInput.js';
import { VirtualKeyboard } from '../components/game/VirtualKeyboard.js';
import { sounds, type TypingSoundProfile } from '../lib/sounds.js';

const QUICK_REACTIONS = [
  { codepoint: '1f602', emoji: '😂', label: 'Laugh' },
  { codepoint: '1f620', emoji: '😡', label: 'Angry' },
  { codepoint: '1f525', emoji: '🔥', label: 'Fire' },
  { codepoint: '1f44f', emoji: '👏', label: 'Clap' },
  { codepoint: '1f3c6', emoji: '🏆', label: 'Trophy' },
  { codepoint: '2764', emoji: '❤️', label: 'Heart' },
];

export const GameScreen: React.FC = () => {
  const { gameState, playerId, setErrorToast, showGameHistory, setShowGameHistory } = useGameStore();
  const reactions = useReactionStore((s) => s.items);
  const { typingProfile, setTypingProfile } = useSettingsStore();
  const [hasInputError, setHasInputError] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [typedBuffer, setTypedBuffer] = useState('');

  // Track viewport width for responsive timer size and layout
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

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

    const transport = getTransport();
    transport.emit('game:submit', { word }, (res: any) => {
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
      const transport = getTransport();
      transport.emit('game:giveup');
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
    <div className="w-full max-w-[1560px] mx-auto flex flex-col justify-between h-full p-2 sm:p-4 sm:h-auto sm:min-h-[calc(100vh-80px)] sm:gap-6 sm:py-4 sm:px-8 xl:px-12 select-none overflow-hidden sm:overflow-visible">
      {/* Top: Players Duel Strip */}
      <div className="w-full grid grid-cols-2 gap-2 sm:gap-3 max-w-4xl mx-auto shrink-0 mb-1 sm:mb-0">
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

      {/* Quick reactions — animated emoji sent to the other player */}
      <div className="w-full max-w-4xl mx-auto flex items-center justify-center gap-2 shrink-0 pb-1">
        <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-widest text-text-tertiary mr-1">
          React
        </span>
        {QUICK_REACTIONS.map((r) => (
          <button
            key={r.codepoint}
            type="button"
            aria-label={`React with ${r.label}`}
            title={r.label}
            onClick={() => {
              sounds.playClick();
              getTransport().emit('game:reaction', { emoji: r.codepoint });
            }}
            className="relative w-9 h-9 rounded-xl flex items-center justify-center text-lg bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 hover:border-brand-orange hover:scale-110 active:scale-95 transition-all shadow-sm"
          >
            <AnimatePresence mode="wait" initial={false}>
              {reactions.find((item) => item.codepoint === r.codepoint) ? (
                <div key="animated" className="relative w-full h-full flex items-center justify-center">
                  <span className="absolute text-lg">{r.emoji}</span>
                  <motion.img
                    src={`https://fonts.gstatic.com/s/e/notoemoji/latest/${r.codepoint}/512.gif`}
                    alt=""
                    initial={{ scale: 0.4, opacity: 0, rotate: -15 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 1.25, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 460, damping: 20 }}
                    className="absolute w-6 h-6 object-contain"
                  />
                </div>
              ) : (
                <motion.span
                  key="idle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {r.emoji}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        ))}
      </div>

      {/* Main 3-Column Desktop Layout (Left Rail + Center Arena + Right Intel Wing) */}
      <div className="w-full flex-1 flex flex-col lg:flex-row gap-4 xl:gap-8 items-center lg:items-start justify-between sm:justify-center min-h-0">
        {/* Desktop Left Rail: Word Chain History Ladder — Wide and Expansive */}
        <aside className="hidden lg:flex flex-col w-[380px] xl:w-[420px] shrink-0 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-3xl p-5 shadow-card sticky top-20 min-h-[620px]">
          <WordHistory history={gameState.wordHistory} orientation="vertical" />
        </aside>

        {/* Center Stage: The Main Arena — Vertically centered on mobile */}
        <div className="w-full max-w-2xl flex-1 flex flex-col items-center justify-between sm:justify-start min-h-0">
          {/* Main Arena Table Surface */}
          <div className="w-full flex-1 flex flex-col items-center justify-between sm:justify-start sm:game-surface sm:p-7 sm:shadow-card sm:rounded-3xl sm:gap-4 min-h-0">
            {/* Turn Status Heading */}
            <div className="text-center flex flex-col items-center gap-0.5 sm:gap-1">
              <div className="inline-flex items-center gap-1 sm:gap-1.5 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-mono font-bold text-brand-ink/60 dark:text-brand-cream/60 shadow-sm">
                <span>ROUND {gameState.round}</span>
                <span>•</span>
                <span>{gameState.config.wordLength} LETTERS</span>
              </div>

              <h2 className="font-display font-bold text-lg sm:text-3xl tracking-tight text-brand-ink dark:text-brand-cream mt-0.5 sm:mt-1">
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

            {/* Match streak sits above the timer */}
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setShowGameHistory(true);
              }}
              aria-label={`Match chain: ${gameState.wordHistory.length} words`}
              className="shrink-0 h-8 px-3 mb-5 rounded-xl sm:hidden flex items-center gap-1.5 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 text-brand-ink dark:text-brand-cream shadow-sm focus:outline-none"
            >
              <Flame className="w-3.5 h-3.5 text-brand-lime fill-brand-lime/20" />
              <span className="font-mono text-brand-orange text-xs font-extrabold">{gameState.wordHistory.length}</span>
            </button>

            {/* Timer pinned below the streak badge */}
            <div className="shrink-0 pt-1 sm:pt-0">
              <Timer
                turnStartTime={gameState.turnStartTime}
                turnDuration={gameState.config.turnDuration}
                isYourTurn={isYourTurn}
                size={isMobile ? 96 : 120}
              />
            </div>

            {/* Board Area: Active Word (vertically centered) */}
            <div className="w-full flex-1 flex flex-col items-center justify-center gap-2 sm:gap-4 sm:my-auto min-h-0">
              {/* Current Active Word in XL Stone Blocks */}
              <div className="py-0.5 sm:py-1">
                <WordDisplay
                  word={gameState.currentWord}
                  changedIndex={changedIndex}
                  size="xl"
                />
              </div>

            </div>

            {/* Input Bar — docked directly above the keyboard */}
            <div className="w-full shrink-0 max-w-md px-1 sm:px-0 pb-1">
              <WordInput
                wordLength={gameState.config.wordLength}
                disabled={!isYourTurn}
                value={typedBuffer}
                onChange={setTypedBuffer}
                onSubmit={handleSubmitWord}
                hasError={hasInputError}
              />
            </div>

            {/* On-Screen Virtual Keyboard Docked Flush at Bottom */}
            {showKeyboard && isYourTurn && (
              <div className="w-full shrink-0 pt-1 pb-1 sm:pb-0">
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

            {/* Desktop Forfeit and Keyboard Toggle Options */}
            <div className="hidden sm:flex items-center gap-4 text-xs font-medium text-brand-ink/50 dark:text-brand-cream/50 pt-1">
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

      {/* Mobile Word History Modal Drawer for Match */}
      <AnimatePresence>
        {showGameHistory && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-brand-ink/65 dark:bg-black/80 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0 }}
              transition={{ type: 'spring', stiffness: 350, damping: 30 }}
              className="w-full max-w-lg max-h-[80vh] bg-brand-white dark:bg-[#1E1D26] border-t-2 sm:border-2 border-border-default dark:border-white/15 rounded-t-3xl sm:rounded-3xl p-5 shadow-popup flex flex-col gap-4 text-brand-ink dark:text-brand-cream"
            >
              <div className="flex items-center justify-between border-b pb-2.5 border-border-default dark:border-white/10">
                <div className="flex items-center gap-2">
                  <History className="w-5 h-5 text-brand-orange" />
                  <h3 className="font-display font-bold text-lg">Match Word History</h3>
                  <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-brand-blue/20 text-brand-blue font-bold">
                    Round {gameState.round}
                  </span>
                </div>
                <button
                  onClick={() => setShowGameHistory(false)}
                  className="p-1 rounded-lg hover:bg-brand-ink/5 dark:hover:bg-white/10"
                >
                  <X className="w-5 h-5 text-text-secondary dark:text-brand-cream/60" />
                </button>
              </div>
              <div className="overflow-y-auto max-h-[55vh] pr-1">
                <WordHistory history={gameState.wordHistory} orientation="vertical" />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Big playful reaction pops — impossible to miss */}
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
        <AnimatePresence>
          {reactions.map((reaction) => (
            <motion.div
              key={reaction.id}
              className="absolute flex flex-col items-center"
              initial={{ opacity: 0, scale: 0.2, y: 80, rotate: -20 }}
              animate={{
                opacity: [0, 1, 1, 1, 0],
                scale: [0.2, 1.65, 1.2, 1.05, 0.9],
                y: [80, -24, -8, 0, -30],
                rotate: [-20, 12, -7, 0, 0],
              }}
              exit={{ opacity: 0, scale: 1.4 }}
              transition={{ duration: 1.7, times: [0, 0.22, 0.42, 0.7, 1], ease: 'easeOut' }}
            >
              <motion.div
                className="absolute w-36 h-36 rounded-full bg-brand-orange/25 blur-2xl"
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: [0.3, 1.4, 1], opacity: [0, 0.85, 0] }}
                transition={{ duration: 1.2 }}
              />
              <span className="absolute text-6xl drop-shadow-lg">
                {QUICK_REACTIONS.find((r) => r.codepoint === reaction.codepoint)?.emoji ?? '✨'}
              </span>
              <img
                src={`https://fonts.gstatic.com/s/e/notoemoji/latest/${reaction.codepoint}/512.gif`}
                alt=""
                className="relative w-24 h-24 object-contain drop-shadow-[0_12px_18px_rgba(36,35,43,0.35)]"
              />
              <span className="relative mt-1 rounded-full bg-brand-ink/80 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-lg">
                {reaction.playerName}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
