// Picking the one verse that stands for a whole shabad — the line a link
// preview leads with, or the line the Khalis AI chat shows for "explain this
// Shabad" in place of its numeric id. Pure, so both the server (link previews)
// and the client (the chat) use it.
import type { RawVerse } from '@/pages/MyPothi/build-verse-preview';

// A verse carrying its id (for highlight matching) and English translations.
export type PreviewVerse = RawVerse & {
  verseId?: number | string;
  translation?: { en?: Record<string, unknown> };
};

/** The verse's Gurmukhi (unicode). Shabad verses hold it at verse.unicode; bani
 *  verses one level deeper at verse.verse.unicode. */
export function verseGurmukhi(v: PreviewVerse): string {
  return (v.verse?.verse?.unicode ?? v.verse?.unicode ?? v.unicode ?? '').trim();
}

// A verse-count guard for structural labels (Salok, Pauri, …), which — unlike a
// raag/mehla designation — can also appear inside an ordinary verse. Mirrors
// khalis-ai's isHeadingOnlyLine: a bare label line is short.
const MAX_HEADING_WORDS = 8;

/** Whether a line is a raag/mehla heading (sirlekh) or the ੴ mangal rather than
 *  a verse. BaniDB doesn't flag these, so they are detected by signature. */
export function isRaagHeading(gurmukhi: string): boolean {
  if (!gurmukhi) return false;
  // The ੴ mangal, or a raag/author designation: ਮਹਲਾ (mehla), its short form ਮਃ,
  // or ਰਾਗੁ (raag). These tokens effectively never occur in a verse body, so
  // match them anywhere in the line.
  if (gurmukhi.startsWith('ੴ')) return true;
  if (/ਮਹਲਾ|ਮਃ|ਰਾਗੁ/.test(gurmukhi)) return true;
  // Structural labels — ਸਲੋਕੁ (salok), ਪਉੜੀ (pauri), ਛੰਤ (chhant), ਅਸਟਪਦੀ
  // (ashtapadi), ਡਖਣੇ (dakhne) — can appear within a verse, so only treat a
  // short, label-only line as a heading (never a full verse that mentions one).
  const words = gurmukhi.split(/\s+/).filter(Boolean).length;
  return (
    words <= MAX_HEADING_WORDS &&
    /ਸਲੋਕੁ|ਸਲੋਕ|ਪਉੜੀ|ਅਸਟਪਦੀ|ਡਖਣੇ|ਛੰਤ/.test(gurmukhi)
  );
}

/**
 * The verse that stands for the shabad: the highlighted one when there is a
 * highlight, otherwise the first verse that isn't a raag/mehla heading
 * (falling back to the first verse if that's all there is).
 */
export function pickPreviewVerse<V extends PreviewVerse>(
  verses: V[],
  highlightId?: string,
): V | undefined {
  const usable = verses.filter((v) => v?.mangalPosition !== 'above');
  if (!usable.length) return undefined;
  if (highlightId) {
    const hit = usable.find((v) => String(v.verseId) === String(highlightId));
    if (hit) return hit;
  }
  return usable.find((v) => !isRaagHeading(verseGurmukhi(v))) ?? usable[0];
}
