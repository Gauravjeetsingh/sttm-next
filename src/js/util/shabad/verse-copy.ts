// Pure helpers for the "copy gurbani with full context" flow.
//
// Two responsibilities live here:
//   1) `buildVerseBlock` — turn a single source verse + the user's
//      display prefs into a copy block, always emitting gurmukhi as
//      native unicode (no font-coupled DOM scraping).
//   2) `findSelectedVerses` — given the live selection range and the
//      DOM root that Baani renders into, return the source-data verses
//      whose blocks the user's selection touches. Handles MixedView /
//      paragraph mode (one or more verses per `.sui-mixed-view-baani-
//      wrapper`) and reading mode (one verse per direct child of the
//      top-level `.sui-mixed-view-baani-paragraph`).
//
// No React, no DOM event registration — those live in the hook layer
// (`useVerseCopyOverride`).

import {
  transliterationMap,
  translationMap,
  englishTranslationMap,
  hindiTranslationMap,
  steekMap,
} from '@/util/api/shabad';
import type { GurbaniVerse } from '@/types/shabad';

export interface VerseBlockOptions {
  translationLanguages: string[];
  transliterationLanguages: string[];
  englishTranslationLanguages: string[];
  hindiTranslationLanguages: string[];
  steekLanguages: string[];
}

// Some map results are plain strings; some are `{unicode, gurmukhi, …}`
// objects (Punjabi translation, BaniDB steek). Always prefer the
// `unicode` subfield, then `gurmukhi`. If neither is present we return
// an empty string rather than letting `Object.prototype.toString` give
// us "[object Object]".
export function readUnicodeField(value: unknown): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object') {
    const v = value as { unicode?: string; gurmukhi?: string };
    return v.unicode ?? v.gurmukhi ?? '';
  }
  return String(value);
}

// Build a single verse's copy block from source data. Output order
// mirrors the library's render order so the copied text reads top-down
// like the on-screen layout.
export function buildVerseBlock(verse: GurbaniVerse, opts: VerseBlockOptions): string {
  if (!verse) return '';
  const lines: string[] = [];

  // 1. Gurmukhi — always native unicode.
  const gurmukhi = verse?.verse?.unicode;
  if (gurmukhi) lines.push(String(gurmukhi));

  // 2. Transliterations (English, Hindi, Shahmukhi, IPA).
  for (const lang of opts.transliterationLanguages) {
    const text = readUnicodeField(transliterationMap[lang]?.(verse));
    if (text) lines.push(text);
  }

  // 3. English translations (each enabled source).
  for (const source of opts.englishTranslationLanguages) {
    const text = readUnicodeField(englishTranslationMap[source]?.(verse));
    if (text) lines.push(text);
  }

  // 4. Spanish translation.
  if (opts.translationLanguages.includes('spanish')) {
    const text = readUnicodeField(translationMap.spanish?.(verse));
    if (text) lines.push(text);
  }

  // 5. Punjabi translation — surfaces when steek is off (the library
  // swallows Punjabi into the steek block when steek is enabled).
  if (opts.translationLanguages.includes('punjabi')) {
    const text = readUnicodeField(translationMap.punjabi?.(verse));
    if (text) lines.push(text);
  }

  // 6. Steek (Punjabi commentary).
  for (const lang of opts.steekLanguages) {
    const text = readUnicodeField(steekMap[lang]?.(verse));
    if (text) lines.push(text);
  }

  // 7. Hindi translations (each enabled source).
  for (const source of opts.hindiTranslationLanguages) {
    const text = readUnicodeField(hindiTranslationMap[source]?.(verse));
    if (text) lines.push(text);
  }

  return lines.filter(Boolean).join('\n');
}

// Walks the live selection inside `root` and returns the source-data
// verses the user's selection touches, in stored order. Caller is
// responsible for feeding the matched verses into `buildVerseBlock`.
export function findSelectedVerses<T>(
  root: HTMLElement,
  range: Range,
  verses: T[],
): T[] {
  const safeIntersects = (el: Element) => {
    try {
      return range.intersectsNode(el);
    } catch {
      // intersectsNode can throw on detached nodes — skip silently.
      return false;
    }
  };

  const matched: T[] = [];
  const wrappers = root.querySelectorAll<HTMLElement>('.sui-mixed-view-baani-wrapper');

  if (wrappers.length > 0) {
    // MixedView (standard + paragraph mode). Each wrapper holds one
    // or more verses; count `.sui-gurbani-line` children of the
    // wrapper's own `.sui-mixed-view-baani-paragraph` so paragraph
    // mode maps correctly.
    let offset = 0;
    for (const wrapper of Array.from(wrappers)) {
      const paragraph = wrapper.querySelector('.sui-mixed-view-baani-paragraph');
      let lineCount = 0;
      if (paragraph) {
        for (const child of Array.from(paragraph.children)) {
          if (child.classList.contains('sui-gurbani-line')) lineCount++;
        }
      }
      if (lineCount === 0) lineCount = 1;
      if (safeIntersects(wrapper)) {
        for (let i = 0; i < lineCount; i++) {
          const verse = verses[offset + i];
          if (verse) matched.push(verse);
        }
      }
      offset += lineCount;
    }
    return matched;
  }

  // Reading mode: each direct child of the top-level
  // `.sui-mixed-view-baani-paragraph` is one verse div. Translations
  // are sibling <p> blocks in Latin/English so we only intervene when
  // the selection sits in the gurmukhi paragraph.
  const paragraph = root.querySelector<HTMLElement>(
    '.sui-mixed-view-baani-paragraph',
  );
  if (!paragraph) return matched;
  const lines = Array.from(paragraph.children) as HTMLElement[];
  for (let i = 0; i < lines.length; i++) {
    if (safeIntersects(lines[i])) {
      const verse = verses[i];
      if (verse) matched.push(verse);
    }
  }
  return matched;
}
