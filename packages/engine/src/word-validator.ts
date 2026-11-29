// ============================================================================
// Katch Game Engine — Word Validator
// Pure functions for validating word transformations.
// No side effects, no state — just validation logic.
// ============================================================================

import type { ValidationResult } from './types.js';

/**
 * Validates a word transformation attempt.
 *
 * Rules:
 * 1. New word must be in the dictionary
 * 2. New word must be the same length as current word
 * 3. Exactly one letter must be different
 * 4. The word must not have been used before in this chain
 *
 * @param currentWord - The current word on the board
 * @param newWord - The proposed new word
 * @param usedWords - Set of words already used in this chain
 * @param dictionary - Set of valid words for the current word length
 * @returns ValidationResult with validity and optional rejection reason
 */
export function validateTransformation(
  currentWord: string,
  newWord: string,
  usedWords: Set<string>,
  dictionary: Set<string>,
): ValidationResult {
  const normalizedCurrent = normalizeWord(currentWord);
  const normalizedNew = normalizeWord(newWord);

  // Check word length matches
  if (normalizedNew.length !== normalizedCurrent.length) {
    return { valid: false, reason: 'WRONG_LENGTH' };
  }

  // Check if the word is unchanged
  if (normalizedNew === normalizedCurrent) {
    return { valid: false, reason: 'NO_CHANGE' };
  }

  // Find changed positions
  const changedPositions: number[] = [];
  for (let i = 0; i < normalizedCurrent.length; i++) {
    if (normalizedCurrent[i] !== normalizedNew[i]) {
      changedPositions.push(i);
    }
  }

  // Must change exactly one letter
  if (changedPositions.length === 0) {
    return { valid: false, reason: 'NO_CHANGE' };
  }
  if (changedPositions.length > 1) {
    return { valid: false, reason: 'TOO_MANY_CHANGES' };
  }

  // Check if word was already used
  if (usedWords.has(normalizedNew)) {
    return { valid: false, reason: 'WORD_ALREADY_USED' };
  }

  // Check if word is in dictionary
  if (!dictionary.has(normalizedNew)) {
    return { valid: false, reason: 'NOT_IN_DICTIONARY' };
  }

  return {
    valid: true,
    changedIndex: changedPositions[0],
  };
}

/**
 * Normalizes a word for comparison: trims, uppercases, strips non-alpha.
 */
export function normalizeWord(word: string): string {
  return word.trim().toUpperCase().replace(/[^A-Z]/g, '');
}

/**
 * Finds the index of the changed letter between two words.
 * Returns -1 if words are identical or differ in more than one position.
 */
export function findChangedIndex(word1: string, word2: string): number {
  if (word1.length !== word2.length) return -1;

  let changedIndex = -1;
  let changes = 0;

  for (let i = 0; i < word1.length; i++) {
    if (word1[i] !== word2[i]) {
      changedIndex = i;
      changes++;
    }
  }

  return changes === 1 ? changedIndex : -1;
}

/**
 * Counts how many valid 1-letter transformations exist for a word.
 * Used to score starting words by "connectivity".
 */
export function countTransformations(
  word: string,
  dictionary: Set<string>,
): number {
  const normalized = normalizeWord(word);
  let count = 0;
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  for (let i = 0; i < normalized.length; i++) {
    for (const letter of alphabet) {
      if (letter === normalized[i]) continue;
      const candidate = normalized.slice(0, i) + letter + normalized.slice(i + 1);
      if (dictionary.has(candidate)) {
        count++;
      }
    }
  }

  return count;
}
