# 🎮 Katch — Master Agent Handoff Document

> **Welcome, Incoming Agent!**  
> This file is your single source of truth for the **Katch** codebase. It contains complete context, architectural breakdown, state of progress, resolved edge cases, active background processes, and clear next steps so you can resume immediately with zero ramp-up friction.

---

## 📌 Executive Summary

- **Project Name**: Katch (formerly inspired by Tomojoo word ladder mechanic)
- **Repository**: [`https://github.com/Kavy-Codes/katch`](https://github.com/Kavy-Codes/katch) (Public, GitHub Pages enabled)
- **Live Deployment**: [`https://kavy-codes.github.io/katch/`](https://kavy-codes.github.io/katch/) (Offline Practice Mode 100% playable client-side!)
- **Core Loop**: Turn-based multiplayer & solo word battle. Players are given a word (e.g. `B A R E`) and must transform **exactly one letter** into another valid dictionary word (e.g. `G A T E`) before the 30-second (or 15s speed) countdown expires.
- **Tech Stack**:
  - **Monorepo**: npm workspaces (`packages/engine`, `packages/server`, `packages/client`)
  - **Engine**: TypeScript, pure deterministic state machine, zero runtime dependencies, 42 Vitest tests passing.
  - **Server**: Node.js + Express + Socket.IO, authoritative timers, ENABLE tournament lexicon (172k words partitioned by length).
  - **Client**: React 18, Vite, TypeScript, Tailwind CSS, Framer Motion, Zustand, Web Audio API procedural synthesis, 60fps HTML5 Canvas VFX.

---

## 🏛️ Monorepo Architecture

```
katch/
├── package.json              # Monorepo workspaces config
├── tsconfig.base.json        # Strict shared TypeScript compiler options
├── .github/workflows/deploy.yml # GitHub Actions workflow auto-deploying client to GitHub Pages
├── packages/
│   ├── engine/               # Pure deterministic game logic
│   │   ├── src/
│   │   │   ├── types.ts            # Core types (GameState, Player, Move, WordEntry)
│   │   │   ├── word-validator.ts   # 1-letter delta check, word length, dictionary check
│   │   │   ├── game-state.ts       # Immutable state transitions, turn rotation, elimination
│   │   │   ├── rules.ts            # Sanitization, default timers, word length constraints
│   │   │   └── word-selector.ts    # High-connectivity curated starting words
│   │   └── __tests__/              # 42 Vitest unit tests (100% pass)
│   │
│   ├── server/               # Real-time WebSocket game server
│   │   ├── data/enable.txt         # 172k official ENABLE tournament lexicon
│   │   └── src/
│   │       ├── index.ts            # Express + Socket.IO setup, static client serving
│   │       ├── dictionary.ts       # Fast length-partitioned word lookup Set
│   │       ├── room-manager.ts     # 6-character room codes, host migration, sessions
│   │       ├── game-controller.ts  # Authoritative 500ms heartbeat turn timers
│   │       └── socket-handlers.ts  # Protocol routing (room, match, move, forfeit)
│   │
│   └── client/               # React 18 frontend
│       ├── vite.config.ts          # Configured with `base: './'` for GitHub Pages & root domains
│       └── src/
│           ├── components/
│           │   ├── game/
│           │   │   ├── LetterTile.tsx      # Tactile 3D stone tiles, spring overshoot, popLayout
│           │   │   ├── WordDisplay.tsx     # Large active word presentation
│           │   │   ├── WordInput.tsx       # 3D slot inputs, hidden touch keyboard blocker
│           │   │   ├── WordHistory.tsx     # Dual mode: vertical ladder (desktop) & horizontal strip (mobile)
│           │   │   ├── VirtualKeyboard.tsx # Tactile QWERTY keys with real-time physical key mirroring
│           │   │   ├── Timer.tsx           # Glowing SVG countdown with sub-5s urgency pulse
│           │   │   ├── VFXOverlay.tsx      # 60fps canvas particle system (9 word-swap effects)
│           │   │   └── PlayerIndicator.tsx # Avatar badges, active reticles, elimination tags
│           │   ├── layout/
│           │   │   ├── Header.tsx          # Tactile [K]ATCH branding, theme switcher, profile trigger
│           │   │   ├── ProfileModal.tsx    # Google Login & profile card with career statistics
│           │   │   └── SettingsModal.tsx   # VFX picker, Theme switcher, audio sliders, typing profiles
│           │   └── ui/                     # Button, Input, Card, Badge, Toast
│           ├── screens/
│           │   ├── HomeScreen.tsx          # Hero lobby with XL tiles, Solo Practice, Create/Join
│           │   ├── PracticeScreen.tsx      # Solo Practice arena with 3,903 offline words, streak milestones
│           │   ├── CreateRoomScreen.tsx    # Room config (length, timer, mode) + embedded rulebook
│           │   ├── JoinRoomScreen.tsx      # 6-character room code input + rulebook
│           │   ├── LobbyScreen.tsx         # Ticket invite card, WhatsApp/link share, ready toggles
│           │   ├── GameScreen.tsx          # Real-time multiplayer match arena
│           │   └── ResultsScreen.tsx       # Match victor podium, confetti, word chain replay
│           ├── stores/
│           │   ├── gameStore.ts            # Socket state, current room, match status, notifications
│           │   ├── settingsStore.ts        # Theme (Light/Dark/OLED), Audio, VFX style, Typing profile
│           │   └── authStore.ts            # Google profile, career matches, wins, streak records
│           ├── lib/
│           │   ├── offline-dictionary.ts   # 3,903 4-letter tournament words bundled for offline play
│           │   ├── sounds.ts               # Procedural Web Audio (14 game SFX + 4 mechanical typing profiles)
│           │   ├── vfx.ts                  # 9 Canvas effects (Pop, Eraser, Electric, Burn, Snap, Ink, Glitch, Portal, Drop)
│           │   └── socket.ts               # Socket.IO connection manager with auto-reconnect
│           └── styles/
│               └── globals.css             # 3D tile bevels, custom scrollbar, Light, Dark & OLED Black themes
```

---

## 🎨 Visual Identity & Three-Theme Engine

1. **Light Mode**:
   - Background: Warm Cream (`#FFF6E6`) with subtle charcoal dot grid (`#24232B10`).
   - Surfaces: Pure White (`#FFFFFF`) with bone extrusion `0 6px 0 #EADDC9`.
   - Text: Deep Ink (`#24232B`).
2. **Dark Mode**:
   - Background: Deep Charcoal (`#191820`).
   - Surfaces: `#24232B` / `#1E1D26`.
   - 3D Tile Extrusion: Uses bone/ivory base `0 6px 0 #C4B5A0, 0 9px 0 rgba(0,0,0,0.6)` so cards pop off the dark table with physical depth.
3. **OLED Black Mode (`html.oled`)**:
   - Background: True Pitch Black (`#000000`).
   - Surfaces: Deep pitch `#09080E` with crisp borders `rgba(255, 255, 255, 0.09)`.
   - Pure high-contrast neon accents, glowing orange `#FF613D` tiles, and zero battery drain on OLED screens.

---

## ⌨️ Mechanical Keyboard Audio Profiles (`sounds.ts`)

Players can pick their favorite mechanical typing profile in Settings or on the gameplay right wing:
- **Thocky**: Low-pass filtered linear switches (deep wooden thud).
- **Bubbly**: Soft water droplet popping resonance.
- **Typewriter**: High-frequency metallic clack with physical bell chimes on valid moves.
- **Clicky**: Crisp tactile click (Cherry Blue).
*Features micro-pitch randomization ($\pm 4\%$) on every keypress so typing feels organic and dynamic.*

---

## 📱 Hardware & On-Screen Keyboard Integration

- **Real-Time Key Mirroring**: Typing on a physical computer keyboard illuminates the on-screen virtual keyboard keys in real time (`keydown` & `keyup` event sync in `VirtualKeyboard.tsx`).
- **Touch Blocker**: The hidden input in `WordInput.tsx` uses `inputMode="none"` and `pointer-events-none` so tapping on-screen keys on mobile devices does NOT trigger the annoying native OS software keyboard prompt.

---

## 📖 How Word Validation Works

1. **Multiplayer Matches**:
   - Validated on the Node.js server via `packages/server/src/dictionary.ts` using the full 172,819-word ENABLE list in an $O(1)$ partitioned `Set`.
2. **Solo Practice Mode**:
   - Validated **100% offline client-side** via `packages/client/src/lib/offline-dictionary.ts`.
   - Contains 3,903 tournament-legal 4-letter words loaded into a client-side `Set<string>`.
   - Allows users to play anywhere, including GitHub Pages, airplane mode, or spotty mobile connections with zero server required!

---

## 🚀 Running & Building the App

### Development (Both Client & Server)
```bash
npm run dev
# Vite runs on http://localhost:5173
# Server runs on http://localhost:3001
```

### Production Build & Test
```bash
# 1. Run engine unit tests
npm test --workspace=packages/engine

# 2. Build engine and client
npm run build --workspace=packages/engine
npm run build --workspace=packages/client

# 3. Start Node.js production server
node packages/server/dist/index.js
```

### GitHub & Hosting Commands
- **Git Repo**: `https://github.com/Kavy-Codes/katch.git`
- **Deploy Workflow**: Automated on push to `main` via `.github/workflows/deploy.yml`.
- **Manual Trigger**:
  ```bash
  gh workflow run deploy.yml
  gh run watch
  ```

---

## ⚠️ Important Tips & Gotchas for Future Agents

1. **Relative Asset Base**: Always keep `base: './'` in `packages/client/vite.config.ts`. If changed to `/`, GitHub Pages at `https://kavy-codes.github.io/katch/` will fail with 404s on JS/CSS assets.
2. **Word Chain Width**: The left Word Chain rail must maintain a minimum width of `380px` (`w-[380px] xl:w-[420px]`). If reduced below 340px, the 4-letter tile tray plus badges (`✨ NOW`, `Origin`) will clip on smaller displays.
3. **Sound Profiles in Game Loops**: All keypresses (both physical and virtual) route through `sounds.playTypingSound(typingProfile, char)`.
4. **Live Background Daemon**: The Node.js server is currently running in background task `task-223` on port `3001`. Do not spawn a duplicate process on port `3001`.

