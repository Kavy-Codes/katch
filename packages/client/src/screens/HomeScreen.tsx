// ============================================================================
// Katch Client — HomeScreen
// Vibrant indie game landing with Pure White tactile tiles, Electric Orange CTAs,
// and Warm Cream tabletop aesthetic.
// ============================================================================

import React from 'react';
import { Play, PlusCircle, LogIn } from 'lucide-react';
import { useGameStore } from '../stores/gameStore.js';
import { Button } from '../components/ui/Button.js';
import { LetterTile } from '../components/game/LetterTile.js';

export const HomeScreen: React.FC = () => {
  const { setScreen } = useGameStore();

  const titleLetters = ['K', 'A', 'T', 'C', 'H'];

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center gap-7 py-8 sm:py-12 px-4 text-center">

      {/* Title Hero using Big Pure White & Electric Orange Tiles */}
      <div className="flex items-center justify-center gap-2.5 sm:gap-3.5">
        {titleLetters.map((char, i) => (
          <LetterTile
            key={i}
            letter={char}
            size="xl"
            index={i}
            isChanged={i === 2} // Electric Orange highlight on 'T'
          />
        ))}
      </div>

      {/* Punchy Tagline */}
      <div className="flex flex-col gap-2 max-w-md">
        <h1 className="font-display font-black text-2xl sm:text-4xl tracking-tight text-brand-ink dark:text-brand-cream">
          Turn-Based Word Duel
        </h1>
        <p className="text-sm sm:text-base text-text-secondary dark:text-brand-cream/70 leading-relaxed">
          Change <strong className="text-brand-orange">one letter</strong> to form a dictionary word before your 30s timer runs out. Outsmart and outlast your friends.
        </p>
      </div>

      {/* Main Action CTAs */}
      <div className="w-full flex flex-col gap-3 max-w-xs">
        <Button
          size="lg"
          fullWidth
          variant="primary"
          onClick={() => setScreen('create')}
          className="text-base"
        >
          <PlusCircle className="w-5 h-5 mr-1" />
          Create Room & Invite
        </Button>

        <Button
          size="lg"
          fullWidth
          variant="secondary"
          onClick={() => setScreen('join')}
          className="text-base"
        >
          <LogIn className="w-5 h-5 mr-1" />
          Join With Code
        </Button>

        <Button
          size="md"
          fullWidth
          variant="ghost"
          onClick={() => setScreen('practice')}
        >
          <Play className="w-4 h-4 mr-1 text-brand-orange" />
          Solo Practice Mode
        </Button>
      </div>

      {/* Lightweight Quick-Start Helper Note */}
      <div className="flex items-center justify-center gap-2 text-xs font-medium text-text-tertiary">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-lime" />
        <span>New to Katch? Full interactive guide pops up in Practice mode</span>
      </div>
    </div>
  );
};
