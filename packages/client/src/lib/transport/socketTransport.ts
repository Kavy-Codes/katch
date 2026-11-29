// ============================================================================
// Katch Client — Socket.IO transport adapter
// The only file allowed to import socket.io-client.
// ============================================================================

import { io, type Socket } from 'socket.io-client';
import type { AckHandler, EventHandler, MultiplayerTransport } from './types.js';
import { getWorkerTransport } from './workerTransport.js';

class SocketTransport implements MultiplayerTransport {
  readonly kind = 'socketio' as const;
  private socket: Socket | null = null;
  private readonly appHandlers = new Map<string, Set<EventHandler>>();

  private get instance(): Socket {
    if (!this.socket) {
      const isDev =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';
      const serverUrl = isDev ? 'http://localhost:3001' : window.location.origin;

      this.socket = io(serverUrl, {
        transports: ['websocket', 'polling'],
        autoConnect: true,
        reconnection: true,
        reconnectionAttempts: 10,
        reconnectionDelay: 1000,
      });

      this.socket.on('connect', () => {
        console.log('[Katch transport] Connected:', this.socket?.id);
        this.dispatch('connect');
      });
      this.socket.on('disconnect', (reason) => {
        console.log('[Katch transport] Disconnected:', reason);
        this.dispatch('disconnect', reason);
      });
      this.socket.on('connect_error', (err) => {
        console.warn('[Katch transport] Connection error:', err.message);
        this.dispatch('connect_error', { message: err.message });
      });
    }
    return this.socket;
  }

  connect(): void {
    this.instance.connect();
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }

  isConnected(): boolean {
    return Boolean(this.socket?.connected);
  }

  private dispatch(event: string, payload?: any): void {
    // Forward connection lifecycle events to app listeners without creating
    // a Socket.IO listener for every consumer event name.
    const set = this.appHandlers.get(event);
    if (set) for (const handler of set) handler(payload);
  }

  on(event: string, handler: EventHandler): void {
    const set = this.appHandlers.get(event) ?? new Set<EventHandler>();
    set.add(handler);
    this.appHandlers.set(event, set);
    // Lifecycle events are dispatched manually from the adapter's own listeners.
    if (event !== 'connect' && event !== 'disconnect' && event !== 'connect_error') {
      this.instance.on(event, handler);
    }
  }

  off(event: string, handler?: EventHandler): void {
    const lifecycle = event === 'connect' || event === 'disconnect' || event === 'connect_error';
    if (handler) {
      this.appHandlers.get(event)?.delete(handler);
      if (!lifecycle) this.instance.off(event, handler);
    } else {
      this.appHandlers.delete(event);
      if (!lifecycle) this.instance.off(event);
    }
  }

  emit(event: string, payload?: unknown, ack?: AckHandler): void {
    if (ack) this.instance.emit(event, payload, ack);
    else this.instance.emit(event, payload);
  }
}

let active: MultiplayerTransport | null = null;

/** Selects the backend once, via VITE_TRANSPORT (defaults to the Node server). */
export function getTransport(): MultiplayerTransport {
  if (!active) {
    const requested = String((import.meta as any).env?.VITE_TRANSPORT ?? 'socketio');
    active = requested === 'worker' ? getWorkerTransport() : new SocketTransport();
  }
  return active;
}

