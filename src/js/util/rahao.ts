// The Rahao (ਰਹਾਉ) line is a shabad's central refrain — the line Khalis AI
// grounds an answer in when the supporting search unit is of type `rahao`. The
// backend gives us only the unit type (`full` | `rahao`), not a verse id, so we
// resolve the actual line from the loaded banidb shabad: the Rahao verse is the
// one whose unicode gurmukhi carries the literal ਰਹਾਉ.

const RAHAO_MARK = 'ਰਹਾਉ';

interface VerseLike {
  verseId?: string | number;
  verse?: { unicode?: string };
}

export function isRahaoVerse(verse: VerseLike | undefined | null): boolean {
  return (verse?.verse?.unicode || '').includes(RAHAO_MARK);
}

/** The Rahao verse in a shabad's verse list, or undefined if it has none. */
export function findRahaoVerse<T extends VerseLike>(verses: T[] | undefined): T | undefined {
  return (verses || []).find((verse) => isRahaoVerse(verse));
}

/**
 * The banidb verseId of the shabad's Rahao line, or undefined. Returned in its
 * raw type (usually a number) so it strict-equals the verse's `verseId` in the
 * highlight comparison (Baani compares `v.verseId === highlight`).
 */
export function findRahaoVerseId(
  verses: VerseLike[] | undefined,
): string | number | undefined {
  return findRahaoVerse(verses)?.verseId;
}
