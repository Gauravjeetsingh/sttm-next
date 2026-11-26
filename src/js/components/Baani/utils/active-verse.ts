import type { GurbaniVerse } from '@/types/shabad';
import { getVerseId } from '@/util';

// GurbaniVerseList's `activeVerse` (accent colour and bold) for a shabad. With
// no highlight that's the first verse. When a verse is highlighted — e.g. a
// search result or a Pothi line opened with `?highlight=` — the highlight box
// marks it, so no verse is active: the first verse isn't drawn as well, and
// the highlighted one isn't bolded on top of its box.
export const getActiveVerseId = (
  verses: GurbaniVerse[],
  highlight?: string | number | null,
): number | undefined => {
  if (!verses.length) return undefined;
  const highlightId = highlight == null ? NaN : parseInt(String(highlight), 10);
  const isHighlightShown =
    !Number.isNaN(highlightId) && verses.some((verse) => getVerseId(verse) === highlightId);
  return isHighlightShown ? undefined : getVerseId(verses[0]);
};
