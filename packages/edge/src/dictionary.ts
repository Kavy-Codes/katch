// ENABLE lexicon, loaded once per isolate from the generated compact module.
// The Set map is module-scoped so every room object in the same isolate shares it.

import { selectStartingWord } from '@katch/engine';
import { WORDLIST } from './generated/dictionary.js';

let cache: Map<number, Set<string>> | null = null;

export function dictionaryFor(length: number): Set<string> {
  if (!cache) {
    cache = new Map();
    for (const raw of WORDLIST.split('\n')) {
      const word = raw.trim().toUpperCase();
      if (word.length < 3 || word.length > 6) continue;
      let set = cache.get(word.length);
      if (!set) {
        set = new Set();
        cache.set(word.length, set);
      }
      set.add(word);
    }
  }
  return cache.get(length) ?? new Set<string>();
}

export function randomStartingWord(length: number): string {
  return selectStartingWord(length, dictionaryFor(length));
}
