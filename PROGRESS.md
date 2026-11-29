# 📈 Katch — Project Progress Log

This log chronicles all milestones, user requests, design updates, and architectural enhancements made to the Katch project.

---

## 🎯 Phase 1: Engine & Server Core
- Implemented pure deterministic word battle engine in `@katch/engine` with 1-letter change validation, high-connectivity word selector, and turn elimination state machine.
- Downloaded and partitioned the official 172k ENABLE tournament dictionary.
- Built Express + Socket.IO server with 6-character room codes, host migration, and 500ms authoritative timer heartbeats.
- Wrote 42 Vitest unit tests covering engine mechanics (100% pass rate).

---

## 🎨 Phase 2: Anti-Slop Visual System & 9-Effect Library
- Designed Warm Cream (`#FFF6E6`), Electric Orange (`#FF613D`), Electric Blue (`#405CFF`), and Deep Ink (`#24232B`) palette.
- Replaced flat buttons with tactile 3D stone bevels and physical drop shadows.
- Engineered 9 zero-dependency 60fps HTML5 Canvas word transformation effects:
  1. Pop & Reform
  2. 3D Eraser Sweep
  3. Electric Transfer Arc
  4. Letter Burn & Rising Thermal Embers
  5. Thanos Snap / Ash Disintegration
  6. Ink Splash
  7. Pixel Glitch
  8. Quantum Portal Swap
  9. Letter Drop & Elastic Rebound
- Synthesized procedural Web Audio routines for all effects and timer cues.

---

## 🎧 Phase 3: Typing Sounds & Dark Mode
- Added **Mechanical Typing Sound Profiles** (Thocky, Bubbly, Typewriter, Clicky) with micro-pitch randomization ($\pm 4\%$).
- Restored original tactile rounded buttons and tile tray aesthetics per user feedback.
- Designed Dark Mode (`#191820` / `#24232B`).
- Wired real-time physical key press mirroring to illuminate on-screen keys synchronously.

---

## 🛠️ Phase 4: Tactical Refinements & Bug Fixes
1. **Dark Mode 3D Tile Shadows**:
   - *Problem*: In dark mode, pure black shadows (`#121117`) blended into the dark background, causing white tiles to appear completely flat.
   - *Fix*: Added bone/ivory extrusion base `0 6px 0 #C4B5A0, 0 9px 0 rgba(0,0,0,0.6)` in `globals.css`. Cards now project crisp 3D physical elevation.
2. **Offline Practice Mode**:
   - Filtered and bundled 3,903 tournament-legal 4-letter words into `@katch/client/src/lib/offline-dictionary.ts`. Solo practice runs 100% offline with zero server requirements.
3. **Mobile Touch Keyboard Blocker**:
   - Added `inputMode="none"` and `pointer-events-none` to prevent native mobile software keyboards from popping up over on-screen keys.
4. **Header Logo Update**:
   - Replaced redundant "K KATCH" with single tactile `[K]` tile leading into `ATCH`.
5. **Google Profile & Authentication**:
   - Built `authStore.ts` and `ProfileModal.tsx` with career stats (matches, wins, streak records, Google sign-in simulation).
6. **Pre-Game Briefing Pop**:
   - Moved "How to play" off HomeScreen into a paused briefing pop prior to Solo Practice and embedded rules modal for room creation/joining.

---

## 🌐 Phase 5: GitHub Hosting & Pages Deployment
- Initialized local git repository with clean `.gitignore`.
- Created public GitHub repository via `gh` CLI: [`https://github.com/Kavy-Codes/katch`](https://github.com/Kavy-Codes/katch).
- Configured Vite with `base: './'` for universal relative asset resolution.
- Added `.github/workflows/deploy.yml` with GitHub Actions Pages deployment.
- Enabled GitHub Pages at [`https://kavy-codes.github.io/katch/`](https://kavy-codes.github.io/katch/) and verified live in browser.

---

## 🖥️ Phase 6: Widescreen Layout, OLED Mode & Text Clipping Fix
1. **Widescreen Side Space Utilization**:
   - Expanded container width from `max-w-7xl` to `max-w-[1560px]`.
   - Updated Header divider to span the full widescreen canvas (`max-w-[1560px]`).
2. **Word Chain Width & Clipping Resolution**:
   - Replaced fragile column fractions with guaranteed flex widths:
     - Left Rail: `w-[380px] xl:w-[420px]` (ample room for 4 tiles + `Now` + `Origin`).
     - Center Stage: `max-w-2xl flex-1 flex flex-col items-center`.
     - Right Wing: `w-[330px] xl:w-[350px]`.
   - Added `shrink-0` and `whitespace-nowrap` to WordHistory badges so text (`Origin`) can never be cut or truncated.
3. **Extended Timeline Spine**:
   - Created continuous vertical gradient spine running through all nodes and extending downward to an anticipated "Next Link" slot (`● ● ● ●`).
   - Added sleek scrollable list container (`overflow-y-auto max-h-[420px] custom-scrollbar`).
4. **OLED Black Mode (`#000000`)**:
   - Added `ThemeMode = 'light' | 'dark' | 'oled'` in `settingsStore.ts`.
   - Added `.oled body { background-color: #000000 !important; }` in `globals.css` with ultra-high-contrast ivory tile extrusions.
   - Wired 3-way toggle in Header and SettingsModal (`Light -> Dark -> OLED -> Light`).

