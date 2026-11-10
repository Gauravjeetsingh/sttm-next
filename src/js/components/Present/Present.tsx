'use client';

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useAppSelector } from '@/features/store/hooks';
import { usePathname, useSearchParams } from 'next/navigation';
import { PrimaryButton, Icon, Tooltip, cn, Divider } from '@khalisfoundation/sikhi-ui';

import Baani from '@/components/Baani';
import Meta from '@/components/Meta';
import { Meanings, Display, PresenterView } from '@/components/ShabadSettings';
import { ShabadNavArrowLeft, ShabadNavArrowRight } from '@/components/ShabadNavArrows';
import { useShabadContext, useShabadNavigation } from '@/hooks';
import { toggleSettingsPanel, setFullScreenMode } from '@/features/actions';
import { toggleFullScreenMode } from '@/util';
import { ROUTES } from '@/routes';
import { SG_BAANIS_LENGTH_TO_EXISTS_MAP, MAX_PRESENT_VERSES_PER_PAGE } from '@/constants';
import {
  scrollPageToVerse,
  scrollStageToVerse,
  topVerseIndex,
  type ReadingPlace,
} from './reading-position';

// Keys that scroll the stage. Fullscreen opens over a page whose scrolling is
// locked, so they only work while focus is inside the stage.
const SCROLL_KEYS = new Set([' ', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End']);
// Where those keys already mean something else: typing, sliders, menus and
// the popups' own contents.
const KEYS_IN_USE_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [role="slider"], [role="listbox"], [role="menu"], [role="dialog"], [role="tooltip"]';

// Whether a scroll key should go to the stage rather than where focus is: when
// focus has dropped back to the page, or sits on one of fullscreen's buttons
// (after a popup closes) — except Space, which presses a focused button.
const shouldScrollStage = (key: string, stage: HTMLElement) => {
  const focused = document.activeElement;
  if (!SCROLL_KEYS.has(key) || !focused || stage.contains(focused)) return false;
  if (focused === document.body) return true;
  return key !== ' ' && !focused.closest(KEYS_IN_USE_SELECTOR);
};

// How long the top bar / verse counter stay visible after the last mouse
// move or key press, before fading out.
const IDLE_DELAY_MS = 3000;

// Up to this many verses on a page are spread down the full height of the
// screen. Past it a page fills the screen on its own, and the even gaps would
// only pull a verse away from its own translations.
const MAX_SPREAD_VERSES = 2;

// Mirrors Baani's own (unexported) Sundar-Gutka bani-length filter, so the
// verse count/index here always matches what Baani itself renders.
function filterGurbaniOnSgBaaniLength<T extends Record<string, unknown>>(
  gurbani: T[],
  sgBaaniLength: string | null,
): T[] {
  const key = sgBaaniLength
    ? (SG_BAANIS_LENGTH_TO_EXISTS_MAP as Record<string, string>)[sgBaaniLength]
    : undefined;
  return key ? gurbani.filter((verse) => !!verse[key]) : gurbani;
}

// Visible immediately, then hides after IDLE_DELAY_MS of no mouse movement
// or key press; any movement/press shows it again and resets the timer.
function useControlsVisible(active: boolean): boolean {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!active) return undefined;

    let timer: ReturnType<typeof setTimeout>;
    const show = () => {
      setVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => setVisible(false), IDLE_DELAY_MS);
    };

    show();
    window.addEventListener('mousemove', show);
    window.addEventListener('keydown', show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('mousemove', show);
      window.removeEventListener('keydown', show);
    };
  }, [active]);

  return visible;
}

// Fullscreen "present" mode: the whole shabad at once (not one verse at a
// time), arrow-key/footer navigation between adjacent shabads, and an
// auto-hiding top bar (Meanings/Display/Presenter View/All Options). Mounted by
// BaaniPageLayout whenever `fullScreenMode` is on — entering fullscreen (via
// the Actions "Present" button or the floating maximize button) shows the
// shabad currently open.
interface PresentProps {
  /** Where the reader was on the page (usePageReadingPlace); fullscreen opens there. */
  pagePlace?: React.RefObject<ReadingPlace>;
}

