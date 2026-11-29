import { describe, it, expect } from 'vitest';
import { validateConfig, getDisconnectGracePeriod } from '../src/rules.js';
describe('Game Rules', () => {
    it('sanitizes invalid turn duration to nearest valid value', () => {
        const c1 = validateConfig({ turnDuration: 22 });
        expect([15, 30]).toContain(c1.turnDuration);
        const c2 = validateConfig({ turnDuration: 55 });
        expect(c2.turnDuration).toBe(60);
    });
    it('sanitizes invalid word lengths', () => {
        const c1 = validateConfig({ wordLength: 2 });
        expect(c1.wordLength).toBe(3);
        const c2 = validateConfig({ wordLength: 10 });
        expect(c2.wordLength).toBe(6);
    });
    it('forces speed mode to 15s turn duration', () => {
        const config = validateConfig({ mode: 'speed', turnDuration: 45 });
        expect(config.turnDuration).toBe(15);
    });
    it('calculates proper grace period', () => {
        const config = validateConfig({ turnDuration: 30 });
        expect(getDisconnectGracePeriod(config)).toBe(30000);
    });
});
//# sourceMappingURL=rules.test.js.map