// ============================================================================
// Katch Server — Lexicon & Dictionary Service
// Loads and parses the official ENABLE wordlist into length-partitioned Sets.
// ============================================================================

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { selectStartingWord } from '@katch/engine';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class DictionaryService {
  private wordsByLength: Map<number, Set<string>> = new Map();
  private isLoaded = false;

  constructor(filePath?: string) {
    const resolvedPath = filePath || path.resolve(__dirname, '../data/enable.txt');
    this.loadDictionary(resolvedPath);
  }

  private loadDictionary(filePath: string): void {
    const startTime = Date.now();
    try {
      if (!fs.existsSync(filePath)) {
        console.warn(`[Dictionary] File not found at ${filePath}, using built-in minimal fallback`);
        this.loadFallbackDictionary();
        return;
      }

      const fileContent = fs.readFileSync(filePath, 'utf-8');
      const lines = fileContent.split(/\r?\n/);

      let loadedCount = 0;
      for (const line of lines) {
        const word = line.trim().toUpperCase();
        if (!word || !/^[A-Z]+$/.test(word)) continue;

        const len = word.length;
        if (len >= 3 && len <= 6) {
          if (!this.wordsByLength.has(len)) {
            this.wordsByLength.set(len, new Set());
          }
          this.wordsByLength.get(len)!.add(word);
          loadedCount++;
        }
      }

      this.isLoaded = true;
      const duration = Date.now() - startTime;
      console.log(`[Dictionary] Loaded ${loadedCount} words (lengths 3-6) in ${duration}ms`);
      for (let len = 3; len <= 6; len++) {
        console.log(`[Dictionary] - ${len}-letter words: ${this.wordsByLength.get(len)?.size ?? 0}`);
      }
    } catch (err) {
      console.error('[Dictionary] Error loading dictionary file:', err);
      this.loadFallbackDictionary();
    }
  }

  private loadFallbackDictionary(): void {
    const fallbackWords = [
      'CAT', 'BAT', 'HAT', 'MAT', 'PAT', 'RAT', 'SAT', 'COT', 'DOT', 'HOT',
      'CAST', 'FAST', 'PAST', 'LAST', 'MAST', 'COST', 'LOST', 'POST', 'HOST',
      'BEST', 'REST', 'NEST', 'TEST', 'WEST', 'PEST', 'BEAT', 'HEAT', 'MEAT',
      'CRANE', 'PLANT', 'TRACE', 'SHARE', 'STARE', 'SPARE', 'SNARE', 'GLARE',
      'SPRING', 'STRING', 'STRONG', 'PLANET', 'PLANES', 'CRANES', 'TRAINS'
    ];

    for (const word of fallbackWords) {
      const len = word.length;
      if (!this.wordsByLength.has(len)) {
        this.wordsByLength.set(len, new Set());
      }
      this.wordsByLength.get(len)!.add(word);
    }
    this.isLoaded = true;
  }

  public getDictionaryForLength(length: number): Set<string> {
    return this.wordsByLength.get(length) || new Set();
  }

  public isValidWord(word: string, length?: number): boolean {
    const normalized = word.trim().toUpperCase();
    const len = length ?? normalized.length;
    const set = this.wordsByLength.get(len);
    return set ? set.has(normalized) : false;
  }

  public getRandomStartingWord(length: number): string {
    const dict = this.getDictionaryForLength(length);
    return selectStartingWord(length, dict);
  }

  public isReady(): boolean {
    return this.isLoaded;
  }
}
