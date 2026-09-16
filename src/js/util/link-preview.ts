// Server-side helpers for rich link previews (Open Graph / Twitter cards).
// Used by content routes' `generateMetadata` so crawlers (Slack, WhatsApp, X,
// Facebook, iMessage) get a shabad's opening verse + translation instead of the
// generic site defaults. Pure/server-safe — no browser APIs, no client imports.
import type { Metadata } from 'next';
import {
  versesFromResponse,
  buildVersePreview,
  type RawVerse,
} from '@/pages/MyPothi/build-verse-preview';

const SITE = 'https://www.sikhitothemax.org';
// The STTM banner/logo shown as the preview image on every card.
const DEFAULT_OG_IMAGE = '/assets/images/sttm_banner.png';
const API_BASE = process.env.API_URL || 'https://api.banidb.com/v2/';

type SearchParams = Record<string, string | string[] | undefined>;

const firstParam = (v: string | string[] | undefined): string =>
  (Array.isArray(v) ? v[0] : v) ?? '';

// A raw BaniDB verse carries its English translations under translation.en.*
// (bdb = BaniDB canonical, then ms / ssk fallbacks).
type TranslatedVerse = RawVerse & {
  translation?: { en?: Record<string, unknown> };
};

// English translation of the shabad's opening (non-mangal) verse.
function firstEnglish(verses: RawVerse[]): string {
  const v = verses.find((x) => x?.mangalPosition !== 'above') as
    | TranslatedVerse
    | undefined;
  const en = v?.translation?.en;
  if (!en) return '';
  const text = en.bdb ?? en.ms ?? en.ssk ?? Object.values(en)[0];
  return typeof text === 'string' ? text.trim() : '';
}

/**
 * Build shabad-page metadata from the `?id=` search param: title = the opening
 * Gurmukhi line, description = its English translation, image = the STTM logo.
 * Falls back to `{}` (root defaults apply) when there is no id yet — e.g. an
 * Ask-a-question or sync arrival — or if the fetch fails.
 */
export async function shabadMetadata(
  searchParams: SearchParams,
): Promise<Metadata> {
  const id = firstParam(searchParams.id);
  if (!id) return {};

  try {
    const res = await fetch(`${API_BASE}shabads/${encodeURIComponent(id)}`, {
      // Cache per-shabad for a day — the text never changes.
      next: { revalidate: 86400 },
    });
    if (!res.ok) return {};
    const data = await res.json();
    const verses = versesFromResponse(data);
    const gurmukhi = buildVersePreview(verses);
    if (!gurmukhi) return {};

    const firstLine = gurmukhi.split('  ')[0];
    const english = firstEnglish(verses);
    const title = `${firstLine} | SikhiToTheMax`;
    // Lead with the translation (the meaning) so the card reads naturally;
    // fall back to the Gurmukhi preview when no translation is available.
    const description = english || gurmukhi;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        url: `${SITE}/shabad?id=${encodeURIComponent(id)}`,
        images: [DEFAULT_OG_IMAGE],
      },
      twitter: { title, description },
    };
  } catch {
    return {};
  }
}
