// ============================================================================
// Katch share cards
// Short, copyable result artifacts built to be pasted into WhatsApp, Discord
// or a group chat. They show the run without forcing anyone to install.
// ============================================================================

const TILE = '🟧';
const SITE = 'https://katch.puto.me/';

export function duelShareText(options: {
  wordLength: number;
  moves: number;
  matchSeconds: number;
  won: boolean;
  mode: string;
}): string {
  const { wordLength, moves, matchSeconds, won, mode } = options;
  const tiles = TILE.repeat(Math.max(3, Math.min(12, wordLength)));
  const result = won ? 'won the duel' : 'went down swinging';
  return [
    'KATCH — word battle',
    `${tiles} ${moves} swaps · ${matchSeconds}s · ${result}`,
    `${mode} mode. Think you can outlast me? ${SITE}`,
  ].join('\n');
}

export function practiceShareText(streak: number, wordLength: number): string {
  const tiles = TILE.repeat(Math.max(3, Math.min(12, wordLength)));
  return [
    'KATCH — solo practice',
    `${tiles} best chain ${streak}. I kept the clock alive.`,
    `Beat my streak: ${SITE}`,
  ].join('\n');
}

export async function shareText(text: string): Promise<'shared' | 'copied'> {
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title: 'Katch', text, url: SITE });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error;
      // Older engines reject share() for unsupported data. Fall back to copy.
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return 'copied';
  }

  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  document.execCommand('copy');
  area.remove();
  return 'copied';
}
