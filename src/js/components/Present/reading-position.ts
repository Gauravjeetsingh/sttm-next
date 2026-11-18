// Keeps the reader's place across fullscreen (Present) and the page beneath
// it. Verses carry no id in the DOM, so a verse is found by its Gurmukhi line:
// one per verse, in the same order on the page and in fullscreen. Related
// shabad cards draw Gurbani lines too, so they're left out. A place only
// carries over when both show the same number of verses, so not when
// fullscreen shows a page of verses at a time.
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

const verseLines = (container: ParentNode | null) =>
  container ? Array.from(container.querySelectorAll<HTMLElement>(VERSE_LINE_SELECTOR)) : [];

const pageLines = () => verseLines(document.querySelector(PAGE_CONTENT_SELECTOR));

const pageTop = () =>
  Array.from(document.querySelectorAll(PAGE_TOP_BARS_SELECTOR)).reduce((top, bar) => {
    const { top: barTop, bottom, height } = bar.getBoundingClientRect();
    return height > 0 && barTop < window.innerHeight / 4 ? Math.max(top, bottom) : top;
  }, 0);

const stageTop = (stage: HTMLElement) => stage.getBoundingClientRect().top;

// The first verse not hidden above `top`.
const placeAt = (lines: HTMLElement[], top: number): ReadingPlace => ({
  index: lines.findIndex((line) => line.getBoundingClientRect().bottom > top),
  count: lines.length,
});

// Scrolls `scroller` to put the verse at `place` at `top`.
const scrollToPlace = (
  scroller: Window | HTMLElement,
  lines: HTMLElement[],
  top: number,
  place: ReadingPlace | null,
) => {
  const line = place?.count === lines.length ? lines[place.index] : undefined;
  if (line) scroller.scrollBy(0, line.getBoundingClientRect().top - top - VERSE_TOP_GAP);
};

let pagePlace: ReadingPlace | null = null;

/**
 * Notes the verse at the top of the page. Called just before entering
 * fullscreen, which hides the site header (body.fullscreen-view) and so moves
 * every verse up the page.
 */
export const rememberPageReadingPlace = () => {
  pagePlace = placeAt(pageLines(), pageTop());
};

/** Scrolls fullscreen's stage to the verse noted on entering. */
export const scrollStageToPageReadingPlace = (stage: HTMLElement) => {
  scrollToPlace(stage, verseLines(stage), stageTop(stage), pagePlace);
  pagePlace = null;
};

/** The verse at the top of fullscreen's stage. */
export const stageReadingPlace = (stage: HTMLElement) => placeAt(verseLines(stage), stageTop(stage));

/** Scrolls the page to `place`. */
export const scrollPageToReadingPlace = (place: ReadingPlace) =>
  scrollToPlace(window, pageLines(), pageTop(), place);
