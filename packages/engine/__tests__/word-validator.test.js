import { describe, it, expect } from 'vitest';
import { validateTransformation, normalizeWord, findChangedIndex, countTransformations, } from '../src/word-validator.js';
describe('Word Validator', () => {
    const dictionary = new Set([
        'CAST', 'FAST', 'FIST', 'FISH', 'DISH', 'DASH', 'BASH', 'BATH', 'MATH',
        'COLD', 'CORD', 'CARD', 'WARD', 'WARM', 'WORM',
        'CAT', 'BAT', 'HAT', 'HOT', 'COT', 'DOT', 'DOG', 'LOG',
    ]);
    it('normalizes words correctly (trims, uppercase, strips punctuation)', () => {
        expect(normalizeWord('  cast  ')).toBe('CAST');
        expect(normalizeWord('f!a#s$t%')).toBe('FAST');
        expect(normalizeWord('Cold')).toBe('COLD');
    });
    it('accepts valid 1-letter change', () => {
        const usedWords = new Set(['CAST']);
        const res = validateTransformation('CAST', 'FAST', usedWords, dictionary);
        expect(res.valid).toBe(true);
        expect(res.changedIndex).toBe(0);
    });
    it('detects middle letter change', () => {
        const usedWords = new Set(['FAST']);
        const res = validateTransformation('FAST', 'FIST', usedWords, dictionary);
        expect(res.valid).toBe(true);
        expect(res.changedIndex).toBe(1);
    });
    it('detects last letter change', () => {
        const usedWords = new Set(['FIST']);
        const res = validateTransformation('FIST', 'FISH', usedWords, dictionary);
        expect(res.valid).toBe(true);
        expect(res.changedIndex).toBe(3);
    });
    it('rejects unchanged word (0 letter changes)', () => {
        const usedWords = new Set();
        const res = validateTransformation('CAST', 'CAST', usedWords, dictionary);
        expect(res.valid).toBe(false);
        expect(res.reason).toBe('NO_CHANGE');
    });
    it('rejects multiple letter changes (2+ changes)', () => {
        const usedWords = new Set(['CAST']);
        const res = validateTransformation('CAST', 'FISH', usedWords, dictionary);
        expect(res.valid).toBe(false);
        expect(res.reason).toBe('TOO_MANY_CHANGES');
    });
    it('rejects wrong word length', () => {
        const usedWords = new Set();
        const res = validateTransformation('CAST', 'CAT', usedWords, dictionary);
        expect(res.valid).toBe(false);
        expect(res.reason).toBe('WRONG_LENGTH');
        const res2 = validateTransformation('CAST', 'CASTS', usedWords, dictionary);
        expect(res2.valid).toBe(false);
        expect(res2.reason).toBe('WRONG_LENGTH');
    });
    it('rejects word already used in the chain', () => {
        const usedWords = new Set(['CAST', 'FAST', 'FIST']);
        const res = validateTransformation('FIST', 'FAST', usedWords, dictionary);
        expect(res.valid).toBe(false);
        expect(res.reason).toBe('WORD_ALREADY_USED');
    });
    it('rejects word not present in dictionary', () => {
        const usedWords = new Set(['CAST']);
        const res = validateTransformation('CAST', 'ZAST', usedWords, dictionary);
        expect(res.valid).toBe(false);
        expect(res.reason).toBe('NOT_IN_DICTIONARY');
    });
    it('correctly calculates changed index', () => {
        expect(findChangedIndex('COLD', 'CORD')).toBe(2);
        expect(findChangedIndex('CORD', 'CARD')).toBe(1);
        expect(findChangedIndex('CARD', 'WARD')).toBe(0);
        expect(findChangedIndex('WARD', 'WARM')).toBe(3);
        expect(findChangedIndex('SAME', 'SAME')).toBe(-1);
        expect(findChangedIndex('COLD', 'WARM')).toBe(-1);
    });
    it('counts available transformations', () => {
        const count = countTransformations('CAST', dictionary);
        expect(count).toBeGreaterThan(0);
    });
});
//# sourceMappingURL=word-validator.test.js.map