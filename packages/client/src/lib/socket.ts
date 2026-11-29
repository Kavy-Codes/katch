// ============================================================================
// Katch Client — Socket.IO Connection Singleton
// ============================================================================

import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(): Socket {
  if (!socket) {
    const isDev = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const serverUrl = isDev ? 'http://localhost:3001' : window.location.origin;

    socket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected to Katch server:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    socket.on('connect_error', (err) => {
      console.warn('[Socket] Connection error:', err.message);
    });
  }

  return socket;
}

export function saveSession(sessionToken: string, roomCode: string, playerId: string): void {
  localStorage.setItem('katch_session_token', sessionToken);
  localStorage.setItem('katch_room_code', roomCode);
  localStorage.setItem('katch_player_id', playerId);
}

export function getSavedSession(): { sessionToken: string; roomCode: string; playerId: string } | null {
  const token = localStorage.getItem('katch_session_token');
  const code = localStorage.getItem('katch_room_code');
  const playerId = localStorage.getItem('katch_player_id');
  if (token && code && playerId) {
    return { sessionToken: token, roomCode: code, playerId };
  }
  return null;
}

export function clearSession(): void {
  localStorage.removeItem('katch_session_token');
  localStorage.removeItem('katch_room_code');
  localStorage.removeItem('katch_player_id');
}
