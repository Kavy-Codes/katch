// ============================================================================
// Katch Game Engine — Starting Word Selector
// Curated list of high-connectivity starting words for 3, 4, 5, and 6 letter lengths.
// These words have guaranteed rich transformation graphs in the ENABLE lexicon.
// ============================================================================

export const CURATED_STARTING_WORDS: Record<number, string[]> = {
  3: [
    'CAT', 'BAT', 'HAT', 'MAT', 'PAT', 'RAT', 'SAT', 'COT', 'DOT', 'HOT',
    'LOT', 'NOT', 'POT', 'ROT', 'CAP', 'MAP', 'TAP', 'PAN', 'PIN', 'PEN',
    'TIN', 'WIN', 'BIN', 'BIG', 'BAG', 'BUG', 'RUG', 'MUG', 'PIG', 'DOG',
    'FOG', 'LOG', 'LEG', 'PEG', 'BEG', 'BED', 'RED', 'LED', 'BAD', 'SAD',
    'MAD', 'PAD', 'LAD', 'LID', 'LIP', 'TIP', 'SIP', 'RIP', 'DIP', 'HIP'
  ],
  4: [
    'CAST', 'FAST', 'PAST', 'LAST', 'MAST', 'COST', 'LOST', 'POST', 'HOST',
    'MOST', 'BEST', 'REST', 'NEST', 'TEST', 'WEST', 'PEST', 'BEAT', 'HEAT',
    'MEAT', 'SEAT', 'NEAT', 'BOAT', 'COAT', 'GOAT', 'MOAT', 'BAIT', 'WAIT',
    'LATE', 'GATE', 'HATE', 'MATE', 'DATE', 'FATE', 'RATE', 'LANE', 'PANE',
    'CANE', 'MANE', 'VANE', 'LINE', 'FINE', 'MINE', 'NINE', 'PINE', 'VINE',
    'WINE', 'DINE', 'LIME', 'TIME', 'DIME', 'CORE', 'BORE', 'MORE', 'SORE',
    'TORE', 'WORE', 'CARE', 'BARE', 'DARE', 'FARE', 'HARE', 'MARE', 'RARE',
    'COLD', 'HOLD', 'GOLD', 'FOLD', 'SOLD', 'BOLD', 'TOLD', 'MOLD', 'CORD',
    'CARD', 'HARD', 'WARD', 'YARD', 'BARK', 'DARK', 'MARK', 'PARK', 'LARK',
    'BALL', 'CALL', 'FALL', 'HALL', 'MALL', 'TALL', 'WALL', 'BELL', 'CELL',
    'TELL', 'WELL', 'YELL', 'BILL', 'FILL', 'HILL', 'MILL', 'PILL', 'WILL'
  ],
  5: [
    'CRANE', 'PLANT', 'TRACE', 'SHARE', 'STARE', 'SPARE', 'SNARE', 'GLARE',
    'FLARE', 'SPORE', 'SHORE', 'SCORE', 'STORE', 'CHORE', 'BRAIN', 'TRAIN',
    'DRAIN', 'GRAIN', 'PLAIN', 'STAIN', 'SPAIN', 'CHAIN', 'CHAIR', 'FLAIR',
    'BLEND', 'TREND', 'SPEND', 'BREAD', 'TREAD', 'DREAD', 'SWEAT', 'GREAT',
    'TREAT', 'WHEAT', 'CHEAT', 'HEART', 'SMART', 'START', 'CHART', 'SPARK',
    'SHARK', 'STARK', 'CRACK', 'TRACK', 'BLACK', 'SLACK', 'BRICK', 'TRICK',
    'CLICK', 'FLICK', 'SLICK', 'THICK', 'STICK', 'SHOCK', 'STOCK', 'BLOCK',
    'CLOCK', 'FLOCK', 'SMOKE', 'SPOKE', 'STOKE', 'BROKE', 'SCALE', 'STALE'
  ],
  6: [
    'SPRING', 'STRING', 'STRONG', 'PLANET', 'PLANES', 'CRANES', 'TRAINS',
    'BRAINS', 'STARES', 'SPARES', 'SHARES', 'GLARES', 'FLARES', 'SCORES',
    'STORES', 'SPORES', 'CHORES', 'SHORES', 'CRACKS', 'TRACKS', 'BRICKS',
    'TRICKS', 'STICKS', 'BLOCKS', 'CLOCKS', 'FLOCKS', 'BREADS', 'TREADS',
    'SWEATS', 'TREATS', 'CHEATS', 'HEARTS', 'SMARTS', 'STARTS', 'CHARTS'
  ],
};

/**
 * Selects a high-connectivity starting word for a given length.
 * Uses a random picker from curated set, or falls back to valid dictionary search.
 */
export function selectStartingWord(wordLength: number, customDictionary?: Set<string>): string {
  const list = CURATED_STARTING_WORDS[wordLength];
  if (list && list.length > 0) {
    // If a custom dictionary is provided, ensure word exists in it
    if (customDictionary) {
      const validCurated = list.filter(w => customDictionary.has(w));
      if (validCurated.length > 0) {
        return validCurated[Math.floor(Math.random() * validCurated.length)];
      }
    } else {
      return list[Math.floor(Math.random() * list.length)];
    }
  }

  // Fallback if custom length or no curated match
  if (customDictionary && customDictionary.size > 0) {
    const arr = Array.from(customDictionary);
    return arr[Math.floor(Math.random() * arr.length)];
  }

  return 'CAST';
}
