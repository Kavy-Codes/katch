// Shared wire protocol between the Worker transport and the room Durable Object.

export interface ClientMessage {
  /** When present, the server replies with an AckMessage carrying this id. */
  id?: string;
  event: string;
  payload?: any;
}

export interface ServerMessage {
  event: string;
  payload?: any;
}

export interface AckMessage {
  ackId: string;
  ok: boolean;
  response?: any;
}

export interface RoomCredentials {
  success: true;
  roomCode: string;
  roomId: string;
  playerId: string;
  sessionToken: string;
  roomState: any;
}

export interface SocketAttachment {
  token: string;
  playerId: string;
}