export const Present: React.FC<PresentProps> = ({ pagePlace }) => {
  const dispatch = useDispatch();
  const pathname = usePathname() ?? '';
  const searchParams = useSearchParams();
  const shabadId = searchParams.get('id') ?? '';
  const { shabadData } = useShabadContext();
  const isSundarGutkaRoute = pathname.includes(ROUTES.SUNDAR_GUTKA);

  const translationLanguages = useAppSelector((state) => state.translationLanguages);
  const transliterationLanguages = useAppSelector((state) => state.transliterationLanguages);
  const steekLanguages = useAppSelector((state) => state.steekLanguages);
  const englishTranslationLanguages = useAppSelector((state) => state.englishTranslationLanguages);
  const hindiTranslationLanguages = useAppSelector((state) => state.hindiTranslationLanguages);
  const larivaarAssist = useAppSelector((state) => state.larivaarAssist);
  const larivaar = useAppSelector((state) => state.larivaar);
  const unicode = useAppSelector((state) => state.unicode);
  const fontSize = useAppSelector((state) => state.fontSize);
  const lineHeight = useAppSelector((state) => state.lineHeight);
  const transliterationFontSize = useAppSelector((state) => state.transliterationFontSize);
  const translationFontSize = useAppSelector((state) => state.translationFontSize);
  const fontFamily = useAppSelector((state) => state.fontFamily);
  const centerAlignGurbani = useAppSelector((state) => state.centerAlignGurbani);
  const sgBaaniLength = useAppSelector((state) => state.sgBaaniLength);
  const visraams = useAppSelector((state) => state.visraams);
  const visraamStyle = useAppSelector((state) => state.visraamStyle);
  const showSettingsPanel = useAppSelector((state) => state.showSettingsPanel);

  const verses = useMemo(() => {
    const raw = shabadData?.gurbani ?? [];
    return isSundarGutkaRoute ? filterGurbaniOnSgBaaniLength(raw, sgBaaniLength) : raw;
  }, [shabadData?.gurbani, isSundarGutkaRoute, sgBaaniLength]);

  const total = verses.length;

  // 0 (the default) means the whole shabad; anything else pages through it.
  // Capped at the ceiling the settings panel offers, so a value stored before
  // that ceiling came down — or hand-edited into localStorage — can't page more
  // verses at a time than the panel would ever let you ask for. Then guarded
  // against a count larger than this shabad, which would leave a single page
  // carrying every verse and dead arrows on either side.
  const storedVersesPerPage = useAppSelector((state) => state.presentVersesPerPage ?? 0);
  const versesPerPage = Math.min(storedVersesPerPage, MAX_PRESENT_VERSES_PER_PAGE);
  const pageSize = versesPerPage > 0 && versesPerPage < total ? versesPerPage : 0;
  const pageCount = pageSize > 0 ? Math.ceil(total / pageSize) : 1;

  const [page, setPage] = useState(0);
  // Back to the top of the shabad whenever the shabad itself changes (the
  // footer arrows and the arrow keys both move between shabads) or the page
  // size does — the old page index means nothing against a new set of pages.
  // Not on opening, which starts at the reader's place instead (below).
  const pagingKey = `${shabadId}:${pageSize}`;
  const openedPagingKey = useRef<string | null>(null);
  useEffect(() => {
    if (openedPagingKey.current === pagingKey) return;
    openedPagingKey.current = null;
    setPage(0);
  }, [pagingKey]);

  // Clamped rather than trusted: the verse count can shrink under a page that
  // is already open (the Sundar Gutka bani length filters verses out without
  // the shabad changing), which would otherwise leave an empty stage.
  const currentPage = Math.min(page, pageCount - 1);
  const hasPreviousPage = pageSize > 0 && currentPage > 0;
  const hasNextPage = pageSize > 0 && currentPage < pageCount - 1;
  const visibleVerses = useMemo(
    () =>
      pageSize > 0
        ? verses.slice(currentPage * pageSize, currentPage * pageSize + pageSize)
        : verses,
    [verses, currentPage, pageSize],
  );

  // Previous/next SHABAD (not verse) — fullScreenMode is plain redux state,
  // untouched by route changes, so goToPrevious/goToNext (a router.push to
  // the adjacent shabad's id) keeps Present mounted and open across the nav.
  const { hasPrevious, hasNext, goToPrevious, goToNext } = useShabadNavigation(shabadId);

  // Arrow keys move within whatever is being read: pages while the shabad is
  // paged, and the adjacent shabad only when the whole shabad is on screen.
  // They stop at either end of a paged shabad rather than carrying on to the
  // next one — the same reason its Previous/Next Shabad links are dropped, so
  // a presenter can't be moved off the shabad by a stray keypress.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        if (hasPreviousPage) setPage(currentPage - 1);
        else if (pageSize === 0) goToPrevious();
      } else if (e.key === 'ArrowRight') {
        if (hasNextPage) setPage(currentPage + 1);
        else if (pageSize === 0) goToNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToPrevious, goToNext, hasPreviousPage, hasNextPage, currentPage, pageSize]);

  // One or two verses on a page get spread down the full height of the stage
  // rather than sitting as a compact block in the middle of it (see
  // _present.scss). Keyed off what is actually on screen rather than the page
  // size, because the last page of a shabad is often shorter than the rest.
  const isSpread = pageSize > 0 && visibleVerses.length <= MAX_SPREAD_VERSES;

  const controlsVisible = useControlsVisible(total > 0);
  const [openPopup, setOpenPopup] = useState<'meanings' | 'display' | 'presenter' | null>(null);

  // The overlay is fixed over the page, but the page underneath keeps its own
  // height — so the body's scrollbar would still show beside the stage's,
  // scrolling content nobody can see. Locked for exactly as long as the
  // overlay is mounted (styles under body.present-open), rather than tied to
  // the `fullscreen-view` class, which not every path into/out of fullScreenMode
  // sets (the Sync page, a native Esc exit). Skipped while there's nothing to
  // show (the `return null` below) — no overlay, nothing to lock behind.
  const isOpen = !!shabadData && total > 0;
  useEffect(() => {
    if (!isOpen) return undefined;
    document.body.classList.add('present-open');
    return () => document.body.classList.remove('present-open');
  }, [isOpen]);

  const stageRef = useRef<HTMLDivElement>(null);
  const isMultiView = !!shabadData?.isMultiView && !!shabadData.multiViewShabads?.length;

  // Opens at the verse the reader had reached on the page — on its page, when
  // the shabad is paged — and takes keyboard focus, so Page Up/Down and the
  // arrow keys scroll the stage straight away rather than the locked page
  // beneath. Multi View is a stack of shabads with no single place to keep.
  const hasOpened = useRef(false);
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!isOpen || !stage || hasOpened.current) return;
    hasOpened.current = true;
    openedPagingKey.current = pagingKey;
    stage.focus({ preventScroll: true });
    if (isMultiView || !pagePlace?.current) return;
    // Only when the page was showing these same verses.
    const { index, count } = pagePlace.current;
    if (index < 0 || count !== total) return;
    if (pageSize > 0) setPage(Math.floor(index / pageSize));
    else scrollStageToVerse(stage, index);
  }, [isOpen, isMultiView, total, pageSize, pagingKey, pagePlace]);

  // Focus leaves the stage when a popup or the settings panel closes; the next
  // scroll key brings it back before the browser scrolls.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const stage = stageRef.current;
      if (stage && shouldScrollStage(e.key, stage)) stage.focus({ preventScroll: true });
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  // The verse at the top of the stage, kept current as the reader scrolls and
  // pages, so closing fullscreen can leave the page at the same verse.
  const exitPlace = useRef<ReadingPlace>({ index: -1, count: total });
  useEffect(() => {
    const stage = stageRef.current;
    if (!isOpen || !stage || isMultiView) return undefined;
    const track = () => {
      const index = topVerseIndex(stage, stage.getBoundingClientRect().top);
      exitPlace.current = {
        index: index < 0 ? -1 : (pageSize > 0 ? currentPage * pageSize : 0) + index,
        count: total,
      };
    };
    track();
    stage.addEventListener('scroll', track, { passive: true });
    return () => stage.removeEventListener('scroll', track);
  }, [isOpen, isMultiView, currentPage, pageSize, total]);

  // On close, whichever way it happens (exit button, Esc, the shortcut), once
  // the page is back in view.
  useEffect(
    () => () => {
      const place = exitPlace.current;
      requestAnimationFrame(() => scrollPageToVerse(place));
    },
    [],
  );

  // Mirrors the Actions "Present" button's enter path (see
  // ShabadSettings/Actions.tsx) in reverse: drop the redux flag and exit the
  // native Fullscreen API / body class together.
  const handleExit = () => {
    dispatch(setFullScreenMode(false));
    toggleFullScreenMode(false);
  };

  if (!isOpen) return null;

  // Multi View full-screen: render each shabad as its own group (header +
  // divider + verses) instead of one undifferentiated run of verses — which
  // otherwise reads as a single shabad. Bypasses the single-shabad pagination.
  const multiViewShabads = shabadData.multiViewShabads;
  const isMultiViewMode = isMultiView;

  // Shared Baani props for the single-shabad slide and each Multi View group.
  const baniProps = {
    type: shabadData.type,
    splitView: false,
    showFullScreen: false,
    isParagraphMode: false,
    isSundarGutkaRoute,
    isReadingMode: false,
    sgBaaniLength,
    larivaarAssist,
    larivaar,
    unicode,
    fontSize,
    lineHeight,
    fontFamily,
    translationFontSize,
    transliterationFontSize,
    transliterationLanguages,
    translationLanguages,
    englishTranslationLanguages,
    hindiTranslationLanguages,
    steekLanguages,
    visraams,
    visraamStyle,
  };

  return (
    <div className="present-overlay">
      <div
        className={cn(
          // shabad-settings gives the buttons the exact same styling (accent
          // color, open-state background, dark-mode borders, etc.) as the
          // normal (non-fullscreen) settings bar — see _shabad-settings.scss.
          'shabad-settings',
          'present-overlay__topbar',
          controlsVisible && 'present-overlay__topbar--visible',
        )}
      >
        {/* shabad-settings__left: same grouping wrapper as the normal bar,
            so `justify-content: space-between` on the row above (inherited
            from `shabad-settings`) hugs this one group to the left instead
            of spreading the four buttons apart. */}
        <div className="shabad-settings__left">
          <Tooltip
            trigger="click"
            position="bottom-start"
            showClose
            showArrow={false}
            maxWidth={720}
            onOpenChange={(o) => setOpenPopup(o ? 'meanings' : null)}
            content={
              <div className="shabad-settings__popup">
                <Meanings />
              </div>
            }
          >
            <PrimaryButton
              variant="outline"
              size="sm"
              shape="rounded-sm"
              className={openPopup === 'meanings' ? 'shabad-settings__btn--open' : undefined}
              leftIcon={<Icon name="meanings" className="settings-icon--meanings" />}
            >
              Meanings
            </PrimaryButton>
          </Tooltip>

          <Tooltip
            trigger="click"
            position="bottom-start"
            showClose
            showArrow={false}
            maxWidth={560}
            onOpenChange={(o) => setOpenPopup(o ? 'display' : null)}
            content={
              <div className="shabad-settings__popup">
                <Display />
              </div>
            }
          >
            <PrimaryButton
              variant="outline"
              size="sm"
              shape="rounded-sm"
              className={openPopup === 'display' ? 'shabad-settings__btn--open' : undefined}
              leftIcon={<Icon name="font-size" className="settings-icon--display" />}
            >
              Display
            </PrimaryButton>
          </Tooltip>

          {/* Fullscreen-only: how much of the shabad is on screen at a time.
              These controls do nothing outside presenter view, so they get
              their own trigger here rather than a section of Display. */}
          <Tooltip
            trigger="click"
            position="bottom-start"
            showClose
            showArrow={false}
            maxWidth={360}
            onOpenChange={(o) => setOpenPopup(o ? 'presenter' : null)}
            content={
              <div className="shabad-settings__popup">
                <PresenterView />
              </div>
            }
          >
            <PrimaryButton
              variant="outline"
              size="sm"
              shape="rounded-sm"
              className={openPopup === 'presenter' ? 'shabad-settings__btn--open' : undefined}
              leftIcon={<Icon name="maximize" className="sui-icon--base" />}
            >
              Presenter View
            </PrimaryButton>
          </Tooltip>

          <PrimaryButton
            variant="outline"
            size="sm"
            shape="rounded-sm"
            className={showSettingsPanel ? 'shabad-settings__btn--open' : undefined}
            leftIcon={<Icon name="config" className="sui-icon--base" />}
            onClick={() => dispatch(toggleSettingsPanel())}
          >
            All Options
          </PrimaryButton>
        </div>
      </div>

      {/* Outside the topbar (which fades on idle) and pinned to the page's own
          top-right corner, so it's reachable at all times, not just while the
          rest of the controls are visible. */}
      <PrimaryButton
        className="present-overlay__exit"
        variant="secondary"
        mode="icon"
        shape="circle"
        size="sm"
        aria-label="Exit presentation"
        onClick={handleExit}
      >
        <Icon name="x" className="sui-icon--base" />
      </PrimaryButton>

      <div
        ref={stageRef}
        tabIndex={-1}
        className={cn(
          'present-overlay__stage',
          isMultiViewMode && 'present-overlay__stage--multiview',
          // Paged verses sit in the middle of the page — horizontally and
          // vertically — rather than under the topbar with the rest of the
          // screen empty below them. (Multi View is a scrolling stack, never
          // paged.)
          !isMultiViewMode && pageSize > 0 && 'present-overlay__stage--paged',
          !isMultiViewMode && isSpread && 'present-overlay__stage--spread',
        )}
      >
        {isMultiViewMode ? (
          multiViewShabads!.map((shabad, index) => (
            <React.Fragment key={index}>
              {index > 0 && (
                <Divider
                  variant="fade"
                  className="present-overlay__multiview-divider"
                />
              )}
              <Meta
                isArrowsHidden
                isUnicode={unicode}
                info={shabad.info}
                nav={shabad.nav}
                type={shabadData.type}
                translationLanguages={translationLanguages}
                transliterationLanguages={transliterationLanguages}
              />
              <Baani
                {...baniProps}
                gurbani={shabad.verses}
                highlight={undefined}
                // Respect the reader's alignment setting (left stays left).
                centerAlignGurbani={centerAlignGurbani}
              />
            </React.Fragment>
          ))
        ) : (
          <Baani
            {...baniProps}
            gurbani={visibleVerses}
            highlight={undefined}
            // A page of verses is centred whatever the reading-view alignment
            // setting says: it's a slide, not a column of text to read down.
            centerAlignGurbani={pageSize > 0 || centerAlignGurbani}
          />
        )}

        {/* Only when the shabad is paged: the rest of it is off screen, so
            unlike the shabad-to-shabad links below these have to be reachable
            at all times (like the exit button) rather than fading on idle.
            Disabled instead of hidden at either end, so they don't shift. */}
        {!isMultiViewMode && pageSize > 0 && (
          <>
            <PrimaryButton
              className="present-overlay__page-nav present-overlay__page-nav--prev"
              variant="secondary"
              mode="icon"
              shape="circle"
              aria-label="Previous verses"
              disabled={!hasPreviousPage}
              onClick={() => setPage(currentPage - 1)}
            >
              <Icon name="chevron-left" className="sui-icon--base" />
            </PrimaryButton>
            <PrimaryButton
              className="present-overlay__page-nav present-overlay__page-nav--next"
              variant="secondary"
              mode="icon"
              shape="circle"
              aria-label="Next verses"
              disabled={!hasNextPage}
              onClick={() => setPage(currentPage + 1)}
            >
              <Icon name="chevron-right" className="sui-icon--base" />
            </PrimaryButton>
          </>
        )}

        {/* Inline at the end of the shabad's own content (scrolls with it),
            not a floating/fixed bar — reached naturally once you've read to
            the end, rather than hovering over the reading area at all times.
            Only when the whole shabad is on screen: under the end of a page
            they'd read as "next page" and sit alongside the side arrows, which
            already own moving through a paged shabad. The arrow keys stop at
            the paging's ends too, so a paged shabad is never left by accident. */}
        {pageSize === 0 && (
          <div className="present-overlay__nav">
            <ShabadNavArrowLeft
              hasPrevious={hasPrevious}
              onPrevious={goToPrevious}
              previousLabel="Previous Shabad"
            />
            <ShabadNavArrowRight
              hasNext={hasNext}
              onNext={goToNext}
              nextLabel="Next Shabad"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default Present;
