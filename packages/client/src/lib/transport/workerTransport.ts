// ============================================================================
// Katch Client — Cloudflare Worker transport adapter
// JSON over WebSocket, with HTTP for room create/join/reconnect. Same public
// contract as the Socket.IO adapter — screens never see the difference.
// ============================================================================

import type { AckHandler, EventHandler, MultiplayerTransport } from './types.js';
import { getSavedSession } from './session.js';

interface QueuedEmit {
  event: string;
  payload?: unknown;
  ack?: AckHandler;
}

class WorkerTransport implements MultiplayerTransport {
  readonly kind = 'worker' as const;

  private readonly httpBase: string;
  private readonly wsBase: string;
  private ws: WebSocket | null = null;
  private roomCode: string | null = null;
  private sessionToken: string | null = null;
  private sequence = 0;
  private readonly handlers = new Map<string, Set<EventHandler>>();
  private readonly acks = new Map<string, AckHandler>();
  private queue: QueuedEmit[] = [];
  private retryTimer: number | null = null;
  private retries = 0;

  constructor() {
    const raw = String(
      (import.meta as any).env?.VITE_WORKER_URL || window.location.origin
    ).replace(/\/$/, '');
    this.httpBase = raw;
    this.wsBase = raw.replace(/^http/, 'ws');
  }

  on(event: string, handler: EventHandler): void {
    const set = this.handlers.get(event) ?? new Set<EventHandler>();
    set.add(handler);
    this.handlers.set(event, set);
  }

  off(event: string, handler?: EventHandler): void {
    if (!handler) {
      this.handlers.delete(event);
      return;
    }
    this.handlers.get(event)?.delete(handler);
  }

  connect(): void {
    // Reconnection is driven by App's `reconnect` emit with a saved token.
  }

  disconnect(): void {
    if (this.retryTimer !== null) window.clearTimeout(this.retryTimer);
    this.retryTimer = null;
    this.ws?.close();
    this.ws = null;
    this.acks.clear();
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  emit(event: string, payload?: unknown, ack?: AckHandler): void {
    if (event === 'room:create' || event === 'room:join' || event === 'reconnect') {
      void this.handshake(event, payload, ack);
      return;
    }

    if (!this.isConnected()) {
      this.queue.push({ event, payload, ack });
      return;
    }

    const id = ack ? `ack-${++this.sequence}` : undefined;
    if (id && ack) this.acks.set(id, ack);
    this.ws!.send(JSON.stringify({ id, event, payload }));
  }

  // -------------------------------------------------------------------------

  private async handshake(event: string, payload: any, ack?: AckHandler): Promise<void> {
    const path =
      event === 'room:create'
        ? '/api/create'
        : event === 'room:join'
        ? '/api/join'
        : '/api/reconnect';

    try {
      const response = await fetch(`${this.httpBase}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload ?? {}),
      });
      const result = await response.json();

      if (!result?.success) {
        ack?.(result ?? { success: false, error: 'HANDSHAKE_FAILED' });
        return;
      }

      this.roomCode = result.roomCode;
      this.sessionToken = result.sessionToken;
      await this.openSocket();
      ack?.(result);
    } catch (err: any) {
      ack?.({ success: false, error: err?.message || 'NETWORK_ERROR' });
    }
  }

  private openSocket(): Promise<void> {
    if (!this.roomCode || !this.sessionToken) return Promise.resolve();
    if (this.ws?.readyState === WebSocket.OPEN) return Promise.resolve();

    return new Promise<void>((resolve) => {
      const url = `${this.wsBase}/ws/${this.roomCode}?token=${encodeURIComponent(
        this.sessionToken!
      )}`;
      const socket = new WebSocket(url);
      this.ws = socket;

      socket.onopen = () => {
        this.retries = 0;
        const queued = this.queue;
        this.queue = [];
        for (const item of queued) this.emit(item.event, item.payload, item.ack);
        this.dispatch('connect');
        resolve();
      };
      socket.onmessage = (e) => this.receive(e.data);
      socket.onclose = () => {
        this.ws = null;
        this.dispatch('disconnect');
        this.scheduleRetry();
      };
      socket.onerror = () => resolve();
    });
  }

  private dispatch(event: string, payload?: any): void {
    const set = this.handlers.get(event);
    if (set) for (const handler of set) handler(payload);
  }

  private scheduleRetry(): void {
    if (this.retryTimer !== null || !getSavedSession()) return;
    if (this.retries >= 5) return;
    const delay = Math.min(8000, 600 * 2 ** this.retries);
    this.retries += 1;
    this.retryTimer = window.setTimeout(() => {
      this.retryTimer = null;
      const saved = getSavedSession();
      if (!saved) return;
      void this.handshake('reconnect', { sessionToken: saved.sessionToken });
    }, delay);
  }

  private receive(raw: any): void {
    let message: any;
    try {
      message = JSON.parse(typeof raw === 'string' ? raw : raw.data);
    } catch {
      return;
    }

    if (message?.event === 'ack') {
      const { ackId, response } = message.payload ?? {};
      const callback = this.acks.get(ackId);
      if (ackId) this.acks.delete(ackId);
      callback?.(response);
      return;
    }

    const set = this.handlers.get(message?.event);
    if (set) for (const handler of set) handler(message?.payload);
  }
}

let active: WorkerTransport | null = null;
export function getWorkerTransport(): MultiplayerTransport {
  if (!active) active = new WorkerTransport();
  return active;
}
