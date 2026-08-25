import { BANI_LENGTH_COLS } from '../../constants';

export const versesToGurbani = (
  verses: any[],
  baniLength: any,
  mangalPosition: string = 'current'
) => {
  const processedVerses =
    mangalPosition === 'ceremony'
      ? verses
      : verses.filter(
          (v: any) =>
            v.mangalPosition === mangalPosition || v.mangalPosition === null
        );

  return baniLength
    ? processedVerses
        .map(({ verse, ...v }: any) => ({
          ...verse,
          ...v,
        }))
        .filter((v: any) => v[BANI_LENGTH_COLS[baniLength as keyof typeof BANI_LENGTH_COLS]])
    : processedVerses.map(({ verse, ...v }: any) => ({
        ...verse,
        ...v,
      }));
};
