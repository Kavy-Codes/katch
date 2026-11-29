// ============================================================================
// Katch Client — SettingsModal Component
// Full 9-effect transformation library selector + Auto-Rotate + Live interactive preview.
// ============================================================================

import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Volume2,
  VolumeX,
  Eye,
  User,
  Sparkles,
  Flame,
  Eraser,
  Zap,
  RotateCw,
  Shuffle,
  Droplet,
  Cpu,
  Compass,
  ArrowDownCircle,
  Sun,
  Moon,
  Contrast,
  Keyboard,
} from 'lucide-react';
import { useSettingsStore, type VFXStyleOption, type SingleVFXStyle } from '../../stores/settingsStore.js';
import { Button } from '../ui/Button.js';
import { Input } from '../ui/Input.js';
import { LetterTile } from '../game/LetterTile.js';
import { vfx } from '../../lib/vfx.js';
import { sounds, type TypingSoundProfile } from '../../lib/sounds.js';

export interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const {
    playerName,
    setPlayerName,
    isMuted,
    toggleMute,
    volume,
    setVolume,
    reducedMotion,
    setReducedMotion,
    vfxStyle,
    setVfxStyle,
    theme,
    setTheme,
    typingProfile,
    setTypingProfile,
  } = useSettingsStore();

  const previewTileRef = useRef<HTMLDivElement>(null);
  const [previewLetter, setPreviewLetter] = useState('E');

  const triggerLivePreview = (styleOption: VFXStyleOption) => {
    setVfxStyle(styleOption);

    // If rotate or random, pick a style to display in preview
    const actualStyle: SingleVFXStyle =
      styleOption === 'rotate' || styleOption === 'random'
        ? 'pop'
        : styleOption;

    if (previewTileRef.current) {
      const rect = previewTileRef.current.getBoundingClientRect();
      vfx.triggerEffect(actualStyle, rect, previewLetter);

      switch (actualStyle) {
        case 'pop':
          sounds.playPop();
          break;
        case 'eraser':
          sounds.playEraser();
          break;
        case 'electric':
          sounds.playElectric();
          break;
        case 'burn':
          sounds.playLetterBurn();
          break;
        case 'snap':
          sounds.playThanosSnap();
          break;
        case 'ink':
          sounds.playInkSplash();
          break;
        case 'glitch':
          sounds.playGlitch();
          break;
        case 'portal':
          sounds.playPortal();
          break;
        case 'drop':
          sounds.playDrop();
          break;
        default:
          sounds.playPop();
      }
      setPreviewLetter((prev) => (prev === 'E' ? 'K' : 'E'));
    }
  };

  const EFFECTS_LIST: { id: VFXStyleOption; label: string; icon: React.ReactNode; color: string }[] = [
    { id: 'rotate', label: 'Auto-Rotate', icon: <RotateCw className="w-3.5 h-3.5" />, color: '#FF613D' },
    { id: 'pop', label: 'Pop & Reform', icon: <Sparkles className="w-3.5 h-3.5" />, color: '#FF613D' },
    { id: 'eraser', label: 'Real Eraser', icon: <Eraser className="w-3.5 h-3.5" />, color: '#405CFF' },
    { id: 'electric', label: 'Electric Arc', icon: <Zap className="w-3.5 h-3.5" />, color: '#405CFF' },
    { id: 'burn', label: 'Letter Burn', icon: <Flame className="w-3.5 h-3.5" />, color: '#FF613D' },
    { id: 'snap', label: 'Thanos Snap', icon: <Sparkles className="w-3.5 h-3.5" />, color: '#FFD84D' },
    { id: 'ink', label: 'Ink Splash', icon: <Droplet className="w-3.5 h-3.5" />, color: '#B8E66B' },
    { id: 'glitch', label: 'Pixel Glitch', icon: <Cpu className="w-3.5 h-3.5" />, color: '#405CFF' },
    { id: 'portal', label: 'Portal Swap', icon: <Compass className="w-3.5 h-3.5" />, color: '#FFD84D' },
    { id: 'drop', label: 'Letter Drop', icon: <ArrowDownCircle className="w-3.5 h-3.5" />, color: '#24232B' },
    { id: 'random', label: 'Random', icon: <Shuffle className="w-3.5 h-3.5" />, color: '#B8E66B' },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-ink/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-lg bg-white dark:bg-[#24232B] border-2 border-border-default dark:border-white/15 rounded-3xl p-6 shadow-2xl flex flex-col gap-5 text-brand-ink dark:text-brand-cream max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b-2 border-border-default dark:border-white/10 pb-3.5">
              <h2 className="font-display font-extrabold text-2xl text-brand-ink dark:text-brand-cream">
                Game Settings
              </h2>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-text-secondary hover:text-brand-ink dark:hover:text-brand-cream hover:bg-brand-cream/60 dark:hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Appearance / Theme Toggle */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-brand-ink dark:text-brand-cream">
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-brand-blue" />
                ) : (
                  <Sun className="w-4 h-4 text-brand-yellow" />
                )}
                <span>Theme Appearance</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setTheme('light');
                  }}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    theme === 'light'
                      ? 'bg-brand-orange text-white border-brand-orange shadow-[0_3px_0_#BF3716]'
                      : 'bg-white dark:bg-[#1E1D26] border-border-default dark:border-white/10 text-brand-ink dark:text-brand-cream/70 hover:border-brand-ink/30'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  <span>Warm Cream (Light)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setTheme('dark');
                  }}
                  className={`py-2.5 px-3 rounded-xl border-2 text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    theme === 'dark'
                      ? 'bg-brand-orange text-white border-brand-orange shadow-[0_3px_0_#BF3716]'
                      : 'bg-white dark:bg-[#1E1D26] border-border-default dark:border-white/10 text-brand-ink dark:text-brand-cream/70 hover:border-brand-ink/30'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  <span>Deep Ink (Dark)</span>
                </button>
              </div>
            </div>

            {/* Player Name */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 text-sm font-bold text-brand-ink dark:text-brand-cream">
                <User className="w-4 h-4 text-brand-orange" />
                <span>Player Name</span>
              </div>
              <Input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                maxLength={16}
                placeholder="Enter your name"
              />
            </div>

            {/* Transformation VFX Library */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-brand-ink dark:text-brand-cream">
                  <Sparkles className="w-4 h-4 text-brand-orange" />
                  <span>Word Transformation Library</span>
                </div>
                <span className="text-[11px] text-text-secondary dark:text-brand-cream/60">Click to preview</span>
              </div>

              {/* Effects Grid */}
              <div className="grid grid-cols-3 gap-2">
                {EFFECTS_LIST.map((eff) => {
                  const isSelected = vfxStyle === eff.id;
                  return (
                    <button
                      key={eff.id}
                      type="button"
                      onClick={() => triggerLivePreview(eff.id)}
                      className={`py-2 px-2 rounded-xl border-2 text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        isSelected
                          ? 'bg-brand-cream/80 dark:bg-brand-orange/20 border-brand-orange text-brand-orange shadow-[0_3px_0_#BF3716]'
                          : 'bg-white dark:bg-[#1E1D26] border-border-default dark:border-white/10 text-text-secondary dark:text-brand-cream/70 hover:border-brand-ink/30 hover:bg-brand-cream/30 dark:hover:bg-white/5'
                      }`}
                    >
                      <span style={{ color: eff.color }}>{eff.icon}</span>
                      <span className="truncate w-full text-center">{eff.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Interactive Live VFX Test Tile */}
              <div
                onClick={() => triggerLivePreview(vfxStyle)}
                className="flex items-center justify-between bg-brand-cream/60 dark:bg-[#1E1D26] border-2 border-border-default dark:border-white/10 hover:border-brand-orange rounded-2xl p-3.5 cursor-pointer group transition-colors mt-1"
                title="Click to trigger animation"
              >
                <div className="flex flex-col">
                  <span className="text-xs font-extrabold text-brand-ink dark:text-brand-cream group-hover:text-brand-orange transition-colors">
                    Click to Test Animation
                  </span>
                  <span className="text-[11px] text-text-secondary dark:text-brand-cream/60">
                    Active: <strong className="text-brand-orange capitalize">{vfxStyle}</strong> (runs with sound)
                  </span>
                </div>
                <div ref={previewTileRef}>
                  <LetterTile letter={previewLetter} isChanged={true} size="md" />
                </div>
              </div>
            </div>

            {/* Theme Selector (Light, Dark, OLED Black) */}
            <div className="flex flex-col gap-2 border-t-2 border-border-default dark:border-white/10 pt-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-brand-ink dark:text-brand-cream">
                  <Contrast className="w-4 h-4 text-brand-orange" />
                  <span>Color Theme</span>
                </div>
                <span className="text-[11px] text-text-secondary dark:text-brand-cream/60 capitalize font-mono font-bold">
                  {theme === 'oled' ? 'OLED Pitch Black' : `${theme} mode`}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'light' as const, label: 'Light', desc: 'Warm Cream', icon: Sun, color: 'text-brand-orange' },
                  { id: 'dark' as const, label: 'Dark', desc: 'Charcoal', icon: Moon, color: 'text-brand-blue' },
                  { id: 'oled' as const, label: 'OLED', desc: '#000000 Black', icon: Contrast, color: 'text-brand-orange' },
                ].map((t) => {
                  const isSelected = theme === t.id;
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setTheme(t.id);
                      }}
                      className={`py-2 px-2.5 rounded-xl border-2 text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                        isSelected
                          ? 'bg-brand-orange text-white border-brand-orange shadow-[0_3px_0_#BF3716]'
                          : 'bg-white dark:bg-[#1E1D26] border-border-default dark:border-white/10 text-brand-ink dark:text-brand-cream/80 hover:border-brand-ink/30 hover:bg-brand-cream/30 dark:hover:bg-white/5'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-white' : t.color}`} />
                      <span>{t.label}</span>
                      <span className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-text-secondary dark:text-brand-cream/50'}`}>
                        {t.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Audio Controls */}
            <div className="flex flex-col gap-3 border-t-2 border-border-default dark:border-white/10 pt-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-brand-ink dark:text-brand-cream">
                  {isMuted ? (
                    <VolumeX className="w-4 h-4 text-text-disabled" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-brand-orange" />
                  )}
                  <span>Sound Effects</span>
                </div>
                <button
                  onClick={toggleMute}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    isMuted ? 'bg-border-default dark:bg-white/20' : 'bg-brand-orange'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                      isMuted ? '' : 'translate-x-6'
                    }`}
                  />
                </button>
              </div>

              {!isMuted && (
                <div className="flex items-center gap-3 pl-6">
                  <span className="text-xs text-text-secondary dark:text-brand-cream/60 font-semibold">Vol</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => setVolume(parseFloat(e.target.value))}
                    className="w-full accent-brand-orange cursor-pointer"
                  />
                  <span className="text-xs font-mono font-bold text-brand-ink dark:text-brand-cream w-8">
                    {Math.round(volume * 100)}%
                  </span>
                </div>
              )}
            </div>

            {/* Keyboard Typing Sound Profiles */}
            <div className="flex flex-col gap-2 border-t-2 border-border-default dark:border-white/10 pt-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-bold text-brand-ink dark:text-brand-cream">
                  <Keyboard className="w-4 h-4 text-brand-blue" />
                  <span>Keyboard Typing Sound</span>
                </div>
                <span className="text-[11px] text-text-secondary dark:text-brand-cream/60">Click to test</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'thocky' as TypingSoundProfile, label: 'Thocky', desc: 'Lubed Switch' },
                  { id: 'bubbly' as TypingSoundProfile, label: 'Bubbly', desc: 'Water Pop' },
                  { id: 'typewriter' as TypingSoundProfile, label: 'Typewriter', desc: 'Vintage Metal' },
                  { id: 'clicky' as TypingSoundProfile, label: 'Clicky', desc: 'Cherry Blue' },
                ].map((p) => {
                  const isSelected = typingProfile === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setTypingProfile(p.id);
                        sounds.playTypingSound(p.id);
                      }}
                      className={`py-2 px-2 rounded-xl border-2 text-xs font-bold flex flex-col items-center gap-0.5 transition-all ${
                        isSelected
                          ? 'bg-brand-orange text-white border-brand-orange shadow-[0_3px_0_#BF3716]'
                          : 'bg-white dark:bg-[#1E1D26] border-border-default dark:border-white/10 text-brand-ink dark:text-brand-cream/70 hover:border-brand-ink/30 hover:bg-brand-cream/30 dark:hover:bg-white/5'
                      }`}
                    >
                      <span>{p.label}</span>
                      <span className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-text-secondary dark:text-brand-cream/50'}`}>
                        {p.desc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reduced Motion */}
            <div className="flex items-center justify-between border-t-2 border-border-default dark:border-white/10 pt-3">
              <div className="flex items-center gap-2 text-sm font-bold text-brand-ink dark:text-brand-cream">
                <Eye className="w-4 h-4 text-brand-blue" />
                <span>Reduced Motion</span>
              </div>
              <button
                onClick={() => setReducedMotion(!reducedMotion)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  reducedMotion ? 'bg-brand-orange' : 'bg-border-default dark:bg-white/20'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                    reducedMotion ? 'translate-x-6' : ''
                  }`}
                />
              </button>
            </div>

            {/* Done CTA */}
            <Button variant="primary" fullWidth onClick={onClose} className="mt-1">
              Done
            </Button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
