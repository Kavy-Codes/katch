// ============================================================================
// Katch Client — Transport public API
// ============================================================================

export { getTransport } from './socketTransport.js';
export { saveSession, getSavedSession, clearSession } from './session.js';
export type { SavedSession } from './session.js';
export type { MultiplayerTransport, TransportEvent, EventHandler, AckHandler } from './types.js';
