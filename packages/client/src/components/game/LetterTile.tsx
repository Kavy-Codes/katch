// ============================================================================
// Katch Client — LetterTile Component
// Pure White tactile stone block letter with 3D bevels, Electric Orange transformed
// state, Electric Blue reticle brackets, and juicy spring-overshoot physics.
// ============================================================================

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { vfx } from '../../lib/vfx.js';
import { sounds } from '../../lib/sounds.js';
import { useSettingsStore, type SingleVFXStyle } from '../../stores/settingsStore.js';

export interface LetterTileProps {
  letter: string;
  isChanged?: boolean;
  isActive?: boolean;
  isSelected?: boolean;
  hasError?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  index?: number;
  onClick?: () => void;
}

export const LetterTile: React.FC<LetterTileProps> = ({
  letter,
  isChanged = false,
  isActive = false,
  isSelected = false,
  hasError = false,
  size = 'lg',
  index = 0,
  onClick,
}) => {
  const tileRef = useRef<HTMLDivElement>(null);
  const prevLetterRef = useRef<string>(letter);
  const [displayLetter, setDisplayLetter] = useState(letter);
  const [isTransforming, setIsTransforming] = useState(false);
  const [activeStyle, setActiveStyle] = useState<SingleVFXStyle>('pop');
  const { resolveActiveVfxStyle, reducedMotion } = useSettingsStore();

  useEffect(() => {
    // If letter changed on this tile
    if (prevLetterRef.current && prevLetterRef.current !== letter) {
      if (!reducedMotion && isChanged) {
        const chosenStyle = resolveActiveVfxStyle();
        setActiveStyle(chosenStyle);
        setIsTransforming(true);

        // Keep old letter visible during initial anticipation / erase
        setDisplayLetter(prevLetterRef.current);

        if (tileRef.current) {
          const rect = tileRef.current.getBoundingClientRect();
          vfx.triggerEffect(chosenStyle, rect, prevLetterRef.current);

          // Audio dispatch
          switch (chosenStyle) {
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
        }

        // Swap to new letter at effect midpoint
        const swapTimer = setTimeout(() => {
          setDisplayLetter(letter);
        }, chosenStyle === 'eraser' ? 240 : 180);

        const endTimer = setTimeout(() => {
          setIsTransforming(false);
        }, 550);

        prevLetterRef.current = letter;
        return () => {
          clearTimeout(swapTimer);
          clearTimeout(endTimer);
        };
      } else {
        setDisplayLetter(letter);
      }
    } else {
      setDisplayLetter(letter);
    }
    prevLetterRef.current = letter;
  }, [letter, isChanged, reducedMotion, resolveActiveVfxStyle]);

  const sizeClasses = {
    sm: 'w-7 h-9 text-sm font-extrabold rounded-lg',
    md: 'w-11 h-11 sm:w-14 sm:h-14 text-xl sm:text-2xl font-black rounded-xl aspect-square',
    lg: 'w-14 h-[72px] sm:w-20 sm:h-24 text-2xl sm:text-3xl font-extrabold rounded-xl sm:rounded-2xl',
    xl: 'w-16 h-20 sm:w-20 sm:h-24 md:w-24 md:h-28 text-3xl sm:text-4xl md:text-5xl font-extrabold rounded-xl sm:rounded-2xl',
  }[size];

  const stateClasses = isChanged
    ? 'orange-tile-changed'
    : isSelected
    ? 'white-tile-surface ring-2 ring-accent-secondary border-accent-secondary text-brand-blue scale-105'
    : isActive
    ? 'white-tile-surface blue-tile-active text-brand-blue'
    : 'white-tile-surface text-brand-ink';

  // Dynamic spring animation curve based on active transformation style
  const getTransformAnimation = (): any => {
    if (!isTransforming) {
      return {
        scale: isChanged ? 1.05 : isSelected ? 1.05 : 1,
        opacity: 1,
        y: 0,
        x: 0,
        rotate: 0,
        transition: { type: 'spring' as const, stiffness: 450, damping: 24 },
      };
    }

    switch (activeStyle) {
      case 'pop':
        return {
          scale: [1, 0.85, 1.28, 0.96, 1.06, isChanged ? 1.05 : 1],
          y: [0, 4, -16, 2, -1, 0],
          rotate: [0, -3, 3, -1, 0],
          transition: {
            duration: 0.42,
            times: [0, 0.15, 0.45, 0.7, 0.88, 1],
            ease: 'easeInOut' as const,
          },
        };
      case 'drop':
        return {
          y: [-28, 3, -6, 0],
          scale: [1.18, 0.9, 1.06, isChanged ? 1.05 : 1],
          transition: {
            duration: 0.38,
            times: [0, 0.55, 0.8, 1],
            ease: 'easeOut' as const,
          },
        };
      case 'electric':
        return {
          scale: [1, 1.18, 0.95, 1.08, isChanged ? 1.05 : 1],
          x: [0, -4, 4, -3, 3, -1, 1, 0],
          transition: { duration: 0.32, ease: 'easeInOut' as const },
        };
      case 'eraser':
        return {
          x: [0, 6, -6, 4, -3, 1, 0],
          scale: [1, 0.94, 1.12, isChanged ? 1.05 : 1],
          transition: { duration: 0.42, ease: 'easeInOut' as const },
        };
      case 'burn':
        return {
          scale: [1, 1.2, 0.95, 1.08, isChanged ? 1.05 : 1],
          y: [0, -8, 2, 0],
          transition: { duration: 0.4, ease: 'easeOut' as const },
        };
      case 'glitch':
        return {
          x: [0, -10, 10, -6, 6, -2, 0],
          scale: [1, 1.12, 0.92, isChanged ? 1.05 : 1],
          transition: { duration: 0.28, ease: 'easeInOut' as const },
        };
      default:
        return {
          scale: [1, 0.88, 1.22, 0.96, isChanged ? 1.05 : 1],
          y: [0, -12, 2, 0],
          transition: { duration: 0.38, ease: 'easeOut' as const },
        };
    }
  };

  return (
    <motion.div
      ref={tileRef}
      initial={{ scale: 0.85, opacity: 0, y: -10 }}
      animate={
        hasError
          ? { x: [-10, 10, -7, 7, -3, 3, 0], transition: { duration: 0.35 } }
          : getTransformAnimation()
      }
      whileHover={onClick ? { scale: 1.04, y: -2 } : undefined}
      whileTap={onClick ? { scale: 0.96, y: 3 } : undefined}
      transition={{
        type: 'spring',
        stiffness: 450,
        damping: 24,
        delay: index * 0.03,
      }}
      onClick={onClick}
      className={`relative inline-flex flex-col items-center justify-center font-display uppercase tracking-wider perspective-500 overflow-hidden ${sizeClasses} ${stateClasses} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {/* Reticle Brackets when tile is selected */}
      {isSelected && (
        <>
          <span className="absolute -top-1.5 -left-1.5 w-3.5 h-3.5 border-t-2 border-l-2 border-brand-blue rounded-tl-sm animate-pulse" />
          <span className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 border-t-2 border-r-2 border-brand-blue rounded-tr-sm animate-pulse" />
          <span className="absolute -bottom-1.5 -left-1.5 w-3.5 h-3.5 border-b-2 border-l-2 border-brand-blue rounded-bl-sm animate-pulse" />
          <span className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 border-b-2 border-r-2 border-brand-blue rounded-br-sm animate-pulse" />
        </>
      )}

      {/* Letter Character with dynamic transform styles */}
      <AnimatePresence mode="popLayout">
        <motion.span
          key={`letter-${displayLetter}`}
          initial={{ opacity: 0.4, scale: 0.6, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 8 }}
          transition={{ type: 'spring', stiffness: 550, damping: 22 }}
          className={`select-none leading-none transition-all ${
            isTransforming && activeStyle === 'electric'
              ? 'text-brand-blue drop-shadow-[0_0_12px_rgba(64,92,255,0.9)]'
              : isTransforming && activeStyle === 'burn'
              ? 'text-brand-yellow drop-shadow-[0_0_10px_rgba(255,97,61,0.9)]'
              : isTransforming && activeStyle === 'eraser'
              ? 'opacity-80 blur-[0.3px]'
              : isTransforming && activeStyle === 'glitch'
              ? 'tracking-widest'
              : isChanged
              ? 'text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]'
              : 'text-brand-ink'
          }`}
        >
          {displayLetter || ' '}
        </motion.span>
      </AnimatePresence>

      {/* Tactile Bottom Recessed Line */}
      <div
        className={`w-3/5 h-[2.5px] rounded-full mt-1.5 transition-colors ${
          isChanged
            ? 'bg-white/40'
            : isSelected
            ? 'bg-brand-blue'
            : 'bg-brand-ink/10 dark:bg-white/10'
        }`}
      />
    </motion.div>
  );
};
