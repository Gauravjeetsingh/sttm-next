// Keeps the reader's place across fullscreen (Present) and the page beneath
// it. Verses carry no id in the DOM, so a verse is found by its Gurmukhi line:
// one per verse, in the same order on the page and in fullscreen. Related
// shabad cards draw Gurbani lines too, so they're left out.
const VERSE_LINE_SELECTOR = '.sui-gurbani-display:not(.related-shabads *)';
const PAGE_CONTENT_SELECTOR = '.shabad-content-viewer';
// Bars that stay over the top of the page: the floating settings bar on
// desktop, the shabad header on phones. Fullscreen's own top bar borrows the
// settings bar's class, so it's left out.
const PAGE_TOP_BARS_SELECTOR = '.shabad-settings:not(.present-overlay__topbar), .shabad-header';
// Breathing room left above the verse scrolled to.
const VERSE_TOP_GAP = 12;

/** A verse's index among `count` verses. */
interface ReadingPlace {
  index: number;
  count: number;
}

const verseLines = (container: ParentNode) =>
  Array.from(container.querySelectorAll<HTMLElement>(VERSE_LINE_SELECTOR));

const topVerseIndex = (container: ParentNode, top: number) =>
  verseLines(container).findIndex((line) => line.getBoundingClientRect().bottom > top);

const pageTopInset = () =>
  Array.from(document.querySelectorAll(PAGE_TOP_BARS_SELECTOR)).reduce((inset, bar) => {
    const { top, bottom, height } = bar.getBoundingClientRect();
    return height > 0 && top < window.innerHeight / 4 ? Math.max(inset, bottom) : inset;
  }, 0);

const pageContent = () => document.querySelector(PAGE_CONTENT_SELECTOR);

let pagePlace: ReadingPlace | null = null;

/**
 * Notes the verse at the top of the page. Called just before entering
 * fullscreen, which hides the site header (body.fullscreen-view) and so moves
 * every verse up the page.
 */
export const rememberPageReadingPlace = () => {
  const content = pageContent();
  pagePlace = content
    ? { index: topVerseIndex(content, pageTopInset()), count: verseLines(content).length }
    : null;
};

/** The verse noted on entering fullscreen, if the page showed `count` verses. */
export const takePageReadingPlace = (count: number): number => {
  const place = pagePlace;
  pagePlace = null;
  return place && place.count === count ? place.index : -1;
};

/** The verse at the top of fullscreen's stage, or -1 if none. */
export const stageTopVerseIndex = (stage: HTMLElement) =>
  topVerseIndex(stage, stage.getBoundingClientRect().top);

/** Scrolls `stage` so its verse `index` sits at the top. */
export const scrollStageToVerse = (stage: HTMLElement, index: number) => {
  const line = verseLines(stage)[index];
  if (!line) return;
  stage.scrollTop += line.getBoundingClientRect().top - stage.getBoundingClientRect().top - VERSE_TOP_GAP;
};

/** Scrolls the page so verse `index` sits at the top, if the page shows `count` verses. */
export const scrollPageToVerse = (index: number, count: number) => {
  const content = pageContent();
  const lines = content ? verseLines(content) : [];
  if (index < 0 || lines.length !== count) return;
  window.scrollTo({ top: window.scrollY + lines[index].getBoundingClientRect().top - pageTopInset() - VERSE_TOP_GAP });
};
