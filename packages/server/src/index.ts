// ============================================================================
// Katch Server — Main Application Entry Point
// Sets up Express HTTP server and Socket.IO real-time transport.
// ============================================================================

import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { Server as SocketIOServer } from 'socket.io';
import { DictionaryService } from './dictionary.js';
import { RoomManager } from './room-manager.js';
import { GameController } from './game-controller.js';
import { registerSocketHandlers } from './socket-handlers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3001;
const ALLOWED_ORIGINS = new Set([
  process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  'https://katch.puto.me',
  'https://kavy-codes.github.io',
  'http://localhost:5173',
]);

const corsOrigin = (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
  callback(null, !origin || ALLOWED_ORIGINS.has(origin));
};

const app = express();
app.use(cors({ origin: corsOrigin }));
app.use(express.json());

const server = http.createServer(app);

const io = new SocketIOServer(server, {
  cors: { origin: corsOrigin, methods: ['GET', 'POST'] },
  pingInterval: 10000,
  pingTimeout: 5000,
});

// Initialize Services
console.log('[Katch Server] Initializing lexicon dictionary...');
const dictionaryService = new DictionaryService();
const roomManager = new RoomManager();
const gameController = new GameController(io, dictionaryService);

// Socket.IO Connection Listener
io.on('connection', (socket) => {
  registerSocketHandlers(io, socket, roomManager, gameController);
});

// HTTP Endpoints
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    game: 'katch',
    timestamp: Date.now(),
    dictionaryReady: dictionaryService.isReady(),
  });
});

// Serve production client build if exists
const clientDistPath = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientDistPath));
app.get('*', (_req, res, next) => {
  const indexPath = path.join(clientDistPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) next();
  });
});

server.listen(PORT, () => {
  console.log(`[Katch Server] 🎮 Running on http://localhost:${PORT}`);
});
