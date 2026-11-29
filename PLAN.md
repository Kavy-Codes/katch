# Katch — Multiplayer Backend Migration Plan

> Goal: replace the always-on Node/Socket.IO server with Cloudflare Workers +
> Durable Objects **without rebuilding the game UI**. Keep room logic behind a
> transport interface so the networking implementation is swappable.

## Why

- Today: `packages/server` runs Express + Socket.IO, loads a 172k-word ENABLE
  dictionary at boot, and heartbeats every 500ms. It must stay running.
- Target: one Durable Object per room code holds authoritative state, validates
  moves, and broadcasts to the two connected browsers. No idle server, no Redis.
- WebRTC was considered and rejected: it still needs signaling/TURN, and peers
  cannot be trusted to validate each other's words. An authoritative room
  coordinator is the right model for a word game.

## Current free-tier facts (verified Nov 2026)

| Platform | Free allowance | Caveat |
| --- | --- | --- |
| Cloudflare Durable Objects (Workers Free) | 100k requests/day, 13k GB-s/day, 5 GB SQLite storage | SQLite backend only; **connected WebSockets are billed for duration unless the Hibernation API is used** |
| Firebase Realtime DB (Spark) | 100 simultaneous connections, 1 GB stored, 10 GB/month egress | Client-authoritative by default; needs Cloud Functions for validation |

Cloudflare wins for KATCH **if** we use the WebSocket Hibernation API and avoid
a high-frequency heartbeat.

## Guiding principles

1. **UI never imports a networking library.** Screens and stores talk to a
   `MultiplayerTransport` interface only.
2. **`@katch/engine` stays pure and unchanged.** It is zero-dependency and runs
   in the browser, Node, and a Worker.
3. **Offline practice stays 100% client-side.** No migration risk there.
4. **Dual-run before cutover.** Both transports must work against the same UI.

## Architecture

```
React UI (screens + gameStore)
        │  MultiplayerTransport (interface)
        ├── SocketTransport   (current; Node + Socket.IO)   ← Phase 0
        └── WorkerTransport   (future; CF Worker + DO)      ← Phase 1+
                    │
        Worker: create/join routing, session tokens
                    │
        DurableObject: Room K7ATCH
          - authoritative GameState from @katch/engine
          - turn deadlines (not heartbeats)
          - dictionary validation (isolate-cached)
          - WebSocket Hibernation broadcast
```

## Phases

### Phase 0 — Transport seam ✅ DONE
- Add `src/lib/transport/` with `types.ts`, `session.ts`, `socketTransport.ts`,
  `index.ts`.
- Move session persistence (`saveSession`/`getSavedSession`/`clearSession`) out
  of `socket.ts` so it is backend-agnostic.
- Replace every `getSocket()` import with `getTransport()`.
- Behaviour must be identical; no UI changes.

### Phase 1 — Durable Object room ✅ PROTOTYPE DONE
- New `packages/edge/` workspace: Worker entry + `RoomDO`.
- Protocol parity with the current Socket.IO events
  (`room:create`, `room:join`, `lobby:ready`, `lobby:start`, `game:submit`,
  `game:giveup`, `game:rematch`, `reconnect`).
- Session tokens and room codes generated in the Worker; room state in the DO.
- Use `state.setWebSocketAutoResponse()` + Hibernation API for pings and idle.

### Phase 2 — Dictionary and timers ✅ PROTOTYPE DONE
- Bundled a generated length-3–6 word module (28,743 words) into the Worker and
  cache the Sets at module scope — one copy per isolate, not per room.
  R2 remains an option if bundle size ever matters.
- Replaced the 500ms heartbeat with `turnStartTime + turnDuration` deadlines.
  Client animates the countdown; DO rejects moves submitted after expiry.
  Countdown, turn expiry and disconnect grace are alarm-driven.
- Validate with `validateTransformation()` from `@katch/engine`.

### Phase 3 — Dual-run / feature flag
- `VITE_TRANSPORT=socket|worker` selects the adapter at build time.
- Keep GitHub Pages + Node server as the fallback; deploy Worker behind a
  custom domain (`katch.game`) with same-origin WebSocket routing.
- Consider moving frontend to Cloudflare Pages only when the custom domain is
  ready; keep `base: './'` working either way.

### Phase 4 — Cutover
- Default to the Worker transport, keep the legacy server for one release.
- Add room TTL/cleanup, per-IP room limits, and abuse/rate controls.
- Retire `packages/server` and the Render process.

## Can this become 4 players?

Yes — and most of the engine already supports it:

- `GameConfig.maxPlayers` exists, `validateConfig()` clamps it to **2–12**, and
  `activePlayerIds` / turn rotation / elimination already handle N players.
- `room-manager.ts` already checks `players.length >= config.maxPlayers`.
- What is hard-coded today is the **UI**, not the engine or server:
  - `CreateRoomScreen.tsx` always sends `maxPlayers: 2`.
  - `GameScreen.tsx` renders exactly two `PlayerIndicator`s
    (`self` + `players.find(p => p.id !== playerId)`).

So 4 players is a small engine/server change plus a UI change (player strip
grid, "waiting for others", turn-order display, elimination badges). The Worker
plan above is N-player capable by design — no architectural rework needed.
Falling to 1 active player ends the match, exactly as today.

## Run locally

```bash
# Default (unchanged): Node server + Socket.IO
npm run dev

# Worker prototype, terminal 1:
npm run dev --workspace=packages/edge -- --local --port 8787

# Worker prototype, terminal 2 (client pointed at the Worker):
VITE_TRANSPORT=worker VITE_WORKER_URL=http://localhost:8787 \
  npm run dev:client -- --port 5174
```

Verified locally: room create → join → countdown → valid move → alarm-driven
turn expiry → reconnect, plus the same flow through the real React UI with
`VITE_TRANSPORT=worker`.

## Production: katch.puto.me

- DNS for `puto.me` is an A-record-only free DNS service (no CNAME). Cloudflare
  Pages requires a CNAME for custom subdomains, so the frontend **stays on
  GitHub Pages** at `katch.puto.me` (A records → GitHub Pages IPs).
- The client build therefore uses `VITE_TRANSPORT=worker` with
  `VITE_WORKER_URL=https://katch-edge.kavyatiwari-me.workers.dev` (cross-origin;
  the Worker sends `Access-Control-Allow-Origin: *` and WebSockets are not
  subject to CORS). This is configured in `.github/workflows/deploy.yml`.
- The pending Cloudflare Pages custom domain was removed. The Pages project
  remains as an optional future host if DNS ever supports CNAME.
- Worker routes for `katch.puto.me/api/*` and `katch.puto.me/ws/*` are commented
  out in `wrangler.toml` until `puto.me` becomes a Cloudflare zone.
- `.github/workflows/deploy-cloudflare.yml` still deploys Worker then Pages on
  pushes to `main`; it needs `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` (both set as repo secrets).
- One-time setup in the Cloudflare dashboard / CLI:
  create the Pages project (`npx wrangler pages project create katch
  --production-branch main`), add `katch.puto.me` as a custom domain on that
  project, and make sure `puto.me` is a zone in the same account.
- Never paste API tokens into chat or commit them.

## Open decisions

- Dictionary delivery: R2 fetch + isolate cache vs bundled compressed set.
- Timer UX: keep a periodic 1s sync vs pure deadline + local animation.
- Custom domain: **decided — `https://katch.puto.me/`**. GitHub Pages stays as
  a fallback mirror; Cloudflare Pages serves that domain.
- 4-player mode: ship as a room-size option in the create screen, or later.
