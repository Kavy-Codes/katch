// ============================================================================
// Katch — post-game word hints
// Finds valid one-letter moves from the word a player got stuck on. Words
// already played in the chain are excluded, including the stuck word itself.
// The lexicon is loaded lazily, only when a hint is actually needed.
// ============================================================================

import { CURATED_STARTING_WORDS } from '@katch/engine';

const LETTER_WEIGHT = 'ETAOINSHRDLCUMWFGYPBVKJXQZ';
let lexicon: Map<number, Set<string>> | null = null;

async function dictionaryFor(length: number): Promise<Set<string>> {
  if (!lexicon) {
    const { WORDLIST } = await import('../generated/hint-dictionary.js');
    lexicon = new Map();
    for (const raw of WORDLIST.split('\n')) {
      const word = raw.trim().toUpperCase();
      if (word.length < 3 || word.length > 6) continue;
      let set = lexicon.get(word.length);
      if (!set) {
        set = new Set();
        lexicon.set(word.length, set);
      }
      set.add(word);
    }
  }
  return lexicon.get(length) ?? new Set<string>();
}

function score(word: string): number {
  let total = 0;
  for (const letter of word) {
    const index = LETTER_WEIGHT.indexOf(letter);
    total += index === -1 ? 0 : LETTER_WEIGHT.length - index;
  }
  return total;
}

export async function findNextWords(
  currentWord: string,
  usedWords: string[],
  limit = 3
): Promise<string[]> {
  const from = currentWord.trim().toUpperCase();
  if (!/^[A-Z]{3,6}$/.test(from)) return [];

  const used = new Set(usedWords.map((word) => word.toUpperCase()));
  used.add(from);

  const lexiconForLength = await dictionaryFor(from.length);
  const found = new Set<string>();

  for (let i = 0; i < from.length; i++) {
    for (let code = 65; code <= 90; code++) {
      if (code === from.charCodeAt(i)) continue;
      const candidate = from.slice(0, i) + String.fromCharCode(code) + from.slice(i + 1);
      if (lexiconForLength.has(candidate) && !used.has(candidate)) found.add(candidate);
    }
  }

  const common = new Set(CURATED_STARTING_WORDS[from.length] ?? []);
  return [...found]
    .sort((a, b) => {
      const aCommon = common.has(a) ? 1 : 0;
      const bCommon = common.has(b) ? 1 : 0;
      return bCommon - aCommon || score(b) - score(a) || a.localeCompare(b);
    })
    .slice(0, limit);
}
