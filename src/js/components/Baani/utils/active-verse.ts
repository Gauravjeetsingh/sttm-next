import type { GurbaniVerse } from '@/types/shabad';
import { getVerseId } from '@/util';

// The one verse the reader's eye is drawn to (GurbaniVerseList's
// `activeVerse`: accent colour, plus the verse's actions menu). That is the
// highlighted verse when the shabad has one — e.g. a search result or a Pothi
// line opened with `?highlight=` — so the first verse isn't marked as well;
// otherwise the first verse.
export const getActiveVerseId = (
  verses: GurbaniVerse[],
  highlight?: string | number | null,
): number | undefined => {
  if (!verses.length) return undefined;
  const highlightId = highlight == null ? NaN : parseInt(String(highlight), 10);
  const isHighlightShown =
    !Number.isNaN(highlightId) && verses.some((verse) => getVerseId(verse) === highlightId);
  return isHighlightShown ? highlightId : getVerseId(verses[0]);
};
