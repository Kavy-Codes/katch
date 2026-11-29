# Katch — Multiplayer Word Battle

> Change one letter. Beat the clock. Outlast your opponent.
> A fast-paced, tactile browser-based multiplayer word battle game inspired by the word-ladder mechanic.

---

## 🌟 Features

- **Tactile Indie Game Aesthetics**:
  - Warm, dark charcoal atmosphere with radial tabletop lighting (`#0C0A09` / `#221D18`).
  - Heavy, beveled **Stone Block Letter Tiles** with authentic extrusion depth, highlights, and terracotta changed states.
  - Distinctive warm amber/gold primary accent (`#D4A853`).
  - No generic AI slop, no violet gradients, no clinical SaaS cards.

- **Dopamine & Psychology-Driven VFX**:
  - **Thanos Snap / Ash Particle Disintegration**: Dissolves replaced letters into drifting particles with realistic turbulence and gravity.
  - **Letter Burn / Fiery Embers**: Incinerates replaced letters in fiery sparks and rising thermal embers.
  - **Chalk Eraser Wipe**: Sweeps across tiles casting chalk dust flecks.
  - **Screen Shake**: Micro-shake feedback on valid word impacts and critical moments.
  - **Glowing Circular Countdown**: SVG timer shifting from gold to amber to red with sub-bass heartbeat audio under 5 seconds.
  - **Trophy Celebration**: Canvas confetti on match victory.

- **Procedural Zero-Latency Web Audio**:
  - Completely synthesized via Web Audio API (zero external audio asset latency or 404s).
  - Tactile wooden tile clacks, snap whooshes, fire sizzles, eraser squeaks, turn cues, warning ticks, and triumphant fanfares.
  - Full volume and mute controls in settings.

- **Real-Time Multiplayer Architecture**:
  - Node.js + Express + Socket.IO real-time backend.
  - Server-authoritative turn timers and match state machine.
  - 6-character room codes (e.g. `HBFW22`) with one-click copy and WhatsApp sharing links.
  - Seamless session token reconnection with grace periods.
  - Full official ENABLE word list (~172,000 words) partitioned by length for O(1) lookups.

- **Multiple Game Modes**:
  - **Classic Duel**: 30-second turn countdown, configurable 3-6 letter words.
  - **Speed Duel**: 15-second intense rapid-fire turns.
  - **Solo Practice Mode**: Endless word chain, timer refills on valid words, personal best streak tracking.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v20+
- npm v10+

### Installation & Run

1. Clone or navigate to the project directory:
   ```bash
   cd /home/hypruser/Documents/katch
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build all workspace packages:
   ```bash
   npm run build
   ```

4. Start the production server:
   ```bash
   node packages/server/dist/index.js
   ```

5. Open [http://localhost:3001](http://localhost:3001) in your browser!

### Development Mode

Run the backend and frontend simultaneously:
```bash
npm run dev
```
- Client (Vite): [http://localhost:5173](http://localhost:5173)
- Server (Socket.IO): [http://localhost:3001](http://localhost:3001)

---

## 🏛️ Project Structure

```
katch/
├── package.json              # Monorepo workspaces root
├── tsconfig.base.json        # Shared TypeScript configuration
├── packages/
│   ├── engine/               # Pure deterministic game logic (0 runtime dependencies)
│   │   ├── src/
│   │   │   ├── types.ts            # GameState, Player, Move, Config interfaces
│   │   │   ├── word-validator.ts   # 1-letter change & dictionary validation
│   │   │   ├── game-state.ts       # State machine, turn rotation, elimination
│   │   │   ├── rules.ts            # Sanitization & game rules constants
│   │   │   └── word-selector.ts    # Curated high-connectivity starting words
│   │   └── __tests__/              # 21 Vitest unit tests
│   │
│   ├── server/               # Real-time backend
│   │   ├── data/enable.txt         # 172k ENABLE word list
│   │   └── src/
│   │       ├── index.ts            # Express + Socket.IO initialization
│   │       ├── dictionary.ts       # Length-partitioned Set lookups
│   │       ├── room-manager.ts     # Room CRUD, 6-char codes, session tokens
│   │       ├── game-controller.ts  # Authoritative timers & game lifecycle
│   │       └── socket-handlers.ts  # Protocol event routing
│   │
│   └── client/               # React 18 + Vite frontend
│       └── src/
│           ├── components/
│           │   ├── game/           # LetterTile, WordDisplay, Timer, VirtualKeyboard, VFXOverlay
│           │   ├── ui/             # Button, Input, Card, Badge, Toast
│           │   └── layout/         # Header, SettingsModal
│           ├── screens/            # Home, CreateRoom, JoinRoom, Lobby, Game, Results, Practice
│           ├── stores/             # Zustand gameStore and settingsStore
│           ├── lib/                # Procedural sounds.ts, vfx.ts, socket.ts
│           └── styles/             # globals.css with tactile stone blocks & radial lighting
```

---

## 📜 How To Play

1. **Start Word**: Both players receive a starting word (e.g. `CAST`).
2. **Transform**: On your turn, submit a real dictionary word that changes **exactly one letter** (e.g. `FAST`).
3. **Timer**: You have 30 seconds (or 15s in speed mode). If your clock reaches 0, you are eliminated!
4. **No Repeats**: You cannot reuse a word that was already played in the match chain.
5. **Victory**: The last standing player wins the match!
