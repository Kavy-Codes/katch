// ============================================================================
// Katch Client — ProfileModal Component
// Player identity, Google Sign-In authentication, career stats, and avatar picker.
// ============================================================================

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Flame, Swords, Check, LogOut, Sparkles, ShieldCheck } from 'lucide-react';
import { useAuthStore, DEFAULT_AVATARS } from '../../stores/authStore.js';
import { sounds } from '../../lib/sounds.js';

export const ProfileModal: React.FC = () => {
  const {
    profile,
    isProfileOpen,
    closeProfile,
    updateName,
    setAvatar,
    signInWithGoogle,
    signOutGoogle,
  } = useAuthStore();

  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [isSigningIn, setIsSigningIn] = useState(false);

  if (!isProfileOpen) return null;

  const handleSaveName = () => {
    if (nameInput.trim()) {
      updateName(nameInput);
      sounds.playClick();
    }
    setIsEditingName(false);
  };

  const handleGoogleAuth = async () => {
    sounds.playClick();
    setIsSigningIn(true);
    try {
      await signInWithGoogle();
      sounds.playValidWord();
    } finally {
      setIsSigningIn(false);
    }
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
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b-2 border-border-default dark:border-white/10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-brand-blue/15 text-brand-blue flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="font-display font-extrabold text-xl tracking-tight">
                Player Profile
              </h2>
            </div>
            <button
              onClick={() => {
                sounds.playClick();
                closeProfile();
              }}
              className="p-1.5 rounded-xl hover:bg-brand-ink/5 dark:hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 text-text-secondary dark:text-brand-cream/60" />
            </button>
          </div>

          {/* User Card: Avatar & Name */}
          <div className="flex flex-col items-center gap-3 py-1">
            <div className="relative group">
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-20 h-20 rounded-2xl border-3 border-brand-orange shadow-md object-cover bg-brand-cream"
              />
              {profile.isGoogleConnected && (
                <div className="absolute -bottom-1 -right-1 bg-brand-lime text-brand-ink p-1 rounded-full shadow-sm" title="Verified Google Account">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
              )}
            </div>

            {/* Editable Name */}
            <div className="flex items-center gap-2">
              {isEditingName ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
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

            {/* Rank Tier Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-brand-orange/15 text-brand-orange border border-brand-orange/30">
              <Trophy className="w-3.5 h-3.5" />
              <span>{profile.rankTier}</span>
            </div>
          </div>

          {/* Avatar Switcher */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-text-tertiary uppercase tracking-wider text-center">
              Choose Avatar
            </span>
            <div className="flex items-center justify-center gap-2">
              {DEFAULT_AVATARS.map((av, idx) => (
                <button
                  key={idx}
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
                  <img src={av} alt="Avatar" className="w-full h-full rounded-lg" />
                </button>
              ))}
            </div>
          </div>

          {/* Career Stats Grid */}
          <div className="grid grid-cols-3 gap-2.5 bg-brand-cream/60 dark:bg-[#25232F] p-3.5 rounded-2xl border border-border-default dark:border-white/10 text-center">
            <div className="flex flex-col items-center gap-0.5">
              <span className="text-[11px] font-semibold text-text-tertiary">Matches</span>
              <span className="font-display font-extrabold text-lg text-brand-ink dark:text-brand-cream">
                {profile.gamesPlayed}
              </span>
            </div>

            <div className="flex flex-col items-center gap-0.5 border-x border-border-default dark:border-white/10">
              <span className="text-[11px] font-semibold text-text-tertiary">Win Rate</span>
              <span className="font-display font-extrabold text-lg text-brand-lime">
                {winRate}%
              </span>
            </div>

            <div className="flex flex-col items-center gap-0.5">
              <span className="text-[11px] font-semibold text-text-tertiary">Best Streak</span>
              <span className="font-display font-extrabold text-lg text-brand-orange flex items-center gap-0.5">
                <Flame className="w-4 h-4 fill-brand-orange/20" />
                {profile.bestChain}
              </span>
            </div>
          </div>

          {/* Google Auth Integration Section */}
          <div className="pt-1">
            {profile.isGoogleConnected ? (
              <div className="flex items-center justify-between p-3 rounded-2xl bg-brand-lime/10 border border-brand-lime/30 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-white flex items-center justify-center shadow-sm">
                    {/* Google G Logo SVG */}
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-bold text-brand-ink dark:text-brand-cream">
                      Google Connected
                    </span>
                    <span className="text-text-tertiary text-[11px] truncate max-w-[170px]">
                      {profile.email || 'Cloud sync active'}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    sounds.playClick();
                    signOutGoogle();
                  }}
                  className="p-1.5 rounded-lg text-text-tertiary hover:text-brand-orange hover:bg-brand-orange/10 transition-colors"
                  title="Disconnect Google"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={isSigningIn}
                onClick={handleGoogleAuth}
                className="w-full py-3 px-4 rounded-2xl bg-white dark:bg-[#2A2835] hover:bg-brand-cream/50 dark:hover:bg-[#343242] border-2 border-border-default dark:border-white/15 shadow-[0_3px_0_#E5D5C0] dark:shadow-[0_3px_0_#14131A] active:translate-y-0.5 active:shadow-none transition-all flex items-center justify-center gap-3 text-sm font-bold text-brand-ink dark:text-brand-cream"
              >
                <div className="w-5 h-5 flex items-center justify-center">
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>
                <span>{isSigningIn ? 'Connecting to Google...' : 'Sign In with Google'}</span>
              </button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
