// A verse's position in a bani / ceremony, shared with the desktop: 1-based,
// counting only real verse rows. The web and desktop number the same rows in
// the same order, but their verse ids live in different spaces, so the
// position is how each side tells the other which verse is showing. The web
// also shows description-only rows the desktop doesn't have (Anand Karaj's
// section labels, `isDescription`), so those aren't counted.

interface PositionedVerse {
  verseId: number;
  isDescription?: boolean;
}

const isCounted = (verse: PositionedVerse) => !verse.isDescription;

/** The position of the row at `index`, or undefined for a description row. */
export const positionOf = (verses: PositionedVerse[], index: number): number | undefined => {
  if (index < 0 || index >= verses.length || !isCounted(verses[index])) return undefined;
  return verses.slice(0, index + 1).filter(isCounted).length;
};

/** The verseId of the row at `position`, or undefined when there's none. */
export const verseAtPosition = (
  verses: PositionedVerse[],
  position: number | undefined,
): number | undefined => {
  if (!position || position < 1) return undefined;
  return verses.filter(isCounted)[position - 1]?.verseId;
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
