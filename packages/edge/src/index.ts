// ============================================================================
// Katch Edge — Worker entry point
// Handles room creation/join/reconnect over HTTP, then upgrades sockets to the
// room's authoritative Durable Object.
// ============================================================================

import { RoomDO, type Env } from './room.js';

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/;
const TOKEN_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}\.[0-9a-f]{32}$/;
const ALLOWED_ORIGINS = new Set([
  'https://katch.puto.me',
  'https://kavy-codes.github.io',
  'http://localhost:5173',
  'http://localhost:8787',
]);
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 60;
const hits = new Map<string, { count: number; resetAt: number }>();

function randomRoomCode(): string {
  // Rejection sampling avoids the modulo bias of `byte % alphabet.length`.
  const limit = 256 - (256 % CODE_ALPHABET.length);
  let code = '';
  while (code.length < 6) {
    for (const byte of crypto.getRandomValues(new Uint8Array(6))) {
      if (byte < limit && code.length < 6) code += CODE_ALPHABET[byte];
    }
  }
  return code;
}

function newSessionToken(roomCode: string): string {
  return `${roomCode}.${crypto.randomUUID().replace(/-/g, '')}`;
}

function cleanPlayerName(value: unknown): string {
  const name = String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, '')
    .trim()
    .slice(0, 15);
  return name || 'Player';
}

function cleanRoomCode(value: unknown): string {
  const code = String(value ?? '').trim().toUpperCase();
  return CODE_RE.test(code) ? code : '';
}

function allowedOrigin(request: Request): string | null {
  const origin = request.headers.get('Origin');
  if (!origin) return null;
  return ALLOWED_ORIGINS.has(origin) ? origin : null;
}

function corsHeaders(request: Request): Record<string, string> {
  const origin = allowedOrigin(request);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Vary': 'Origin',
  };
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Headers'] = 'Content-Type';
    headers['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
  }
  return headers;
}

function json(data: unknown, request: Request, status = 200): Response {
  return new Response(JSON.stringify(data), { status, headers: corsHeaders(request) });
}

function rateLimited(request: Request): boolean {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now >= entry.resetAt) {
    if (hits.size > 10_000) hits.clear();
    hits.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS_PER_WINDOW;
}

async function body(request: Request): Promise<any> {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

const SAFE_JOIN_ERRORS = new Set([
  'ROOM_NOT_FOUND',
  'GAME_IN_PROGRESS',
  'ROOM_FULL',
  'ROOM_NOT_INITIALIZED',
]);

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return json({ ok: true }, request);

    const url = new URL(request.url);

    // --- Create room -------------------------------------------------------
    if (url.pathname === '/api/create' && request.method === 'POST') {
      if (rateLimited(request)) return json({ success: false, error: 'RATE_LIMITED' }, request, 429);
      const input = await body(request);
      const code = randomRoomCode();
      const roomId = crypto.randomUUID();
      const hostId = crypto.randomUUID();
      const sessionToken = newSessionToken(code);
      const stub = env.ROOM.get(env.ROOM.idFromName(code));

      const roomState = await stub.create({
        code,
        roomId,
        hostId,
        sessionToken,
        playerName: cleanPlayerName(input.playerName),
        config: input.config ?? {},
      });

      return json({
        success: true,
        roomCode: code,
        roomId,
        playerId: hostId,
        sessionToken,
        roomState,
      }, request);
    }

    // --- Join room ---------------------------------------------------------
    if (url.pathname === '/api/join' && request.method === 'POST') {
      if (rateLimited(request)) return json({ success: false, error: 'RATE_LIMITED' }, request, 429);
      const input = await body(request);
      const code = cleanRoomCode(input.roomCode);
      if (!code) return json({ success: false, error: 'ROOM_NOT_FOUND' }, request);

      const stub = env.ROOM.get(env.ROOM.idFromName(code));
      const sessionToken = newSessionToken(code);
      try {
        const joined = await stub.join({
          playerName: cleanPlayerName(input.playerName),
          sessionToken,
        });
        return json({
          success: true,
          roomCode: code,
          roomId: joined.gameState.id,
          playerId: joined.playerId,
          sessionToken,
          roomState: joined.gameState,
        }, request);
      } catch (err: any) {
        const reason = String(err?.message ?? '');
        const error = SAFE_JOIN_ERRORS.has(reason) ? reason : 'JOIN_FAILED';
        return json({ success: false, error }, request);
      }
    }

    // --- Reconnect ---------------------------------------------------------
    if (url.pathname === '/api/reconnect' && request.method === 'POST') {
      if (rateLimited(request)) return json({ success: false, error: 'RATE_LIMITED' }, request, 429);
      const input = await body(request);
      const token = String(input.sessionToken ?? '');
      const code = token.split('.')[0];
      if (!TOKEN_RE.test(token)) return json({ success: false, error: 'SESSION_EXPIRED' }, request);

      const stub = env.ROOM.get(env.ROOM.idFromName(code));
      const session = await stub.validateSession(token);
      if (!session) return json({ success: false, error: 'SESSION_EXPIRED' }, request);

      return json({
        success: true,
        roomCode: code,
        roomId: session.gameState.id,
        playerId: session.playerId,
        sessionToken: token,
        fullGameState: session.gameState,
      }, request);
    }

    // --- WebSocket upgrade -------------------------------------------------
    if (url.pathname.startsWith('/ws/')) {
      const code = cleanRoomCode(url.pathname.slice('/ws/'.length));
      if (!code) return new Response('Bad room code', { status: 400 });
      if (request.headers.get('Origin') && !allowedOrigin(request)) {
        return new Response('Forbidden', { status: 403 });
      }
      const stub = env.ROOM.get(env.ROOM.idFromName(code));
      return stub.fetch(request);
    }

    return json({ error: 'NOT_FOUND' }, request, 404);
  },
};

export { RoomDO };
