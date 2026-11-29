// ============================================================================
// Katch VFX & Dopamine Game Feel Engine
// High-performance 60fps Canvas particle and animation system:
// 1. Pop & Reform (Signature Katch move: playful confetti pop & bounce)
// 2. Real 3D Wooden Felt Chalkboard Eraser Wipe (physical eraser tool & chalk dust)
// 3. Electric Transfer (Electric blue arcs & horizontal transfer ripple)
// 4. Letter Burn (Procedural flame tongues, scorch mark, thermal embers)
// 5. Thanos Snap (Dissolve wavefront & turbulent ash shards)
// 6. Ink Splash (Liquid paint splatter & clearing wash)
// 7. Pixel Glitch (Digital retro matrix scanline displacement)
// 8. Portal Swap (Citrus Yellow & Electric Blue vortex ring)
// 9. Letter Drop (Physical block drop & impact dust)
// + Special moves: Full-screen Shockwave & Comic BAM! Impact
// ============================================================================

import type { SingleVFXStyle } from '../stores/settingsStore.js';

export type VFXEffectType = SingleVFXStyle;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  maxLife: number;
  life: number;
  color: string;
  rotation: number;
  vRot: number;
  type: 'confetti' | 'ash' | 'ember' | 'chalk' | 'spark' | 'ink' | 'pixel';
  shape?: 'rect' | 'circle' | 'triangle' | 'blob';
}

interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

interface FloatingPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  scale: number;
  alpha: number;
  life: number;
  maxLife: number;
}

interface ActiveEraser {
  rect: DOMRect;
  life: number;
  maxLife: number;
}

interface ActiveBurn {
  rect: DOMRect;
  life: number;
  maxLife: number;
  flameSeeds: { xRatio: number; height: number; speed: number; phase: number }[];
}

interface ActiveSnap {
  rect: DOMRect;
  life: number;
  maxLife: number;
}

interface ActiveElectric {
  rect: DOMRect;
  life: number;
  maxLife: number;
  arcs: { x1: number; y1: number; x2: number; y2: number }[];
}

interface ActivePortal {
  rect: DOMRect;
  life: number;
  maxLife: number;
}

interface ActiveInk {
  rect: DOMRect;
  life: number;
  maxLife: number;
  splats: { x: number; y: number; r: number; color: string }[];
}

interface ActiveGlitch {
  rect: DOMRect;
  life: number;
  maxLife: number;
}

class VFXEngine {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private particles: Particle[] = [];
  private shockwaves: Shockwave[] = [];
  private popups: FloatingPopup[] = [];
  private erasers: ActiveEraser[] = [];
  private burns: ActiveBurn[] = [];
  private snaps: ActiveSnap[] = [];
  private electrics: ActiveElectric[] = [];
  private portals: ActivePortal[] = [];
  private inks: ActiveInk[] = [];
  private glitches: ActiveGlitch[] = [];
  private isRunning = false;
  private shakeCallbacks: ((amount: number) => void)[] = [];

  public init(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
    if (!this.isRunning) {
      this.isRunning = true;
      requestAnimationFrame(this.loop.bind(this));
    }
  }

