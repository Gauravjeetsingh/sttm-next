import { fromBaniDbApiVerse, type PresenterLine } from '@khalisfoundation/sikhi-ui';

type GurmukhiText = { gurmukhi?: string | null; unicode?: string | null };

/** The fields of a controller verse (a flattened BaniDB API verse) the slide reads. */
interface ControllerApiVerse {
  verseId?: number;
  /** A bani / ceremony line keeps its Gurmukhi here… */
  verse?: GurmukhiText;
  /** …a shabad's verse has it flattened onto itself. */
  gurmukhi?: string | null;
  unicode?: string | null;
  translation?: Parameters<typeof fromBaniDbApiVerse>[0]['translation'];
  visraam?: Parameters<typeof fromBaniDbApiVerse>[0]['visraam'];
  /** Anand Karaj's English section rows (see index.tsx). */
  isDescription?: boolean;
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * A controller verse as a projector line, in Gurbani Akhar like the desktop.
 * English section rows show as the desktop's custom English lines.
 */
export const toPresenterLine = (verse: object): PresenterLine => {
  const v = verse as ControllerApiVerse;
  if (v.isDescription) {
    const title = v.verse?.unicode ?? '';
    const body = String(v.translation?.en?.bdb ?? '');
    return {
      id: v.verseId ?? null,
      english: [title, body].filter(Boolean).map(escapeHtml).join('<br />'),
    };
  }
  return fromBaniDbApiVerse(
    {
      verseId: v.verseId,
      verse: v.verse ?? { gurmukhi: v.gurmukhi, unicode: v.unicode },
      translation: v.translation,
      visraam: v.visraam,
    },
    { unicode: false },
  );
};
