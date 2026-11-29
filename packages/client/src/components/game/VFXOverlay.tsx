// ============================================================================
// Katch Client — VFXOverlay Component
// Transparent hardware-accelerated canvas for Thanos Snap, burns, erasers, and shockwaves.
// ============================================================================

import React, { useEffect, useRef } from 'react';
import { vfx } from '../../lib/vfx.js';

export const VFXOverlay: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvasRef.current) {
      vfx.init(canvasRef.current);
    }

    // Attach screen shake listener to root container
    const cleanup = vfx.onShake((amount) => {
      const root = document.getElementById('root');
      if (!root) return;

      const x = (Math.random() - 0.5) * amount * 2;
      const y = (Math.random() - 0.5) * amount * 2;
      root.style.transform = `translate3d(${x}px, ${y}px, 0)`;

      setTimeout(() => {
        if (root) root.style.transform = '';
      }, 90);
    });

    return () => cleanup();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50 w-full h-full"
    />
  );
};
