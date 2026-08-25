import { BANI_LENGTH_COLS } from '../../constants';

interface RawVerse {
  mangalPosition?: string | null;
  verse?: Record<string, unknown>;
  [key: string]: unknown;
}

export const versesToGurbani = (
  // Accepts loosely-typed verse arrays from various API responses; narrowed
  // once to RawVerse here rather than forcing every caller to cast.
  rawVerses: readonly unknown[],
  baniLength?: string | false,
  mangalPosition: string = 'current'
) => {
  const verses = rawVerses as RawVerse[];
  const processedVerses =
    mangalPosition === 'ceremony'
      ? verses
      : verses.filter(
          (v) =>
            v.mangalPosition === mangalPosition || v.mangalPosition === null
        );

  return baniLength
    ? processedVerses
        .map(({ verse, ...v }) => ({
          ...verse,
          ...v,
        }))
        .filter(
          (v) => v[BANI_LENGTH_COLS[baniLength as keyof typeof BANI_LENGTH_COLS]]
        )
    : processedVerses.map(({ verse, ...v }) => ({
        ...verse,
        ...v,
      }));
};
