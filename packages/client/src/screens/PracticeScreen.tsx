// ============================================================================
// Katch Client — PracticeScreen
// Solo endless chain mode: timer refills on every good word, beat personal best.
// Includes pre-practice How-To-Play briefing overlay with paused timer.
// ============================================================================

import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Flame,
  RotateCcw,
  Trophy,
  Keyboard,
  Volume2,
  Sparkles,
  Command,
  Zap,
  BookOpen,
  Play,
  X,
  CheckCircle2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { selectStartingWord, normalizeWord, findChangedIndex, type WordEntry } from '@katch/engine';
import { isValidLexiconWord } from '../lib/offline-dictionary.js';
import { useGameStore } from '../stores/gameStore.js';
import { useSettingsStore } from '../stores/settingsStore.js';
import { useAuthStore } from '../stores/authStore.js';
import { WordDisplay } from '../components/game/WordDisplay.js';
import { WordHistory } from '../components/game/WordHistory.js';
import { WordInput } from '../components/game/WordInput.js';
import { LetterTile } from '../components/game/LetterTile.js';
import { Timer } from '../components/game/Timer.js';
import { VirtualKeyboard } from '../components/game/VirtualKeyboard.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { sounds, type TypingSoundProfile } from '../lib/sounds.js';

export const PracticeScreen: React.FC = () => {
  const { setScreen, setErrorToast } = useGameStore();
  const { typingProfile, setTypingProfile } = useSettingsStore();
  const { recordGameResult } = useAuthStore();

  const WORD_LENGTH = 4;
  const TURN_DURATION = 30;

  const [currentWord, setCurrentWord] = useState('');
  const [history, setHistory] = useState<WordEntry[]>([]);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [turnStartTime, setTurnStartTime] = useState(Date.now());
  const [isGameOver, setIsGameOver] = useState(false);
  const [hasInputError, setHasInputError] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [typedBuffer, setTypedBuffer] = useState('');

  // Pre-game briefing: timer does not run until player clicks Start Practice!
  const [isPracticeStarted, setIsPracticeStarted] = useState(false);
  const [showRulesModal, setShowRulesModal] = useState(true);

  // Load personal best on mount
  useEffect(() => {
    const saved = localStorage.getItem('katch_practice_best');
    if (saved) setBestScore(parseInt(saved, 10));
    prepareNewPractice();
  }, []);

  const prepareNewPractice = () => {
    const startWord = selectStartingWord(WORD_LENGTH);
    const now = Date.now();
    setCurrentWord(startWord);
    setHistory([
      {
        word: startWord,
        playerId: 'SYSTEM',
        playerName: 'Origin',
        changedIndex: -1,
        timestamp: now,
        round: 1,
      },
    ]);
    setScore(0);
    setTurnStartTime(now);
    setIsGameOver(false);
    setTypedBuffer('');
  };

  const handleStartPractice = () => {
    sounds.playValidWord();
    setIsPracticeStarted(true);
    setShowRulesModal(false);
    setTurnStartTime(Date.now());
  };

  const handlePlayAgain = () => {
    prepareNewPractice();
    setIsPracticeStarted(true);
    setShowRulesModal(false);
    setTurnStartTime(Date.now());
  };

  // Timer Countdown Check (Only runs when practice is active and not over)
  useEffect(() => {
    if (isGameOver || !isPracticeStarted || showRulesModal) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const elapsed = (now - turnStartTime) / 1000;
      if (elapsed >= TURN_DURATION) {
        sounds.playDefeat();
        setIsGameOver(true);
        recordGameResult(score >= 5, score);
      }
    }, 250);

    return () => clearInterval(interval);
  }, [turnStartTime, isGameOver, isPracticeStarted, showRulesModal, score, recordGameResult]);

  const handleSubmitWord = (newWord: string) => {
    if (isGameOver || !isPracticeStarted) return;

    const normalized = normalizeWord(newWord);
    const usedWords = new Set(history.map((h) => h.word));

    if (normalized.length !== WORD_LENGTH) {
      setErrorToast(`Must be ${WORD_LENGTH} letters!`);
      triggerError();
      return;
    }

    if (normalized === currentWord) {
      setErrorToast('You must change exactly 1 letter!');
      triggerError();
      return;
    }

    const changedIndex = findChangedIndex(currentWord, normalized);
    if (changedIndex === -1) {
      setErrorToast('Change exactly 1 letter!');
      triggerError();
      return;
    }

    if (usedWords.has(normalized)) {
      setErrorToast('Word already used in this chain!');
      triggerError();
      return;
    }

    if (!isValidLexiconWord(normalized)) {
      setErrorToast(`"${normalized}" is not in the dictionary!`);
      triggerError();
      return;
    }

    // Valid word!
    sounds.playValidWord();
    const now = Date.now();
    const newEntry: WordEntry = {
      word: normalized,
      playerId: 'SOLO',
      playerName: 'You',
      changedIndex,
      timestamp: now,
      round: score + 2,
    };

    setCurrentWord(normalized);
    setHistory((prev) => [...prev, newEntry]);
    const nextScore = score + 1;
    setScore(nextScore);
    setTypedBuffer('');

    if (nextScore > bestScore) {
      setBestScore(nextScore);
      localStorage.setItem('katch_practice_best', String(nextScore));
    }

    // Refill turn timer
    setTurnStartTime(now);
  };

  const triggerError = () => {
    sounds.playInvalid();
    setHasInputError(true);
    setTimeout(() => setHasInputError(false), 500);
  };

  const handleProfileSwitch = (p: TypingSoundProfile) => {
    setTypingProfile(p);
    sounds.playTypingSound(p, 'K');
  };

  const lastEntry = history[history.length - 1];
  const changedIndex = lastEntry ? lastEntry.changedIndex : -1;

  const typingProfiles: { id: TypingSoundProfile; label: string; desc: string }[] = [
    { id: 'thocky', label: 'Thocky', desc: 'Linear switch' },
    { id: 'bubbly', label: 'Bubbly', desc: 'Soft pop' },
    { id: 'typewriter', label: 'Typewriter', desc: 'Mechanical bell' },
    { id: 'clicky', label: 'Clicky', desc: 'Blue click' },
  ];

  const exampleSteps = [
    { word: 'COLD', changed: -1 },
    { word: 'HOLD', changed: 0 },
    { word: 'GOLD', changed: 0 },
  ];

  return (
    <div className="w-full max-w-[1560px] mx-auto flex flex-col gap-6 py-4 px-4 sm:px-8 xl:px-12 min-h-[calc(100vh-80px)]">
      {/* Top Header Row */}
      <div className="w-full flex items-center justify-between">
        <button
          onClick={() => setScreen('home')}
          className="p-2 rounded-xl text-brand-ink/70 dark:text-brand-cream/70 hover:text-brand-ink dark:hover:text-brand-cream hover:bg-brand-ink/5 dark:hover:bg-white/5 transition-colors flex items-center gap-2 font-display font-bold text-sm"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Exit Practice</span>
        </button>

        {/* Score & Streak Badges — Clean Border and shadow-sm, NO giant white shelf */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => {
              sounds.playClick();
              setShowRulesModal(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border-2 border-border-default dark:border-white/10 hover:border-brand-orange bg-brand-white dark:bg-[#24232B] text-brand-ink/80 dark:text-brand-cream transition-colors shadow-sm"
            title="How to play"
          >
            <BookOpen className="w-3.5 h-3.5 text-brand-orange" />
            <span className="hidden sm:inline">Rules</span>
          </button>

          <div className="flex items-center gap-1.5 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 px-3.5 py-1.5 rounded-full text-xs font-bold shadow-sm text-brand-ink dark:text-brand-cream">
            <Flame className="w-4 h-4 text-brand-lime fill-brand-lime/20" />
            <span>Chain:</span>
            <span className="font-mono text-brand-orange text-sm font-extrabold">{score}</span>
          </div>

          <div className="flex items-center gap-1.5 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-sm text-brand-ink/75 dark:text-brand-cream/75">
            <Trophy className="w-3.5 h-3.5 text-brand-yellow fill-brand-yellow/20" />
            <span>Best:</span>
            <span className="font-mono text-brand-ink dark:text-brand-cream font-bold">{bestScore}</span>
          </div>
        </div>
      </div>

      {/* Main 3-Column Desktop Layout (Left Rail + Center Arena + Right Intel Wing) */}
      <div className="w-full flex flex-col lg:flex-row gap-6 xl:gap-8 items-start justify-center">
        {/* Left Wing: Word Chain History Rail — Wide and Expansive */}
        <aside className="hidden lg:flex flex-col w-[380px] xl:w-[420px] shrink-0 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-3xl p-5 shadow-card sticky top-20 min-h-[620px]">
          <WordHistory history={history} orientation="vertical" />
        </aside>

        {/* Center Stage: The Main Arena — Perfectly centered in the viewport */}
        <div className="w-full max-w-2xl flex-1 flex flex-col items-center">
          {!isGameOver ? (
            <div className="w-full game-surface p-6 sm:p-7 flex flex-col items-center gap-5 shadow-card rounded-3xl">
              <div className="text-center">
                <span className="text-[11px] uppercase font-bold tracking-widest text-brand-orange">
                  Solo Practice Arena
                </span>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-brand-ink dark:text-brand-cream tracking-tight">
                  Keep The Chain Alive
                </h2>
              </div>

              {/* Current Word in XL Tiles */}
              <div className="py-1">
                <WordDisplay
                  word={currentWord}
                  changedIndex={changedIndex}
                  size="xl"
                />
              </div>

              {/* Glowing Circular Timer */}
              <Timer
                turnStartTime={turnStartTime}
                turnDuration={TURN_DURATION}
                isYourTurn={true}
                size={120}
                isPaused={!isPracticeStarted || showRulesModal}
              />

              {/* Input Box — Fully Controlled & Synced */}
              <div className="w-full max-w-md">
                <WordInput
                  wordLength={WORD_LENGTH}
                  disabled={isGameOver || !isPracticeStarted}
                  value={typedBuffer}
                  onChange={setTypedBuffer}
                  onSubmit={handleSubmitWord}
                  hasError={hasInputError}
                />
              </div>

              {/* On-Screen Keyboard — Fully Wired & Responsive */}
              {showKeyboard && (
                <div className="w-full pt-1">
                  <VirtualKeyboard
                    disabled={isGameOver || !isPracticeStarted}
                    onKeyPress={(char) => {
                      setTypedBuffer((prev) => (prev.length < WORD_LENGTH ? prev + char : prev));
                    }}
                    onBackspace={() => setTypedBuffer((prev) => prev.slice(0, -1))}
                    onSubmit={() => {
                      if (typedBuffer.length === WORD_LENGTH) {
                        handleSubmitWord(typedBuffer);
                      }
                    }}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowKeyboard(!showKeyboard)}
                className="text-xs text-brand-ink/50 dark:text-brand-cream/50 hover:text-brand-ink dark:hover:text-brand-cream font-semibold transition-colors flex items-center gap-1.5 pt-1"
              >
                <Keyboard className="w-3.5 h-3.5" />
                {showKeyboard ? 'Hide On-Screen Keyboard' : 'Show On-Screen Keyboard'}
              </button>
            </div>
          ) : (
            /* Game Over State */
            <Card className="w-full max-w-sm my-auto text-center flex flex-col items-center gap-4 p-8 shadow-card">
              <span className="text-xs uppercase font-bold text-brand-orange tracking-wider">
                Time's Up!
              </span>
              <h2 className="font-display font-bold text-3xl text-brand-ink dark:text-brand-cream">
                Chain Broken
              </h2>
              <p className="text-sm text-brand-ink/70 dark:text-brand-cream/70">
                You forged a chain of <strong className="text-brand-orange font-bold">{score}</strong> words before the clock ran out!
              </p>

              <div className="w-full flex flex-col gap-2.5 mt-2">
                <Button size="lg" fullWidth variant="primary" onClick={handlePlayAgain}>
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Try Again
                </Button>
                <Button size="md" fullWidth variant="ghost" onClick={() => setScreen('home')}>
                  Back to Home
                </Button>
              </div>
            </Card>
          )}

          {/* Mobile-Only Word History (Horizontal Strip at Bottom) */}
          <div className="lg:hidden w-full bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-2xl p-4 shadow-card">
            <WordHistory history={history} orientation="horizontal" />
          </div>
        </div>

        {/* Right Wing: Match Intel & Pro Deck on Desktop */}
        <aside className="hidden xl:flex xl:col-span-3 flex-col gap-4 sticky top-20">
          {/* Card 1: Match Intel & Performance */}
          <div className="bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-3xl p-5 shadow-card flex flex-col gap-3">
            <div className="flex items-center justify-between border-b-2 border-brand-ink/5 dark:border-white/5 pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-orange" />
                <span className="font-display font-extrabold text-xs uppercase tracking-wider text-brand-ink/80 dark:text-brand-cream/80">
                  Chain Status
                </span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-brand-lime/20 text-brand-lime font-bold">
                {isPracticeStarted ? 'LIVE' : 'WAITING'}
              </span>
            </div>

            <div className="flex flex-col gap-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-brand-ink/5 dark:border-white/5">
                <span className="text-brand-ink/60 dark:text-brand-cream/60">Current Chain</span>
                <span className="font-mono font-bold text-brand-orange text-sm">{score} words</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-brand-ink/5 dark:border-white/5">
                <span className="text-brand-ink/60 dark:text-brand-cream/60">Personal Best</span>
                <span className="font-mono font-bold text-brand-ink dark:text-brand-cream">{bestScore}</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-brand-ink/60 dark:text-brand-cream/60">Timer Per Word</span>
                <span className="font-mono font-bold text-brand-blue">30s Refill</span>
              </div>
            </div>
          </div>

          {/* Card 2: Typing Soundswitch */}
          <div className="bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-3xl p-5 shadow-card flex flex-col gap-3">
            <div className="flex items-center justify-between border-b-2 border-brand-ink/5 dark:border-white/5 pb-2">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-brand-blue" />
                <span className="font-display font-extrabold text-xs uppercase tracking-wider text-brand-ink/80 dark:text-brand-cream/80">
                  Typing Profile
                </span>
              </div>
              <span className="text-[10px] font-bold text-brand-blue uppercase">{typingProfile}</span>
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

          {/* Card 3: Keyboard Controls & Tips */}
          <div className="bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-3xl p-5 shadow-card flex flex-col gap-2.5">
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

      {/* How to Play / Solo Practice Briefing Modal Pop (Timer is paused while open) */}
      <AnimatePresence>
        {showRulesModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-ink/65 dark:bg-black/80 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 16 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="w-full max-w-md bg-brand-white dark:bg-[#1E1D26] border-2 border-border-default dark:border-white/15 rounded-3xl p-6 sm:p-7 shadow-popup flex flex-col gap-5 text-brand-ink dark:text-brand-cream relative"
            >
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b-2 border-border-default dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-brand-orange text-white flex items-center justify-center font-display font-black text-lg shadow-sm">
                    K
                  </div>
                  <div>
                    <h2 className="font-display font-extrabold text-xl tracking-tight leading-tight">
                      How To Play Katch
                    </h2>
                    <span className="text-xs text-text-tertiary">Solo Practice Briefing</span>
                  </div>
                </div>

                {isPracticeStarted && (
                  <button
                    onClick={() => {
                      sounds.playClick();
                      setShowRulesModal(false);
                    }}
                    className="p-1.5 rounded-xl hover:bg-brand-ink/5 dark:hover:bg-white/10 transition-colors"
                  >
                    <X className="w-5 h-5 text-text-secondary dark:text-brand-cream/60" />
                  </button>
                )}
              </div>

              {/* Demonstration Word Ladder */}
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-text-tertiary">
                  Word Ladder Example
                </span>
                <div className="flex items-center justify-center gap-1.5 sm:gap-2 p-2 sm:p-3 bg-brand-cream/70 dark:bg-[#25232F] rounded-2xl border border-border-default dark:border-white/10 overflow-hidden scale-95 sm:scale-100 origin-center">
                  {exampleSteps.slice(0, 2).map((step, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && <span className="text-xs font-bold text-brand-orange">→</span>}
                      <div className="flex gap-1">
                        {step.word.split('').map((char, cIdx) => (
                          <LetterTile
                            key={cIdx}
                            letter={char}
                            isChanged={cIdx === step.changed}
                            size="sm"
                          />
                        ))}
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* 3 Simple Rules */}
              <ol className="flex flex-col gap-3 text-xs sm:text-sm text-text-secondary dark:text-brand-cream/80">
                <li className="flex items-start gap-3">
                  <span className="font-mono font-black text-white shrink-0 bg-brand-orange w-5 h-5 rounded-md flex items-center justify-center text-xs shadow-sm">
                    1
                  </span>
                  <span>Look at the active word on screen (e.g. <strong>{currentWord}</strong>).</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono font-black text-white shrink-0 bg-brand-orange w-5 h-5 rounded-md flex items-center justify-center text-xs shadow-sm">
                    2
                  </span>
                  <span>Change <strong>exactly one letter</strong> to form another valid dictionary word.</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="font-mono font-black text-white shrink-0 bg-brand-orange w-5 h-5 rounded-md flex items-center justify-center text-xs shadow-sm">
                    3
                  </span>
                  <span>The <strong>30s clock refills</strong> on every correct move. Keep the streak going!</span>
                </li>
              </ol>

              {/* Status Note: Timer is Paused */}
              <div className="flex items-center gap-2 p-3 rounded-xl bg-brand-lime/15 border border-brand-lime/30 text-xs font-bold text-brand-ink dark:text-brand-cream">
                <CheckCircle2 className="w-4 h-4 text-brand-lime shrink-0" />
                <span>Timer is paused — take your time to review!</span>
              </div>

              {/* Big Start Button */}
              <Button
                size="lg"
                fullWidth
                variant="primary"
                onClick={handleStartPractice}
                className="text-base"
              >
                <Play className="w-5 h-5 mr-1 fill-white" />
                {isPracticeStarted ? 'Resume Practice' : 'Got It! Start Practice'}
              </Button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
