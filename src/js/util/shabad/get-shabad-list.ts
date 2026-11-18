import { buildApiUrl } from '@sttm/banidb';
import { unicode } from 'anvaad-js';
import { SEARCH_TYPES } from '@/constants';
import type { GurbaniVerse } from '@/types/shabad';
import { toShabadURL } from '../url';
import {
  translationMap,
  getGurmukhiVerse,
  getVerseId,
  getShabadId,
  getUnicodeVerse,
  getSource,
  getSourceId,
  getAng,
  getWriter,
} from '../api/shabad';
import { getHighlightIndices } from '../gurbani';

interface SearchParams {
  type: number;
  source: string;
  writer?: string;
  raag?: string;
  isGurmukhi?: boolean;
  livesearch?: boolean;
}

export interface ShabadListItem {
  pankti: string;
  translation: string;
  query: string;
  url: string;
  highlightIndex: number[];
  verseId: string | number;
  shabadId: string | number;
  verse: string;
  sourceId: string;
  sourceName: string;
  ang: string | number;
  writerName: string;
  /** Raw shabad object for extracting translations/transliterations per user settings */
  raw: GurbaniVerse;
}

export const getShabadList = (q: string, { type, source, writer, raag, isGurmukhi, livesearch = true }: SearchParams): Promise<ShabadListItem[]> => {
  const offset = 1;
  const isSearchTypeRomanizedFirstLetters =
    type === SEARCH_TYPES.ROMANIZED_FIRST_LETTERS_ANYWHERE;

  // The search input renders Unicode, so the query may be Unicode or a
  // Unicode/ASCII mix; the API expects the ASCII (Gurbani font) encoding.
  const asciiQuery = unicode(q, true);
  // If LiveSearch is disabled, then we get all the shabad's information including the verse, translation, etc.
  const apiParams: Record<string, string | number | boolean | undefined> = { q: asciiQuery, type, source, writer, offset, API_URL: process.env.API_URL, livesearch };
  // Add raag parameter if provided and not 'all'
  if (raag && raag !== 'all') {
    apiParams.raag = raag;
  }
  // Add isGurmukhi parameter if provided
  if (isGurmukhi) {
    apiParams.isGurmukhi = 1;
  }

  let url = buildApiUrl(apiParams);
  url = encodeURI(url);

  return new Promise((resolve, reject) => {
    fetch(url)
      .then((response) => response.json())
      .then((data) => {
        const { verses } = data;
        const panktiList: ShabadListItem[] = [];

        for (const shabad of verses) {
          let highlightPankti = getGurmukhiVerse(shabad);
          if (type === 3) {
            highlightPankti = String(translationMap['english'](shabad));
          }
          if (isSearchTypeRomanizedFirstLetters) {
            // Live-search responses omit `transliteration`, so fall back to the
            // gurmukhi verse instead of throwing on `transliteration.en` (which
            // would reject the whole request and hide the suggestions dropdown).
            highlightPankti = shabad.transliteration?.en ?? highlightPankti;
          }

          const highlightIndex = getHighlightIndices(highlightPankti, q, type);

          panktiList.push({
            pankti: getGurmukhiVerse(shabad),
            translation: String(translationMap['english'](shabad)),
            query: q,
            url: toShabadURL({ shabad, q, type, source }),
            highlightIndex,
            verseId: getVerseId(shabad),
            shabadId: getShabadId(shabad),
            verse: getUnicodeVerse(shabad),
            sourceId: shabad.source ? getSourceId(shabad) || '' : '',
            sourceName: shabad.source ? getSource(shabad) || '' : '',
            ang: getAng(shabad) ?? '',
            writerName: shabad.writer ? getWriter(shabad)?.english || '' : '',
            raw: shabad,
          });
        }
        resolve(panktiList);
      })
      .catch(reject);
  });
};