  public resize(): void {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  public onShake(cb: (amount: number) => void): () => void {
    this.shakeCallbacks.push(cb);
    return () => {
      this.shakeCallbacks = this.shakeCallbacks.filter(c => c !== cb);
    };
  }

  public triggerScreenShake(intensity = 6): void {
    this.shakeCallbacks.forEach(cb => cb(intensity));
  }

  // ==========================================================================
  // DISPATCHER: PLAY ANY EFFECT BY NAME
  // ==========================================================================
  public triggerEffect(style: SingleVFXStyle, rect: DOMRect, letter = ''): void {
    switch (style) {
      case 'pop':
        this.spawnPopAndReform(rect);
        break;
      case 'eraser':
        this.spawnEraserWipe(rect);
        break;
      case 'electric':
        this.spawnElectricTransfer(rect);
        break;
      case 'burn':
        this.spawnLetterBurn(rect);
        break;
      case 'snap':
        this.spawnThanosSnap(rect, letter);
        break;
      case 'ink':
        this.spawnInkSplash(rect);
        break;
      case 'glitch':
        this.spawnPixelGlitch(rect);
        break;
      case 'portal':
        this.spawnPortalSwap(rect);
        break;
      case 'drop':
        this.spawnLetterDrop(rect);
        break;
      default:
        this.spawnPopAndReform(rect);
    }
  }

  // ==========================================================================
  // 1. POP AND REFORM (Signature Katch Move)
  // ==========================================================================
  public spawnPopAndReform(rect: DOMRect): void {
    const count = 48;
    const colors = ['#FF613D', '#405CFF', '#FFD84D', '#B8E66B', '#24232B'];
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 7 + 3;
      this.particles.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        size: Math.random() * 6 + 3,
        alpha: 1,
        life: 0,
        maxLife: Math.floor(Math.random() * 35 + 25),
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.4,
        type: 'confetti',
        shape: Math.random() > 0.5 ? 'circle' : 'rect',
      });
    }

    this.spawnShockwave(centerX, centerY, '#FF613D', 80);
    this.triggerScreenShake(4);
  }

  // ==========================================================================
  // 2. REAL 3D WOODEN FELT CHALKBOARD ERASER WIPE
  // ==========================================================================
  public spawnEraserWipe(rect: DOMRect): void {
    this.erasers.push({
      rect,
      life: 0,
      maxLife: 32, // ~530ms
    });

    this.spawnShockwave(rect.left + rect.width / 2, rect.top + rect.height / 2, '#EADDC9', 75);
    this.triggerScreenShake(4);
  }

  public spawnEraserDust(rect: DOMRect): void {
    this.spawnEraserWipe(rect);
  }

  // ==========================================================================
  // 3. ELECTRIC TRANSFER
  // ==========================================================================
  public spawnElectricTransfer(rect: DOMRect): void {
    const arcs: { x1: number; y1: number; x2: number; y2: number }[] = [];
    const count = 6;
    for (let i = 0; i < count; i++) {
      arcs.push({
        x1: rect.left + Math.random() * rect.width,
        y1: rect.top - 20,
        x2: rect.left + Math.random() * rect.width,
        y2: rect.bottom,
      });
    }

    this.electrics.push({
      rect,
      life: 0,
      maxLife: 28,
      arcs,
    });

    // High-voltage blue sparks
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      this.particles.push({
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 4 + 1.5,
        alpha: 1,
        life: 0,
        maxLife: 26,
        color: Math.random() > 0.3 ? '#405CFF' : '#FFFFFF',
        rotation: 0,
        vRot: 0,
        type: 'spark',
        shape: 'circle',
      });
    }

    this.spawnShockwave(rect.left + rect.width / 2, rect.top + rect.height / 2, '#405CFF', 95);
    this.triggerScreenShake(7);
  }

  // ==========================================================================
  // 4. LETTER BURN
  // ==========================================================================
  public spawnLetterBurn(rect: DOMRect): void {
    const flameSeeds = [
      { xRatio: 0.15, height: 44, speed: 0.28, phase: 0 },
      { xRatio: 0.35, height: 58, speed: 0.34, phase: 1.2 },
      { xRatio: 0.50, height: 64, speed: 0.31, phase: 2.5 },
      { xRatio: 0.68, height: 54, speed: 0.36, phase: 3.8 },
      { xRatio: 0.85, height: 42, speed: 0.29, phase: 4.9 },
    ];

    this.burns.push({
      rect,
      life: 0,
      maxLife: 36,
      flameSeeds,
    });

    // Rising embers
    const colors = ['#FFF5B8', '#FFD84D', '#FF613D', '#E04B27', '#24232B'];
    for (let i = 0; i < 70; i++) {
      this.particles.push({
        x: rect.left + Math.random() * rect.width,
        y: rect.bottom - Math.random() * 20,
        vx: (Math.random() - 0.5) * 5,
        vy: -(Math.random() * 8 + 3),
        size: Math.random() * 5 + 2,
        alpha: 1,
        life: 0,
        maxLife: Math.floor(Math.random() * 40 + 25),
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.3,
        type: 'ember',
        shape: 'circle',
      });
    }

    this.spawnShockwave(rect.left + rect.width / 2, rect.top + rect.height / 2, '#FF613D', 100);
    this.triggerScreenShake(8);
  }

  // ==========================================================================
  // 5. THANOS SNAP
  // ==========================================================================
  public spawnThanosSnap(rect: DOMRect, _letter = ''): void {
    this.snaps.push({
      rect,
      life: 0,
      maxLife: 38,
    });

    const colors = ['#FFD84D', '#E5BA64', '#FF613D', '#5A4D41', '#24232B'];
    for (let i = 0; i < 90; i++) {
      this.particles.push({
        x: rect.left + Math.random() * rect.width,
        y: rect.top + Math.random() * rect.height,
        vx: Math.random() * 6 + 2,
        vy: -(Math.random() * 5 + 1.5),
        size: Math.random() * 5 + 2,
        alpha: 1,
        life: 0,
        maxLife: Math.floor(Math.random() * 45 + 30),
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.4,
        type: 'ash',
        shape: 'triangle',
      });
    }

    this.spawnShockwave(rect.left + rect.width / 2, rect.top + rect.height / 2, '#FFD84D', 110);
    this.triggerScreenShake(7);
  }

  // ==========================================================================
  // 6. INK SPLASH
  // ==========================================================================
  public spawnInkSplash(rect: DOMRect): void {
    const splats: { x: number; y: number; r: number; color: string }[] = [];
    const colors = ['#FF613D', '#405CFF', '#B8E66B'];
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 7; i++) {
      splats.push({
        x: centerX + (Math.random() - 0.5) * 36,
        y: centerY + (Math.random() - 0.5) * 36,
        r: Math.random() * 18 + 12,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    this.inks.push({
      rect,
      life: 0,
      maxLife: 26,
      splats,
    });

    for (let i = 0; i < 35; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      this.particles.push({
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 5 + 2,
        alpha: 1,
        life: 0,
        maxLife: 24,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: 0,
        vRot: 0,
        type: 'ink',
        shape: 'blob',
      });
    }

    this.triggerScreenShake(4);
  }

  // ==========================================================================
  // 7. PIXEL GLITCH
  // ==========================================================================
  public spawnPixelGlitch(rect: DOMRect): void {
    this.glitches.push({
      rect,
      life: 0,
      maxLife: 24,
    });

    const colors = ['#405CFF', '#FF613D', '#B8E66B', '#24232B'];
    for (let i = 0; i < 35; i++) {
      this.particles.push({
        x: rect.left + Math.random() * rect.width,
        y: rect.top + Math.random() * rect.height,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 4,
        size: Math.random() * 6 + 3,
        alpha: 1,
        life: 0,
        maxLife: 20,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: 0,
        vRot: 0,
        type: 'pixel',
        shape: 'rect',
      });
    }

    this.triggerScreenShake(5);
  }

  // ==========================================================================
  // 8. PORTAL SWAP
  // ==========================================================================
  public spawnPortalSwap(rect: DOMRect): void {
    this.portals.push({
      rect,
      life: 0,
      maxLife: 30,
    });

    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 32 + 10;
      this.particles.push({
        x: rect.left + rect.width / 2 + Math.cos(angle) * dist,
        y: rect.top + rect.height / 2 + Math.sin(angle) * dist,
        vx: -Math.cos(angle) * 3,
        vy: -Math.sin(angle) * 3,
        size: Math.random() * 4 + 2,
        alpha: 1,
        life: 0,
        maxLife: 26,
        color: Math.random() > 0.5 ? '#FFD84D' : '#405CFF',
        rotation: angle,
        vRot: 0.2,
        type: 'spark',
        shape: 'circle',
      });
    }

    this.spawnShockwave(rect.left + rect.width / 2, rect.top + rect.height / 2, '#405CFF', 85);
    this.triggerScreenShake(5);
  }

  // ==========================================================================
  // 9. LETTER DROP
  // ==========================================================================
  public spawnLetterDrop(rect: DOMRect): void {
    // Impact dust puffs on ground
    for (let i = 0; i < 30; i++) {
      this.particles.push({
        x: rect.left + Math.random() * rect.width,
        y: rect.bottom,
        vx: (Math.random() - 0.5) * 6,
        vy: -Math.random() * 3,
        size: Math.random() * 5 + 2,
        alpha: 0.8,
        life: 0,
        maxLife: 22,
        color: '#EADDC9',
        rotation: Math.random() * Math.PI,
        vRot: 0.1,
        type: 'chalk',
        shape: 'circle',
      });
    }
    this.spawnShockwave(rect.left + rect.width / 2, rect.bottom, '#24232B25', 60);
    this.triggerScreenShake(6);
  }

  // --- Shockwaves & Popups ---
  public spawnShockwave(x: number, y: number, color = '#FF613D', maxRadius = 90): void {
    this.shockwaves.push({
      x,
      y,
      radius: 6,
      maxRadius,
      color,
      alpha: 0.95,
      life: 0,
      maxLife: 24,
    });
  }

  public spawnFloatingPopup(x: number, y: number, text: string, color = '#FF613D'): void {
    this.popups.push({
      x,
      y,
      text,
      color,
      scale: 1.6,
      alpha: 1,
      life: 0,
      maxLife: 55,
    });
  }

  public spawnComicImpact(x: number, y: number, text: string): void {
    this.spawnFloatingPopup(x, y, text, '#FF613D');
    this.spawnShockwave(x, y, '#FFD84D', 140);
    this.triggerScreenShake(10);
  }

  // ==========================================================================
  // 60FPS CANVAS LOOP
  // ==========================================================================
  private loop(): void {
    if (!this.ctx || !this.canvas) {
      requestAnimationFrame(this.loop.bind(this));
      return;
    }

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life++;
      const p = sw.life / sw.maxLife;
      sw.radius = 6 + (sw.maxRadius - 6) * Math.sin((p * Math.PI) / 2);
      sw.alpha = 0.95 * (1 - p);

      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      this.ctx.strokeStyle = sw.color;
      this.ctx.globalAlpha = sw.alpha;
      this.ctx.lineWidth = Math.max(2, 6 * (1 - p));
      this.ctx.stroke();
      this.ctx.restore();

      if (sw.life >= sw.maxLife) this.shockwaves.splice(i, 1);
    }

    // 2. Ink Splashes
    for (let i = this.inks.length - 1; i >= 0; i--) {
      const ink = this.inks[i];
      ink.life++;
      const p = ink.life / ink.maxLife;
      const alpha = Math.sin((1 - p) * Math.PI * 0.5) * 0.85;

      this.ctx.save();
      this.ctx.globalAlpha = alpha;
      for (const s of ink.splats) {
        this.ctx.fillStyle = s.color;
        this.ctx.beginPath();
        this.ctx.arc(s.x, s.y, s.r * (1 + p * 0.3), 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();

      if (ink.life >= ink.maxLife) this.inks.splice(i, 1);
    }

    // 3. Portals
    for (let i = this.portals.length - 1; i >= 0; i--) {
      const pt = this.portals[i];
      pt.life++;
      const p = pt.life / pt.maxLife;
      const cx = pt.rect.left + pt.rect.width / 2;
      const cy = pt.rect.top + pt.rect.height / 2;
      const r = (pt.rect.width * 0.55) * Math.sin(p * Math.PI);

      this.ctx.save();
      this.ctx.translate(cx, cy);
      this.ctx.rotate(pt.life * 0.25);
      this.ctx.strokeStyle = '#405CFF';
      this.ctx.lineWidth = 4;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, r, 0, Math.PI * 2);
      this.ctx.stroke();

      this.ctx.strokeStyle = '#FFD84D';
      this.ctx.lineWidth = 2.5;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
      this.ctx.stroke();
      this.ctx.restore();

      if (pt.life >= pt.maxLife) this.portals.splice(i, 1);
    }

    // 4. Electric Arcs
    for (let i = this.electrics.length - 1; i >= 0; i--) {
      const el = this.electrics[i];
      el.life++;
      const p = el.life / el.maxLife;

      if (p < 0.7) {
        this.ctx.save();
        this.ctx.strokeStyle = '#405CFF';
        this.ctx.shadowColor = '#405CFF';
        this.ctx.shadowBlur = 10;
        this.ctx.lineWidth = 3;
        this.ctx.globalAlpha = Math.sin(p * Math.PI) * 0.95;

        for (const arc of el.arcs) {
          this.ctx.beginPath();
          let curX = arc.x1;
          let curY = arc.y1;
          this.ctx.moveTo(curX, curY);
          while (curY < arc.y2) {
            curY += Math.random() * 14 + 6;
            curX += (Math.random() - 0.5) * 18;
            this.ctx.lineTo(curX, curY);
          }
          this.ctx.stroke();
        }
        this.ctx.restore();
      }

      if (el.life >= el.maxLife) this.electrics.splice(i, 1);
    }

    // 5. Letter Burns
    for (let i = this.burns.length - 1; i >= 0; i--) {
      const b = this.burns[i];
      b.life++;
      const p = b.life / b.maxLife;
      const { rect } = b;

      this.ctx.save();
      const scorchGrad = this.ctx.createRadialGradient(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        4,
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
        rect.width * 0.6
      );
      scorchGrad.addColorStop(0, `rgba(36, 35, 43, ${0.85 * (1 - p * 0.4)})`);
      scorchGrad.addColorStop(0.5, `rgba(255, 97, 61, ${0.45 * (1 - p)})`);
      scorchGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      this.ctx.fillStyle = scorchGrad;
      this.ctx.fillRect(rect.left - 10, rect.top - 10, rect.width + 20, rect.height + 20);

      if (p < 0.85) {
        const flameAlpha = Math.sin(p * Math.PI) * 0.95;
        for (const seed of b.flameSeeds) {
          const fx = rect.left + rect.width * seed.xRatio;
          const baseY = rect.bottom;
          const osc = Math.sin(b.life * seed.speed + seed.phase) * 10;
          const currentH = seed.height * (1.1 - p * 0.6);

          this.ctx.fillStyle = `rgba(255, 97, 61, ${flameAlpha * 0.85})`;
          this.drawFlameTongue(fx, baseY, currentH, osc, 18);
          this.ctx.fillStyle = `rgba(255, 216, 77, ${flameAlpha})`;
          this.drawFlameTongue(fx, baseY, currentH * 0.55, osc * 0.6, 9);
        }
      }
      this.ctx.restore();

      if (b.life >= b.maxLife) this.burns.splice(i, 1);
    }

    // 6. Thanos Snap
    for (let i = this.snaps.length - 1; i >= 0; i--) {
      const s = this.snaps[i];
      s.life++;
      const p = s.life / s.maxLife;
      const { rect } = s;
      const sweepX = rect.left + rect.width * (p * 1.3);

      this.ctx.save();
      if (p < 0.75) {
        this.ctx.strokeStyle = '#FFD84D';
        this.ctx.shadowColor = '#FF613D';
        this.ctx.shadowBlur = 8;
        this.ctx.lineWidth = 2.5;
        this.ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9;

        this.ctx.beginPath();
        let curY = rect.top;
        this.ctx.moveTo(sweepX, curY);
        while (curY < rect.bottom) {
          curY += Math.random() * 12 + 6;
          this.ctx.lineTo(sweepX + (Math.random() - 0.5) * 12, curY);
        }
        this.ctx.stroke();
      }
      this.ctx.restore();

      if (s.life >= s.maxLife) this.snaps.splice(i, 1);
    }

    // 7. Real 3D Wooden Felt Chalkboard Eraser
    for (let i = this.erasers.length - 1; i >= 0; i--) {
      const e = this.erasers[i];
      e.life++;
      const p = e.life / e.maxLife;
      const { rect } = e;

      let ex = rect.left + rect.width / 2;
      let ey = rect.top + rect.height / 2;
      let angle = -0.22;
      let opacity = 1;

      if (p < 0.22) {
        const sub = p / 0.22;
        ex = rect.left - 40 + (rect.width * 0.4) * sub;
        ey = rect.top - 60 + (rect.height * 0.7) * sub;
        angle = -0.35 + 0.13 * sub;
      } else if (p < 0.72) {
        const wipeProg = (p - 0.22) / 0.50;
        if (wipeProg < 0.6) {
          const sub = wipeProg / 0.6;
          ex = rect.left + rect.width * 0.15 + (rect.width * 0.85) * sub;
          ey = rect.top + rect.height * 0.35 + Math.sin(sub * Math.PI) * 12;
          angle = -0.2 + 0.35 * sub;
        } else {
          const sub = (wipeProg - 0.6) / 0.4;
          ex = rect.right - (rect.width * 0.6) * sub;
          ey = rect.top + rect.height * 0.45;
          angle = 0.15 - 0.35 * sub;
        }

        if (e.life % 2 === 0) {
          for (let d = 0; d < 3; d++) {
            this.particles.push({
              x: ex + (Math.random() - 0.5) * 20,
              y: ey + 14,
              vx: (Math.random() - 0.5) * 4 + (wipeProg < 0.6 ? 2 : -2),
              vy: Math.random() * 2.5 + 0.5,
              size: Math.random() * 4 + 1.5,
              alpha: 0.9,
              life: 0,
              maxLife: 30,
              color: '#FFFFFF',
              rotation: Math.random() * Math.PI,
              vRot: 0.1,
              type: 'chalk',
              shape: 'rect',
            });
          }
        }
      } else {
        const sub = (p - 0.72) / 0.28;
        ex = rect.left + rect.width * 0.5 + (rect.width * 0.9) * sub;
        ey = rect.top + rect.height * 0.35 - 70 * sub;
        angle = -0.15 + 0.4 * sub;
        opacity = 1 - sub;
      }

      this.drawEraserTool(ex, ey, angle, opacity);
      if (e.life >= e.maxLife) this.erasers.splice(i, 1);
    }

    // 8. Particles (Confetti, Ash, Embers, Chalk, Sparks, Ink, Pixels)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life++;
      const p = pt.life / pt.maxLife;

      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.rotation += pt.vRot;
      pt.alpha = Math.max(0, 1 - p);

      if (pt.type === 'confetti') {
        pt.vy += 0.22; // gravity
        pt.vx *= 0.97;
      } else if (pt.type === 'ash') {
        pt.vx *= 0.98;
        pt.vy -= 0.035;
        pt.x += Math.sin(pt.life * 0.3) * 1.2;
      } else if (pt.type === 'ember') {
        pt.vy -= 0.12;
      } else if (pt.type === 'chalk') {
        pt.vx *= 0.91;
        pt.vy += 0.08;
      }

      this.ctx.save();
      this.ctx.translate(pt.x, pt.y);
      this.ctx.rotate(pt.rotation);
      this.ctx.fillStyle = pt.color;
      this.ctx.globalAlpha = pt.alpha;

      if (pt.shape === 'circle') {
        this.ctx.beginPath();
        this.ctx.arc(0, 0, pt.size / 2, 0, Math.PI * 2);
        this.ctx.fill();
      } else if (pt.shape === 'triangle') {
        this.ctx.beginPath();
        this.ctx.moveTo(0, -pt.size);
        this.ctx.lineTo(pt.size * 0.8, pt.size * 0.6);
        this.ctx.lineTo(-pt.size * 0.8, pt.size * 0.6);
        this.ctx.closePath();
        this.ctx.fill();
      } else {
        this.ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size * 0.8);
      }
      this.ctx.restore();

      if (pt.life >= pt.maxLife || pt.alpha <= 0) this.particles.splice(i, 1);
    }

    // 9. Popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const pop = this.popups[i];
      pop.life++;
      const p = pop.life / pop.maxLife;
      pop.y -= 1.8;
      pop.alpha = Math.max(0, 1 - Math.pow(p, 2));
      pop.scale = Math.max(1, 1.6 - p * 0.45);

      this.ctx.save();
      this.ctx.font = `bold ${Math.round(22 * pop.scale)}px 'Space Grotesk', sans-serif`;
      this.ctx.fillStyle = pop.color;
      this.ctx.globalAlpha = pop.alpha;
      this.ctx.shadowBlur = 12;
      this.ctx.shadowColor = pop.color;
      this.ctx.textAlign = 'center';
      this.ctx.fillText(pop.text, pop.x, pop.y);
      this.ctx.restore();

      if (pop.life >= pop.maxLife || pop.alpha <= 0) this.popups.splice(i, 1);
    }

    requestAnimationFrame(this.loop.bind(this));
  }

  // Draw 3D Wooden Felt Blackboard Eraser
  private drawEraserTool(x: number, y: number, angle: number, opacity: number): void {
    if (!this.ctx) return;
    this.ctx.save();
    this.ctx.translate(x, y);
    this.ctx.rotate(angle);
    this.ctx.globalAlpha = opacity;

    const ew = 64;
    const eh = 30;

    // Drop shadow
    this.ctx.shadowColor = 'rgba(36, 35, 43, 0.35)';
    this.ctx.shadowBlur = 14;
    this.ctx.shadowOffsetX = 3;
    this.ctx.shadowOffsetY = 7;

    // Wooden Handle (Top 60%)
    const woodGrad = this.ctx.createLinearGradient(0, -eh / 2, 0, -eh / 2 + eh * 0.6);
    woodGrad.addColorStop(0, '#E8A76E');
    woodGrad.addColorStop(0.35, '#C98246');
    woodGrad.addColorStop(0.75, '#A35D2B');
    woodGrad.addColorStop(1, '#78401A');

    this.ctx.fillStyle = woodGrad;
    this.roundRect(-ew / 2, -eh / 2, ew, eh * 0.6, 5);
    this.ctx.fill();

    // Wood highlight
    this.ctx.shadowColor = 'transparent';
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.fillRect(-ew / 2 + 5, -eh / 2 + 2, ew - 10, 2);

    // Grip notch
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    this.roundRect(-ew / 4, -eh / 2 + 4, ew / 2, 3, 1.5);
    this.ctx.fill();

    // Seam
    this.ctx.fillStyle = '#3A1E0E';
    this.ctx.fillRect(-ew / 2, -eh / 2 + eh * 0.6, ew, 2.5);

    // Felt Pad (Bottom 40%)
    const feltGrad = this.ctx.createLinearGradient(0, -eh / 2 + eh * 0.6 + 2.5, 0, eh / 2);
    feltGrad.addColorStop(0, '#FFFFFF');
    feltGrad.addColorStop(0.5, '#E2DCD3');
    feltGrad.addColorStop(1, '#B0AAA0');
    this.ctx.fillStyle = feltGrad;
    this.roundRect(-ew / 2, -eh / 2 + eh * 0.6 + 2.5, ew, eh * 0.4 - 2.5, 3);
    this.ctx.fill();

    this.ctx.restore();
  }

  private drawFlameTongue(baseX: number, baseY: number, height: number, sway: number, baseW: number): void {
    if (!this.ctx) return;
    this.ctx.beginPath();
    this.ctx.moveTo(baseX - baseW / 2, baseY);
    this.ctx.quadraticCurveTo(baseX - baseW / 3 + sway * 0.4, baseY - height * 0.55, baseX + sway, baseY - height);
    this.ctx.quadraticCurveTo(baseX + baseW / 3 + sway * 0.4, baseY - height * 0.55, baseX + baseW / 2, baseY);
    this.ctx.closePath();
    this.ctx.fill();
  }

  private roundRect(x: number, y: number, w: number, h: number, r: number): void {
    if (!this.ctx) return;
    this.ctx.beginPath();
    this.ctx.moveTo(x + r, y);
    this.ctx.lineTo(x + w - r, y);
    this.ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    this.ctx.lineTo(x + w, y + h - r);
    this.ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    this.ctx.lineTo(x + r, y + h);
    this.ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    this.ctx.lineTo(x, y + r);
    this.ctx.quadraticCurveTo(x, y, x + r, y);
    this.ctx.closePath();
  }
}

export const vfx = new VFXEngine();
