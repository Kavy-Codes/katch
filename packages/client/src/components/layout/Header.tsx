// ============================================================================
// Katch Client — Header Component
// Balanced home bar (help · volume · account · theme · settings) that morphs
// into the Wordle-grade game bar. The hero KATCH flies into this header and back.
// ============================================================================

import React from 'react';
import {
  Volume2,
  VolumeX,
  Settings,
  Sun,
  Moon,
  Contrast,
  ArrowLeft,
  BookOpen,
  History,
} from 'lucide-react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { useGameStore } from '../../stores/gameStore.js';
import { useSettingsStore } from '../../stores/settingsStore.js';
import { useAuthStore } from '../../stores/authStore.js';
import { sounds } from '../../lib/sounds.js';
import { KatchMark } from './KatchMark.js';

export interface HeaderProps {
  onOpenSettings: () => void;
  onOpenRules: () => void;
}

const iconSpring = { type: 'spring' as const, stiffness: 720, damping: 30, mass: 0.6 };

// Reduced-motion users get a clean crossfade instead of the spring/blur morph.
const makeItemVariants = (fromX: number, animate: boolean): Variants => ({
  hidden: animate
    ? { opacity: 0, x: fromX, scale: 0.8, filter: 'blur(3px)' }
    : { opacity: 0 },
  show: {
    opacity: 1,
    x: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: animate ? iconSpring : { duration: 0 },
  },
});

const makeStaggerVariants = (animate: boolean): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: animate ? 0.035 : 0, delayChildren: 0 } },
});

interface HeaderIconButtonProps {
  label: string;
  onClick: () => void;
  animate: boolean;
  className: string;
  layoutId?: string;
  variants?: Variants;
  children: React.ReactNode;
}

/** Tactile, accessible icon button — tap squish + shared-layout friendly. */
const HeaderIconButton: React.FC<HeaderIconButtonProps> = ({
  label,
  onClick,
  animate,
  className,
  layoutId,
  variants,
  children,
}) => (
  <motion.button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    layoutId={layoutId}
    variants={variants}
    whileTap={animate ? { scale: 0.86 } : undefined}
    transition={iconSpring}
    className={`focus:outline-none ${className}`}
  >
    {children}
  </motion.button>
);

