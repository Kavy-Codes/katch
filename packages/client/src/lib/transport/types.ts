// ============================================================================
// Katch Client — Transport contract
// UI and game state depend only on this interface, never on a network library.
// ============================================================================

/** Events the client listens to. Kept as strings so new backends can reuse the protocol. */
export type TransportEvent =
  | 'connect'
  | 'disconnect'
  | 'connect_error'
  | 'lobby:update'
  | 'game:countdown'
  | 'game:start'
  | 'game:valid'
  | 'game:turn'
  | 'game:elimination'
  | 'game:over'
  | 'room:error'
  | 'state:sync';

export type EventHandler = (payload?: any) => void;
export type AckHandler = (response: any) => void;

export interface MultiplayerTransport {
  /** Identifies the active backend (useful for diagnostics / feature flags). */
  readonly kind: 'socketio' | 'worker';

  connect(): void;
  disconnect(): void;
  isConnected(): boolean;

  on(event: string, handler: EventHandler): void;
  off(event: string, handler?: EventHandler): void;

  /** `ack` is optional because only some events (e.g. game:submit) use callbacks. */
  emit(event: string, payload?: unknown, ack?: AckHandler): void;
}
