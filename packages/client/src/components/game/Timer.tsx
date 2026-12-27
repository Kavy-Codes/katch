// ============================================================================
// Katch Client — Timer Component
// Authoritative circular SVG countdown with rolling number bump, comet head, and tick audio.
// Styled in Warm Cream, Electric Orange progress, and Deep Ink numerals.
// ============================================================================

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sounds } from '../../lib/sounds.js';

export interface TimerProps {
  turnStartTime: number; // Unix timestamp
  turnDuration: number;  // Seconds (e.g. 30)
  isYourTurn: boolean;
  size?: number;
  isPaused?: boolean;
}

export const Timer: React.FC<TimerProps> = ({
  turnStartTime,
  turnDuration,
  isYourTurn,
  size = 124,
  isPaused = false,
}) => {
  const [remainingSeconds, setRemainingSeconds] = useState(turnDuration);

  useEffect(() => {
    if (isPaused) {
      setRemainingSeconds(turnDuration);
      return;
    }

    const update = () => {
      const now = Date.now();
      const elapsedSec = (now - turnStartTime) / 1000;
      const left = Math.max(0, Math.ceil(turnDuration - elapsedSec));
      setRemainingSeconds(left);

      // Play audio ticks if it's the active player's turn
      if (isYourTurn && left > 0) {
        if (left <= 5) {
          sounds.playTimerCritical();
        } else if (left === 10) {
          sounds.playTimerWarning();
        }
      }
    };

    update();
    const interval = setInterval(update, 250);
    return () => clearInterval(interval);
  }, [turnStartTime, turnDuration, isYourTurn]);

  const strokeWidth = size < 90 ? 6 : 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const fraction = Math.max(0, Math.min(1, remainingSeconds / turnDuration));
  const strokeDashoffset = circumference - fraction * circumference;

  const isCritical = remainingSeconds <= 5;
  const isWarning = remainingSeconds > 5 && remainingSeconds <= 10;

  const color = isCritical
    ? '#EF4444' // Apple System Red pulse
    : isWarning
    ? '#FACC15' // Apple System Yellow
    : '#FC4C02'; // Apple System Orange default

  // Calculate tip angle for glowing comet head
  const angle = fraction * 360 - 90;
  const angleRad = (angle * Math.PI) / 180;
  const tipX = size / 2 + radius * Math.cos(angleRad);
  const tipY = size / 2 + radius * Math.sin(angleRad);

  return (
    <div className="relative flex flex-col items-center justify-center my-0.5 sm:my-1 select-none">
      <motion.div
        animate={isCritical ? { scale: [1, 1.07, 1] } : { scale: 1 }}
        transition={{ repeat: isCritical ? Infinity : 0, duration: 0.55 }}
        className="relative"
      >
        <svg width={size} height={size} className="-rotate-90">
          <defs>
            <filter id="timer-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor={color} floodOpacity="0.4" />
            </filter>
          </defs>

          {/* Background track (Warm Cream border) */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            className="text-[#EADDC9] dark:text-white/10"
            strokeWidth={strokeWidth}
            fill="transparent"
          />

          {/* Glowing progress arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            filter="url(#timer-glow)"
            fill="transparent"
            style={{ transition: 'stroke-dashoffset 0.25s linear, stroke 0.3s ease' }}
          />

          {/* Glowing Comet Head at arc tip */}
          {fraction > 0.02 && (
            <circle
              cx={tipX}
              cy={tipY}
              r={strokeWidth / 1.6}
              fill={color}
              stroke={color}
              strokeWidth={1}
              filter="url(#timer-glow)"
            />
          )}
        </svg>

        {/* Center countdown readout with spring bump on each second */}
        <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
          <AnimatePresence mode="popLayout">
            <motion.span
              key={remainingSeconds}
              initial={{ scale: 1.25, opacity: 0.8 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              className={`${size < 90 ? 'text-2xl' : 'text-4xl'} font-extrabold tracking-tight text-brand-ink dark:text-brand-cream`}
            >
              <span style={{ color }}>{remainingSeconds}</span>
              <span className={`${size < 90 ? 'text-[11px]' : 'text-base'} font-semibold text-text-tertiary ml-0.5`}>s</span>
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};