export const Header: React.FC<HeaderProps> = ({ onOpenSettings, onOpenRules }) => {
  const {
    screen,
    roomCode,
    resetGame,
    setShowGameHistory,
  } = useGameStore();

  const { isMuted, toggleMute, theme, toggleTheme, reducedMotion } = useSettingsStore();
  const { profile, openProfile } = useAuthStore();
  const animate = !reducedMotion;

  const handleExitClick = () => {
    sounds.playClick();
    if (screen === 'game' && !confirm('Leave match and return home?')) return;
    resetGame();
  };

  const leftItem = makeItemVariants(-18, animate);
  const rightItem = makeItemVariants(18, animate);
  const stagger = makeStaggerVariants(animate);

  const compactThemeIcon =
    theme === 'light' ? (
      <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-brand-ink/80" />
    ) : theme === 'dark' ? (
      <Contrast className="w-4 h-4 sm:w-5 sm:h-5 text-brand-orange" />
    ) : (
      <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-brand-yellow" />
    );

  const muteButton = (layoutId?: string) => (
    <HeaderIconButton
      label={isMuted ? 'Unmute sound' : 'Mute sound'}
      animate={animate}
      layoutId={layoutId}
      variants={rightItem}
      onClick={toggleMute}
      className="p-2 rounded-xl text-text-secondary hover:text-brand-ink dark:hover:text-brand-cream hover:bg-white/80 dark:hover:bg-white/10 transition-colors"
    >
      {isMuted ? (
        <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-text-disabled" />
      ) : (
        <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-brand-orange" />
      )}
    </HeaderIconButton>
  );

  const themeButton = (layoutId?: string) => (
    <HeaderIconButton
      label={
        theme === 'light'
          ? 'Switch to dark mode'
          : theme === 'dark'
          ? 'Switch to OLED black mode'
          : 'Switch to light mode'
      }
      animate={animate}
      layoutId={layoutId}
      variants={rightItem}
      onClick={() => {
        sounds.playClick();
        toggleTheme();
      }}
      className="p-1.5 sm:p-2 rounded-xl text-text-secondary hover:text-brand-ink dark:hover:text-brand-cream hover:bg-white/80 dark:hover:bg-white/10 transition-colors"
    >
      {compactThemeIcon}
    </HeaderIconButton>
  );

  const settingsButton = (layoutId?: string) => (
    <HeaderIconButton
      label="Game settings"
      animate={animate}
      layoutId={layoutId}
      variants={rightItem}
      onClick={onOpenSettings}
      className="p-1.5 sm:p-2 rounded-xl text-text-secondary hover:text-brand-ink dark:hover:text-brand-cream hover:bg-white/80 dark:hover:bg-white/10 transition-colors"
    >
      <Settings className="w-4 h-4 sm:w-5 sm:h-5" />
    </HeaderIconButton>
  );

  return (
    <header className="w-full max-w-[1560px] mx-auto flex items-center px-3 sm:px-8 xl:px-12 h-14 sm:h-16 shrink-0 border-b border-border-default dark:border-white/10 select-none">
      <div className="relative w-full flex items-center">
        <AnimatePresence mode="popLayout" initial={false}>
          {screen === 'home' ? (
            /* Balanced pre-game bar: help · volume · ACCOUNT · theme · settings */
            <motion.div
              key="home-header"
              variants={stagger}
              initial="hidden"
              animate="show"
              exit="hidden"
              className="w-full flex items-center justify-between"
            >
              <div className="flex items-center gap-0.5 sm:gap-1.5">
                <HeaderIconButton
                  label="How to play"
                  animate={animate}
                  variants={leftItem}
                  onClick={() => {
                    sounds.playClick();
                    onOpenRules();
                  }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-brand-ink/80 dark:text-brand-cream border-2 border-border-default dark:border-white/10 hover:border-brand-orange bg-brand-white dark:bg-[#24232B] transition-colors shadow-sm"
                >
                  <BookOpen className="w-4 h-4 text-brand-orange" />
                </HeaderIconButton>
                {muteButton('hdr-mute')}
              </div>

              {/* Account sits dead center before the game starts */}
              <div className="absolute left-1/2 -translate-x-1/2">
                <HeaderIconButton
                  label="Player profile and account"
                  animate={animate}
                  variants={rightItem}
                  onClick={() => {
                    sounds.playClick();
                    openProfile();
                  }}
                  className="flex items-center gap-1.5 p-1 sm:px-2 rounded-xl border border-border-default dark:border-white/10 hover:border-brand-orange/40 bg-white/80 dark:bg-white/5 transition-all"
                >
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    className="w-6 h-6 rounded-lg object-cover bg-brand-cream border border-brand-orange/50"
                  />
                  <span className="hidden sm:inline-block font-display font-bold text-xs text-brand-ink dark:text-brand-cream max-w-[80px] truncate">
                    {profile.name}
                  </span>
                </HeaderIconButton>
              </div>

              <div className="flex items-center gap-0.5 sm:gap-1.5">
                {themeButton('hdr-theme')}
                {settingsButton('hdr-settings')}
              </div>
            </motion.div>
          ) : (
            /* In-game bar: hero KATCH + exit on the left, stats + controls on the right */
            <motion.div
              key="game-header"
              variants={stagger}
              initial="hidden"
              animate="show"
              exit="hidden"
              className="w-full flex items-center justify-between"
            >
              {/* The hero KATCH lands here — dead center, where the account sat on Home */}
              <div className="absolute left-1/2 -translate-x-1/2">
                <KatchMark
                  variant="small"
                  layoutId="katch-mark"
                  className="hidden min-[360px]:flex"
                />
              </div>

              <div className="flex items-center gap-2">
                <HeaderIconButton
                  label="Exit to home"
                  animate={animate}
                  variants={leftItem}
                  onClick={handleExitClick}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-brand-ink/80 dark:text-brand-cream/80 hover:text-brand-ink dark:hover:text-brand-cream bg-brand-white dark:bg-[#24232B] border-2 border-brand-ink/10 dark:border-white/10 hover:border-brand-orange transition-colors shadow-sm"
                >
                  <ArrowLeft className="w-5 h-5" />
                </HeaderIconButton>
                <motion.span
                  variants={leftItem}
                  className="hidden sm:inline font-display font-bold text-xs uppercase tracking-wider text-brand-ink/60 dark:text-brand-cream/60"
                >
                  {screen === 'practice' ? 'Solo Practice' : screen === 'game' ? 'Duel Arena' : 'Back'}
                </motion.span>
              </div>

              {roomCode && (
                <div className="hidden sm:flex items-center gap-1.5 bg-brand-white dark:bg-brand-ink border-2 border-border-default dark:border-white/15 px-3 py-1 rounded-full text-xs font-mono shadow-sm">
                  <span className="text-text-tertiary">ROOM:</span>
                  <span className="text-brand-blue font-bold tracking-wider">{roomCode}</span>
                </div>
              )}

              <div className="flex items-center gap-1 sm:gap-1.5">
                {screen === 'game' && (
                  <HeaderIconButton
                    label="Match word history"
                    animate={animate}
                    variants={rightItem}
                    onClick={() => {
                      sounds.playClick();
                      setShowGameHistory(true);
                    }}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-brand-ink/80 dark:text-brand-cream border-2 border-border-default dark:border-white/10 hover:border-brand-orange bg-brand-white dark:bg-[#24232B] transition-colors shadow-sm"
                  >
                    <History className="w-4 h-4 text-brand-orange" />
                  </HeaderIconButton>
                )}
                {muteButton('hdr-mute')}
                {themeButton('hdr-theme')}
                {settingsButton('hdr-settings')}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
