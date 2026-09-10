import { GurbaniVerse } from '@/types/shabad';
import { getShabadId, getUnicodeVerse, getVerseId } from '../api';

export const multiviewFormattedShabad = (shabad: GurbaniVerse) => ({
  verseId: getVerseId(shabad),
  shabadId: getShabadId(shabad),
  verse: getUnicodeVerse(shabad),
  url: `shabad?id=${getShabadId(shabad)}&highlight=${getVerseId(shabad)}`
})