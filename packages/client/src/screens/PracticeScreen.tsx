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
  Share2,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { selectStartingWord, normalizeWord, findChangedIndex, type WordEntry } from '@katch/engine';
import { isValidLexiconWord } from '../lib/offline-dictionary.js';
import { useGameStore } from '../stores/gameStore.js';
import { useSettingsStore } from '../stores/settingsStore.js';
import { useProfileStore } from '../stores/profileStore.js';
import { WordDisplay } from '../components/game/WordDisplay.js';
import { WordHistory } from '../components/game/WordHistory.js';
import { WordInput } from '../components/game/WordInput.js';
import { LetterTile } from '../components/game/LetterTile.js';
import { Timer } from '../components/game/Timer.js';
import { VirtualKeyboard } from '../components/game/VirtualKeyboard.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { sounds, type TypingSoundProfile } from '../lib/sounds.js';
import { practiceShareText, shareText } from '../lib/share.js';
import { findNextWords } from '../lib/next-word.js';
import { NextWordHint } from '../components/ui/NextWordHint.js';

export const PracticeScreen: React.FC = () => {
  const {
    setScreen,
    setErrorToast,
    practiceScore,
    setPracticeScore,
    practiceBest,
    setPracticeBest,
    showPracticeRules,
    setShowPracticeRules,
    showPracticeHistory,
    setShowPracticeHistory,
  } = useGameStore();

  const { typingProfile, setTypingProfile } = useSettingsStore();
  const { recordGameResult } = useProfileStore();

  const WORD_LENGTH = 4;
  const TURN_DURATION = 30;

  const [currentWord, setCurrentWord] = useState('');
  const [history, setHistory] = useState<WordEntry[]>([]);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(practiceBest || 0);
  const [turnStartTime, setTurnStartTime] = useState(Date.now());
  const [isGameOver, setIsGameOver] = useState(false);
  const [shareDone, setShareDone] = useState(false);
  const [nextWords, setNextWords] = useState<string[]>([]);
  const [hasInputError, setHasInputError] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [typedBuffer, setTypedBuffer] = useState('');

  // Pre-game briefing: timer does not run until player clicks Start Practice!
  const [isPracticeStarted, setIsPracticeStarted] = useState(false);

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

  // Show rules modal on first entry — let the KATCH → icon header morph play first
  useEffect(() => {
    const timer = window.setTimeout(() => setShowPracticeRules(true), 420);
    return () => window.clearTimeout(timer);
  }, [setShowPracticeRules]);

  // Load personal best on mount
  useEffect(() => {
    const saved = localStorage.getItem('katch_practice_best');
    if (saved) {
      const b = parseInt(saved, 10);
      setBestScore(b);
      setPracticeBest(b);
    }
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
    setPracticeScore(0);
    setTurnStartTime(now);
    setIsGameOver(false);
    setTypedBuffer('');
  };

  const handleStartPractice = () => {
    sounds.playValidWord();
    setIsPracticeStarted(true);
    setShowPracticeRules(false);
    setTurnStartTime(Date.now());
  };

  const handlePlayAgain = () => {
    prepareNewPractice();
    setIsPracticeStarted(true);
    setShowPracticeRules(false);
    setTurnStartTime(Date.now());
  };

  // Timer Countdown Check (Only runs when practice is active and not over)
  useEffect(() => {
    if (isGameOver || !isPracticeStarted || showPracticeRules) return;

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
  }, [turnStartTime, isGameOver, isPracticeStarted, showPracticeRules, score, recordGameResult]);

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
    setPracticeScore(nextScore);
    setTypedBuffer('');

    if (nextScore > bestScore) {
      setBestScore(nextScore);
      setPracticeBest(nextScore);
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

  const handleShareStreak = async () => {
    sounds.playClick();
    try {
      await shareText(practiceShareText(score, 4));
      setShareDone(true);
      window.setTimeout(() => setShareDone(false), 2200);
    } catch {
      // Dismissed share sheet.
    }
  };

  useEffect(() => {
    if (!isGameOver) {
      setNextWords([]);
      return;
    }
    let cancelled = false;
    findNextWords(currentWord, [...history.map((entry) => entry.word), currentWord])
      .then((words) => {
        if (!cancelled) setNextWords(words);
      })
      .catch(() => {
        // A failed hint must never break the game over screen.
      });
    return () => {
      cancelled = true;
    };
  }, [isGameOver, currentWord, history]);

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
    <div className="w-full max-w-[1560px] mx-auto flex flex-col justify-between h-full p-2 sm:p-4 sm:h-auto sm:min-h-[calc(100vh-80px)] sm:gap-6 sm:py-4 sm:px-8 xl:px-12 select-none overflow-hidden sm:overflow-visible">
      {/* Main 3-Column Desktop Layout (Left Rail + Center Arena + Right Intel Wing) */}
      <div className="w-full flex-1 flex flex-col lg:flex-row gap-4 xl:gap-8 items-center lg:items-start justify-between sm:justify-center min-h-0">
        {/* Left Wing: Word Chain History Rail — Wide and Expansive on Desktop */}
        <aside className="hidden lg:flex flex-col w-[380px] xl:w-[420px] shrink-0 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 rounded-3xl p-5 shadow-card sticky top-20 min-h-[620px]">
          <WordHistory history={history} orientation="vertical" />
        </aside>

        {/* Center Stage: The Main Arena — Vertically centered on mobile, 0 scroll */}
        <div className="w-full max-w-2xl flex-1 flex flex-col items-center justify-between sm:justify-start min-h-0">
          {!isGameOver ? (
            <div className="w-full flex-1 flex flex-col items-center justify-between sm:justify-start sm:game-surface sm:p-7 sm:shadow-card sm:rounded-3xl sm:gap-4 min-h-0">
              <div className="text-center hidden sm:block">
                <span className="text-[11px] uppercase font-bold tracking-widest text-brand-orange">
                  Solo Practice Arena
                </span>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-brand-ink dark:text-brand-cream tracking-tight">
                  Keep The Chain Alive
                </h2>
              </div>

              {/* Streak & personal best sit above the timer */}
              <div className="shrink-0 flex items-center justify-center gap-2 pt-3 mb-5 sm:pt-0 sm:mb-3">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setShowPracticeHistory(true);
                  }}
                  aria-label={`Word chain: ${score}`}
                  className="h-8 px-3 rounded-xl flex items-center gap-1.5 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 text-brand-ink dark:text-brand-cream shadow-sm focus:outline-none"
                >
                  <Flame className="w-3.5 h-3.5 text-brand-lime fill-brand-lime/20" />
                  <span className="font-mono text-brand-orange text-xs font-extrabold">{score}</span>
                </button>
                <div
                  aria-label={`Personal best: ${bestScore}`}
                  className="h-8 px-3 rounded-xl flex items-center gap-1.5 bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 text-brand-ink/80 dark:text-brand-cream/80 shadow-sm"
                >
                  <Trophy className="w-3.5 h-3.5 text-brand-yellow fill-brand-yellow/20" />
                  <span className="font-mono text-brand-ink dark:text-brand-cream text-xs font-bold">{bestScore}</span>
                </div>
              </div>

              {/* Timer pinned below the streak badges */}
              <div className="shrink-0">
                <Timer
                  turnStartTime={turnStartTime}
                  turnDuration={TURN_DURATION}
                  isYourTurn={true}
                  size={isMobile ? 96 : 120}
                  isPaused={!isPracticeStarted || showPracticeRules}
                />
              </div>

              {/* Center Board Area: Current Word (vertically centered) */}
              <div className="w-full flex-1 flex flex-col items-center justify-center gap-2 sm:gap-4 sm:my-auto min-h-0">
                {/* Current Word in XL Tiles */}
                <div className="py-0.5 sm:py-1">
                  <WordDisplay
                    word={currentWord}
                    changedIndex={changedIndex}
                    size="xl"
                  />
                </div>

              </div>

              {/* Input Box — docked directly above the keyboard */}
              <div className="w-full shrink-0 max-w-md px-1 sm:px-0 pb-1">
                <WordInput
                  wordLength={WORD_LENGTH}
                  disabled={isGameOver || !isPracticeStarted}
                  value={typedBuffer}
                  onChange={setTypedBuffer}
                  onSubmit={handleSubmitWord}
                  hasError={hasInputError}
                />
              </div>

              {/* On-Screen Keyboard — Docked Flush at Bottom */}
              {showKeyboard && (
                <div className="w-full shrink-0 pt-1 pb-1 sm:pb-0">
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
                className="hidden sm:flex text-xs text-brand-ink/50 dark:text-brand-cream/50 hover:text-brand-ink dark:hover:text-brand-cream font-semibold transition-colors items-center gap-1.5 pt-1"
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

              <NextWordHint stuckWord={currentWord} words={nextWords} />

              <div className="w-full flex flex-col gap-2.5 mt-2">
                <Button size="lg" fullWidth variant="primary" onClick={handlePlayAgain}>
                  <RotateCcw className="w-4 h-4 mr-1" />
                  Try Again
                </Button>
                <Button size="md" fullWidth variant="secondary" onClick={handleShareStreak}>
                  {shareDone ? (
                    <>
                      <Check className="w-4 h-4 mr-1" />
                      Shared
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 mr-1" />
                      Share my streak
                    </>
                  )}
                </Button>
                <Button size="md" fullWidth variant="ghost" onClick={() => setScreen('home')}>
                  Back to Home
                </Button>
              </div>
            </Card>
          )}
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

      {/* Mobile Word History Modal Drawer */}
      <AnimatePresence>
        {showPracticeHistory && (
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
                  <Flame className="w-5 h-5 text-brand-lime" />
                  <h3 className="font-display font-bold text-lg">Word Chain History</h3>
                  <span className="font-mono text-xs px-2 py-0.5 rounded-full bg-brand-orange/20 text-brand-orange font-bold">
                    {score} words
                  </span>
                </div>
                <button
                  onClick={() => setShowPracticeHistory(false)}
                  className="p-1 rounded-lg hover:bg-brand-ink/5 dark:hover:bg-white/10"
                >
                  <X className="w-5 h-5 text-text-secondary dark:text-brand-cream/60" />
                </button>
              </div>
              <div className="overflow-y-auto max-h-[55vh] pr-1">
                <WordHistory history={history} orientation="vertical" />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* How to Play / Solo Practice Briefing Modal Pop (Timer is paused while open) */}
      <AnimatePresence>
        {showPracticeRules && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-brand-ink/65 dark:bg-black/80 backdrop-blur-sm animate-fade-in">
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 16 }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-brand-white dark:bg-[#1E1D26] border-2 border-border-default dark:border-white/15 rounded-3xl p-5 sm:p-7 shadow-popup flex flex-col gap-4 sm:gap-5 text-brand-ink dark:text-brand-cream relative"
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
                      setShowPracticeRules(false);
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
