// ============================================================================
// Katch Client — WordDisplay Component
// ============================================================================

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { LetterTile } from './LetterTile.js';

export interface WordDisplayProps {
  word: string;
  changedIndex?: number;
  selectedIndex?: number;
  onSelectIndex?: (index: number) => void;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const WordDisplay: React.FC<WordDisplayProps> = ({
  word,
  changedIndex = -1,
  selectedIndex = -1,
  onSelectIndex,
  size = 'lg',
  className = '',
}) => {
  const letters = word.toUpperCase().split('');
  const containerRef = useRef<HTMLDivElement>(null);
  const prevWordRef = useRef(word);

  // Staggered GSAP domino ripple on word change
  useEffect(() => {
    if (prevWordRef.current && prevWordRef.current !== word && containerRef.current) {
      const tileEls = containerRef.current.children;
      gsap.fromTo(
        tileEls,
        { scale: 0.9, y: -6 },
        {
          scale: 1,
          y: 0,
          duration: 0.35,
          stagger: 0.05,
          ease: 'back.out(2)',
        }
      );
    }
    prevWordRef.current = word;
  }, [word]);

  return (
    <div
      ref={containerRef}
      className={`flex items-center justify-center gap-2 sm:gap-3.5 ${className}`}
    >
      {letters.map((letter, i) => (
        <LetterTile
          key={i} /* Constant key preserves DOM node so change detection and VFX fire */
          letter={letter}
          isChanged={i === changedIndex}
          isSelected={i === selectedIndex}
          index={i}
          size={size}
          onClick={onSelectIndex ? () => onSelectIndex(i) : undefined}
        />
      ))}
    </div>
  );
};
