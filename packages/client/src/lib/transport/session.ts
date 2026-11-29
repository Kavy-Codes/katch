// ============================================================================
// Katch Client — Backend-agnostic session persistence
// ============================================================================

export interface SavedSession {
  sessionToken: string;
  roomCode: string;
  playerId: string;
}

export function saveSession(sessionToken: string, roomCode: string, playerId: string): void {
  localStorage.setItem('katch_session_token', sessionToken);
  localStorage.setItem('katch_room_code', roomCode);
  localStorage.setItem('katch_player_id', playerId);
}

export function getSavedSession(): SavedSession | null {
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
