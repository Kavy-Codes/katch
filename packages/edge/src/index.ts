// ============================================================================
// Katch Edge — Worker entry point
// Handles room creation/join/reconnect over HTTP, then upgrades sockets to the
// room's authoritative Durable Object.
// ============================================================================

import { RoomDO, type Env } from './room.js';

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function randomRoomCode(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  let code = '';
  for (const byte of bytes) code += CODE_ALPHABET[byte % CODE_ALPHABET.length];
  return code;
}

function newSessionToken(roomCode: string): string {
  return `${roomCode}.${crypto.randomUUID().replace(/-/g, '')}`;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    },
  });
}

async function body(request: Request): Promise<any> {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') return json({ ok: true });

    const url = new URL(request.url);

    // --- Create room -------------------------------------------------------
    if (url.pathname === '/api/create' && request.method === 'POST') {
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
        playerName: String(input.playerName ?? 'Player 1'),
        config: input.config ?? {},
      });

      return json({
        success: true,
        roomCode: code,
        roomId,
        playerId: hostId,
        sessionToken,
        roomState,
      });
    }

    // --- Join room ---------------------------------------------------------
    if (url.pathname === '/api/join' && request.method === 'POST') {
      const input = await body(request);
      const code = String(input.roomCode ?? '').trim().toUpperCase();
      if (!code) return json({ success: false, error: 'ROOM_NOT_FOUND' });

      const stub = env.ROOM.get(env.ROOM.idFromName(code));
      const sessionToken = newSessionToken(code);
      try {
        const joined = await stub.join({
          playerName: String(input.playerName ?? 'Player'),
          sessionToken,
        });
        return json({
          success: true,
          roomCode: code,
          roomId: joined.gameState.id,
          playerId: joined.playerId,
          sessionToken,
          roomState: joined.gameState,
        });
      } catch (err: any) {
        return json({ success: false, error: err?.message || 'Failed to join room' });
      }
    }

    // --- Reconnect ---------------------------------------------------------
    if (url.pathname === '/api/reconnect' && request.method === 'POST') {
      const input = await body(request);
      const token = String(input.sessionToken ?? '');
      const code = token.split('.')[0];
      if (!code) return json({ success: false, error: 'SESSION_EXPIRED' });

      const stub = env.ROOM.get(env.ROOM.idFromName(code));
      const session = await stub.validateSession(token);
      if (!session) return json({ success: false, error: 'SESSION_EXPIRED' });

      return json({
        success: true,
        roomCode: code,
        roomId: session.gameState.id,
        playerId: session.playerId,
        sessionToken: token,
        fullGameState: session.gameState,
      });
    }

    // --- WebSocket upgrade -------------------------------------------------
    if (url.pathname.startsWith('/ws/')) {
      const code = url.pathname.slice('/ws/'.length).toUpperCase();
      const stub = env.ROOM.get(env.ROOM.idFromName(code));
      return stub.fetch(request);
    }

    return json({ error: 'NOT_FOUND' }, 404);
  },
};

export { RoomDO };
