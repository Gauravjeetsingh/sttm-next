import { useEffect, useRef } from 'react';

// Keeps the reader's place across fullscreen (Present) and the page beneath
// it. Verses carry no id in the DOM, so a verse is found by its Gurmukhi line:
// there is one per verse, in the same order in the page and in fullscreen.
const VERSE_LINE_SELECTOR = '.sui-gurbani-font';
const PAGE_CONTENT_SELECTOR = '.shabad-content-viewer';
// Bars that stay over the top of the page as it scrolls: the floating settings
// bar on desktop, the shabad header on phones. A verse under them isn't read yet.
// Fullscreen's own top bar borrows the settings bar's class, so it's left out.
const PAGE_TOP_BARS_SELECTOR = '.shabad-settings:not(.present-overlay__topbar), .shabad-header';
// Breathing room left above the verse scrolled to.
const VERSE_TOP_GAP = 12;

/** A verse's index among `count` verses; -1 when there is no place to keep. */
export interface ReadingPlace {
  index: number;
  count: number;
}

const NO_PLACE: ReadingPlace = { index: -1, count: 0 };

const verseLines = (container: ParentNode) =>
  Array.from(container.querySelectorAll<HTMLElement>(VERSE_LINE_SELECTOR));

/** Index of the first verse not yet scrolled past `top`, or -1 if there is none. */
export const topVerseIndex = (container: ParentNode, top: number): number =>
  verseLines(container).findIndex((line) => line.getBoundingClientRect().bottom > top);

const pageTopInset = () =>
  Array.from(document.querySelectorAll(PAGE_TOP_BARS_SELECTOR)).reduce((inset, bar) => {
    const { top, bottom, height } = bar.getBoundingClientRect();
    const isOverTop = height > 0 && top < window.innerHeight / 4;
    return isOverTop ? Math.max(inset, bottom) : inset;
  }, 0);

const pageContent = () => document.querySelector(PAGE_CONTENT_SELECTOR);

const pageTopVerse = (): ReadingPlace => {
  const content = pageContent();
  if (!content) return NO_PLACE;
  return { index: topVerseIndex(content, pageTopInset()), count: verseLines(content).length };
};

/**
 * The verse at the top of the page, kept current while `isReading`. Read it
 * when fullscreen opens rather than measuring then: opening hides the site
 * header (body.fullscreen-view), which moves every verse up the page.
 */
export const usePageReadingPlace = (isReading: boolean) => {
  const place = useRef<ReadingPlace>(NO_PLACE);
  useEffect(() => {
    if (!isReading) return undefined;
    let frame = 0;
    const track = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        place.current = pageTopVerse();
      });
    };
    track();
    window.addEventListener('scroll', track, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', track);
    };
  }, [isReading]);
  return place;
};

/** Scrolls the page so verse `place.index` sits at the top, if the page shows those verses. */
export const scrollPageToVerse = ({ index, count }: ReadingPlace) => {
  const content = pageContent();
  if (!content || index < 0) return;
  const lines = verseLines(content);
  if (lines.length !== count) return;
  const { top } = lines[index].getBoundingClientRect();
  window.scrollTo({ top: window.scrollY + top - pageTopInset() - VERSE_TOP_GAP });
};

/** Scrolls `stage` so its verse `index` sits at the top. */
export const scrollStageToVerse = (stage: HTMLElement, index: number) => {
  const line = verseLines(stage)[index];
  if (!line) return;
  const offset = line.getBoundingClientRect().top - stage.getBoundingClientRect().top;
  stage.scrollTop += offset - VERSE_TOP_GAP;
};
