import { describe, it, expect } from 'vitest';
import { createGame, startGame, submitMove, expireTurn, computeMatchStats, } from '../src/game-state.js';
describe('Game State Machine', () => {
    const dictionary = new Set([
        'CAST', 'FAST', 'FIST', 'FISH', 'DISH', 'DASH', 'BASH', 'BATH', 'MATH',
    ]);
    const p1 = {
        id: 'p1',
        name: 'Alice',
        isHost: true,
        isReady: true,
        isConnected: true,
        isEliminated: false,
        wordsPlayed: 0,
        eliminatedRound: null,
        eliminationReason: null,
    };
    const p2 = {
        id: 'p2',
        name: 'Bob',
        isHost: false,
        isReady: true,
        isConnected: true,
        isEliminated: false,
        wordsPlayed: 0,
        eliminatedRound: null,
        eliminationReason: null,
    };
    it('creates an initialized game in LOBBY phase', () => {
        const game = createGame('room-123', { turnDuration: 30, wordLength: 4 }, [p1, p2]);
        expect(game.id).toBe('room-123');
        expect(game.phase).toBe('LOBBY');
        expect(game.players.length).toBe(2);
        expect(game.config.turnDuration).toBe(30);
        expect(game.config.wordLength).toBe(4);
    });
    it('starts the game with a starting word and initiates player 1 turn', () => {
        const lobby = createGame('room-123', { wordLength: 4 }, [p1, p2]);
        const started = startGame(lobby, 'CAST');
        expect(started.phase).toBe('PLAYING');
        expect(started.currentWord).toBe('CAST');
        expect(started.wordHistory.length).toBe(1);
        expect(started.wordHistory[0].word).toBe('CAST');
        expect(started.activePlayerIds).toEqual(['p1', 'p2']);
        expect(started.currentPlayerIndex).toBe(0);
        expect(started.activePlayerIds[started.currentPlayerIndex]).toBe('p1');
    });
    it('accepts valid move from current player and rotates turn to opponent', () => {
        const lobby = createGame('room-123', { wordLength: 4 }, [p1, p2]);
        const started = startGame(lobby, 'CAST');
        const { state: afterP1, result } = submitMove(started, { playerId: 'p1', word: 'FAST', timestamp: Date.now() }, dictionary);
        expect(result.valid).toBe(true);
        expect(afterP1.currentWord).toBe('FAST');
        expect(afterP1.wordHistory.length).toBe(2);
        expect(afterP1.currentPlayerIndex).toBe(1);
        expect(afterP1.activePlayerIds[afterP1.currentPlayerIndex]).toBe('p2');
        expect(afterP1.players.find(p => p.id === 'p1')?.wordsPlayed).toBe(1);
        // Now p2 plays
        const { state: afterP2, result: resultP2 } = submitMove(afterP1, { playerId: 'p2', word: 'FIST', timestamp: Date.now() }, dictionary);
        expect(resultP2.valid).toBe(true);
        expect(afterP2.currentWord).toBe('FIST');
        expect(afterP2.currentPlayerIndex).toBe(0); // Rotates back to p1
    });
    it('rejects move if not player turn', () => {
        const lobby = createGame('room-123', { wordLength: 4 }, [p1, p2]);
        const started = startGame(lobby, 'CAST');
        const { state, result } = submitMove(started, { playerId: 'p2', word: 'FAST', timestamp: Date.now() }, dictionary);
        expect(result.valid).toBe(false);
        expect(result.reason).toBe('NOT_YOUR_TURN');
        expect(state.currentWord).toBe('CAST'); // Unchanged
    });
    it('eliminates player on timeout and declares other player winner', () => {
        const lobby = createGame('room-123', { wordLength: 4 }, [p1, p2]);
        const started = startGame(lobby, 'CAST');
        // p1 times out
        const afterTimeout = expireTurn(started, 'p1');
        expect(afterTimeout.phase).toBe('GAME_OVER');
        expect(afterTimeout.winner).toBe('p2');
        expect(afterTimeout.players.find(p => p.id === 'p1')?.isEliminated).toBe(true);
        expect(afterTimeout.players.find(p => p.id === 'p1')?.eliminationReason).toBe('TIMEOUT');
    });
    it('computes match stats accurately', () => {
        const lobby = createGame('room-123', { wordLength: 4 }, [p1, p2]);
        const started = startGame(lobby, 'CAST');
        const { state: s1 } = submitMove(started, { playerId: 'p1', word: 'FAST', timestamp: Date.now() }, dictionary);
        const finalState = expireTurn(s1, 'p2');
        const stats = computeMatchStats(finalState);
        expect(stats.winnerId).toBe('p1');
        expect(stats.winnerName).toBe('Alice');
        expect(stats.totalMoves).toBe(1);
        expect(stats.longestChain).toBe(2);
    });
});
//# sourceMappingURL=game-state.test.js.map