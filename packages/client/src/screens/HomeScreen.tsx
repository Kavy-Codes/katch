// ============================================================================
// Katch Client — HomeScreen
// Vibrant indie game landing with Pure White tactile tiles, Electric Orange CTAs,
// and Warm Cream tabletop aesthetic.
// ============================================================================

import React from 'react';
import { Play, PlusCircle, LogIn } from 'lucide-react';
import { useGameStore } from '../stores/gameStore.js';
import { Button } from '../components/ui/Button.js';
import { KatchMark } from '../components/layout/KatchMark.js';

export const HomeScreen: React.FC = () => {
  const { setScreen } = useGameStore();

  return (
    <div className="w-full max-w-xl mx-auto min-h-full flex flex-col items-center justify-center gap-6 sm:gap-7 py-6 sm:py-12 px-3 sm:px-4 text-center">

      {/* Title Hero — this big mark becomes the small header logo when you navigate */}
      <KatchMark variant="big" className="max-w-full" />

      {/* Punchy Tagline */}
      <h1 className="font-display font-bold text-2xl sm:text-4xl tracking-tight text-brand-ink dark:text-[#F5F5F7]">
        Turn-Based Word Duel
      </h1>

      {/* Main Action CTAs */}
      <div className="w-full flex flex-col gap-3 max-w-xs">
        <Button
          size="lg"
          fullWidth
          variant="primary"
          onClick={() => setScreen('create')}
          className="text-base"
        >
          <PlusCircle className="w-5 h-5" />
          Create Room & Invite
        </Button>

        <Button
          size="lg"
          fullWidth
          variant="secondary"
          onClick={() => setScreen('join')}
          className="text-base"
        >
          <LogIn className="w-5 h-5" />
          Join With Code
        </Button>

        <Button
          size="md"
          fullWidth
          variant="ghost"
          onClick={() => setScreen('practice')}
        >
          <Play className="w-4 h-4 text-brand-orange" />
          Solo Practice Mode
        </Button>
      </div>

      {/* Subtle subtitle */}
      <p className="text-xs font-medium text-[#8E8E93]">
        Change one letter at a time · Solo or 1v1
      </p>
    </div>
  );
};
