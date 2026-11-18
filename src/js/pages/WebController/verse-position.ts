// A verse's position in a bani / ceremony, shared with the desktop: 1-based,
// counting every row. The web and desktop list the same rows in the same
// order (Anand Karaj's English section rows included), but their verse ids
// live in different spaces, so the position is how each side tells the other
// which verse is showing.

interface PositionedVerse {
  verseId: number;
}

/** The position of the row at `index`, or undefined when it's out of range. */
export const positionOf = (verses: PositionedVerse[], index: number): number | undefined =>
  index >= 0 && index < verses.length ? index + 1 : undefined;

/** The verseId of the row at `position`, or undefined when there's none. */
export const verseAtPosition = (
  verses: PositionedVerse[],
  position: number | undefined,
): number | undefined => {
  if (!position || position < 1) return undefined;
  return verses[position - 1]?.verseId;
};

/**
 * The row a desktop message points at: its verseId when that's one of ours,
 * else the row at its position. Undefined when neither matches.
 */
export const resolveVerse = (
  verses: PositionedVerse[],
  verseId: number | undefined,
  position: number | undefined,
): number | undefined =>
  verseId !== undefined && verses.some((v) => v.verseId === verseId)
    ? verseId
    : verseAtPosition(verses, position);
