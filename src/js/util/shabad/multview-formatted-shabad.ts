import { IShabad } from '@/types/shabad';
import { getShabadId, getUnicodeVerse, getVerseId } from '../api';

export const multiviewFormattedShabad = (shabad: IShabad) => ({
  verseId: getVerseId(shabad),
  shabadId: getShabadId(shabad),
  verse: getUnicodeVerse(shabad),
  url: `shabad?id=${getShabadId(shabad)}&highlight=${getVerseId(shabad)}`
})