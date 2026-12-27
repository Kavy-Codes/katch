// ============================================================================
// Katch Client — ProfileModal Component
// Local player name, avatar and personal records. No account or sign-in.
// ============================================================================

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Flame, Check, Sparkles } from 'lucide-react';
import { useProfileStore, DEFAULT_AVATARS } from '../../stores/profileStore.js';
import { sounds } from '../../lib/sounds.js';

export const ProfileModal: React.FC = () => {
  const { profile, isProfileOpen, closeProfile, updateName, setAvatar } = useProfileStore();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);

  if (!isProfileOpen) return null;

  const handleSaveName = () => {
    if (nameInput.trim()) {
      updateName(nameInput);
      sounds.playClick();
    }
    setIsEditingName(false);
  };

  const winRate = profile.gamesPlayed > 0
    ? Math.round((profile.gamesWon / profile.gamesPlayed) * 100)
    : 0;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-ink/60 dark:bg-black/75 backdrop-blur-sm animate-fade-in">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 16 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="w-full max-w-md bg-brand-white dark:bg-[#1E1D26] border-2 border-border-default dark:border-white/15 rounded-3xl p-6 shadow-popup flex flex-col gap-5 text-brand-ink dark:text-brand-cream relative"
        >
          <div className="flex items-center justify-between pb-3 border-b-2 border-border-default dark:border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-brand-blue/15 text-brand-blue flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="font-display font-extrabold text-xl tracking-tight">
                Your profile
              </h2>
            </div>
            <button
              aria-label="Close profile"
              onClick={() => {
                sounds.playClick();
                closeProfile();
              }}
              className="p-1.5 rounded-xl hover:bg-brand-ink/5 dark:hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 text-text-secondary dark:text-brand-cream/60" />
            </button>
          </div>

          <div className="flex flex-col items-center gap-3 py-1">
            <img
              src={profile.avatarUrl}
              alt=""
              className="w-20 h-20 rounded-2xl border-3 border-brand-orange shadow-md object-cover bg-brand-cream"
            />

            <div className="flex items-center gap-2">
              {isEditingName ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    aria-label="Player name"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveName();
                    }}
                    maxLength={15}
                    autoFocus
                    className="px-3 py-1 bg-brand-cream/60 dark:bg-black/30 border-2 border-brand-orange rounded-xl text-center font-display font-bold text-lg text-brand-ink dark:text-brand-cream focus:outline-none"
                  />
                  <button
                    onClick={handleSaveName}
                    className="p-1.5 bg-brand-orange text-white rounded-xl hover:bg-brand-orange/90"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setNameInput(profile.name);
                    setIsEditingName(true);
                  }}
                  className="font-display font-black text-2xl tracking-tight text-brand-ink dark:text-brand-cream hover:text-brand-orange transition-colors flex items-center gap-1.5"
                >
                  {profile.name}
                  <span className="text-xs font-sans text-brand-orange underline">edit</span>
                </button>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-brand-orange/15 text-brand-orange border border-brand-orange/30">
              <Trophy className="w-3.5 h-3.5" />
              <span>{profile.rankTier}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-text-tertiary uppercase tracking-wider text-center">
              Choose avatar
            </span>
            <div className="flex items-center justify-center gap-2">
              {DEFAULT_AVATARS.map((av, idx) => (
                <button
                  key={idx}
                  aria-label={`Use avatar ${idx + 1}`}
                  onClick={() => {
                    sounds.playClick();
                    setAvatar(av);
                  }}
                  className={`w-9 h-9 rounded-xl border-2 transition-all p-0.5 overflow-hidden ${
                    profile.avatarUrl === av
                      ? 'border-brand-orange scale-110 shadow-sm'
                      : 'border-border-default dark:border-white/10 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={av} alt="" className="w-full h-full rounded-lg" />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 bg-brand-cream/60 dark:bg-[#25232F] p-3.5 rounded-2xl border border-border-default dark:border-white/10 text-center">
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-[11px] font-semibold text-text-tertiary">Matches</span>
              <span className="font-display font-extrabold text-lg text-brand-ink dark:text-brand-cream">
                {profile.gamesPlayed}
              </span>
            </div>
            <div className="flex flex-col items-center gap-0.5 border-x border-border-default dark:border-white/10">
              <span className="text-[11px] font-semibold text-text-tertiary">Win rate</span>
              <span className="font-display font-extrabold text-lg text-brand-lime">
                {winRate}%
              </span>
            </div>
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-[11px] font-semibold text-text-tertiary">Best chain</span>
              <span className="font-display font-extrabold text-lg text-brand-orange flex items-center gap-0.5">
                <Flame className="w-4 h-4 fill-brand-orange/20" />
                {profile.bestChain}
              </span>
            </div>
          </div>

          <p className="text-center text-[11px] text-text-tertiary">
            Stored in this browser only. No account, no sign-in.
          </p>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
