import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { InView } from 'react-intersection-observer';
import { GurbaniVerseList, useSharedTooltip } from '@sikhi-ui/core';

import HighlightedSearchResult from '../Search/SearchResults/HighlightedResult';
import { MahankoshTooltipContent } from '@/components/MahankoshTooltip';

import {
  PUNJABI_LANGUAGE,
  STEEK_LANGUAGES,
  SG_BAANIS_LENGTH_TO_EXISTS_MAP,
} from '@/constants';

import {
  getVerseId,
  isShowSehajPaathModeRoute,
} from '@/util';

import { getLarivaarAssistColor } from '@/features/selectors';
import { SET_MAHANKOSH_TOOLTIP_ACTIVE } from '@/features/actions';
import { changeAng, prefetchAng } from './utils';
import { useVerseActions } from './use-verse-actions';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function filterGurbaniOnSgBaaniLength(gurbani: any[], sgBaaniLength: any): any[] {
  const key = SG_BAANIS_LENGTH_TO_EXISTS_MAP[sgBaaniLength];
  return gurbani.filter((c) => !!c[key]);
}

function getOrderedSteekLanguages(selected: string[]): string[] {
  return STEEK_LANGUAGES.filter((l: string) => selected.some((sL) => sL === l));
}

function getEffectiveTranslationLanguages(translationLanguages: string[], steekLanguages: string[]): string[] {
  return steekLanguages.length
    ? translationLanguages.filter((l) => l !== PUNJABI_LANGUAGE)
    : translationLanguages;
}

// ---------------------------------------------------------------------------
// Main Baani Component
// ---------------------------------------------------------------------------

interface BaaniProps {
  gurbani: any[];
  type: string;
  highlight: any;
  splitView: boolean;
  showFullScreen: boolean;
  isParagraphMode: boolean;
  isSundarGutkaRoute: boolean;
  isReadingMode: boolean;
  sgBaaniLength: any;
  larivaarAssist: boolean;
  larivaar: boolean;
  unicode: boolean;
  fontSize: any;
  lineHeight: any;
  fontFamily: string;
  translationFontSize: any;
  transliterationFontSize: any;
  centerAlignGurbani: boolean;
  transliterationLanguages: string[];
  translationLanguages: string[];
  englishTranslationLanguages: string[];
  hindiTranslationLanguages: string[];
  steekLanguages: string[];
  visraams: boolean;
  visraamStyle: string;
  isScroll?: boolean;
  onBaaniLineClick?: any;
  source?: string;
  history?: any;
  ang?: number;
}

const Baani: React.FC<BaaniProps> = (props) => {
  const {
    gurbani,
    type,
    highlight,
    splitView,
    showFullScreen,
    isParagraphMode,
    isSundarGutkaRoute,
    isReadingMode,
    sgBaaniLength,
    larivaarAssist,
    larivaar,
    unicode,
    fontSize,
    lineHeight,
    fontFamily,
    translationFontSize,
    transliterationFontSize,
    centerAlignGurbani,
    transliterationLanguages,
    translationLanguages,
    englishTranslationLanguages,
    hindiTranslationLanguages,
    steekLanguages,
    visraams,
    visraamStyle,
    isScroll = true,
    onBaaniLineClick,
    source,
    history,
    ang,
  } = props;

  // Redux state
  const dispatch = useDispatch();
  const isMahaanKoshTooltipEnabled = useSelector((state: any) => state.mahaanKoshTooltip);
  const larivaarAssistColor = useSelector(getLarivaarAssistColor);
  const isDarkMode = useSelector((state: any) => state.darkMode);

  const highlightedShabad = useMemo(() => {
    if (!gurbani?.length) return null;
    return highlight
      ? gurbani.find((v) => v.verseId === highlight) ?? gurbani[0]
      : gurbani[0];
  }, [gurbani, highlight]);

  const { actions: verseActions, menuActions: verseMenuActions } = useVerseActions({
    type,
    gurbani,
    highlightedShabad,
    transliterationLanguages,
    translationLanguages,
    steekLanguages,
  });

  // Mahankosh state
  const [selectedWordIndex, setSelectedWordIndex] = useState(-1);
  const [selectedLine, setSelectedLine] = useState(-1);

  // Highlight ref for scroll
  const highlightRef = useRef<HTMLElement | null>(null);

  const scrollToHighlight = useCallback(() => {
    if (highlightRef.current) {
      requestAnimationFrame(() => {
        const headerOffset = 80;
        const { top } = highlightRef.current!.getBoundingClientRect();
        window.scrollTo({ top: window.scrollY + top - headerOffset, behavior: 'smooth' });
      });
    }
  }, []);

  useEffect(() => {
    if (isScroll) scrollToHighlight();
  }, []);

  useEffect(() => {
    if (isScroll) scrollToHighlight();
  }, [highlight]);

  // Determine view mode
  const isSehajPaathMode = isShowSehajPaathModeRoute(
    typeof window !== 'undefined' ? window.location.pathname : ''
  );

  let viewMode = 'mixed';
  if (showFullScreen) viewMode = 'fullscreen';
  else if (splitView) viewMode = 'split';
  else if (isReadingMode && !isSehajPaathMode) viewMode = 'reading';

  // Filter gurbani
  const filteredGurbani = useMemo(() => {
    return isSundarGutkaRoute
      ? filterGurbaniOnSgBaaniLength(gurbani, sgBaaniLength)
      : gurbani;
  }, [gurbani, isSundarGutkaRoute, sgBaaniLength]);

  // Language lists
  const orderedSteekLanguages = useMemo(
    () => getOrderedSteekLanguages(steekLanguages),
    [steekLanguages]
  );
  const effectiveTranslationLanguages = useMemo(
    () => getEffectiveTranslationLanguages(translationLanguages, orderedSteekLanguages),
    [translationLanguages, orderedSteekLanguages]
  );
  const sortedEnglishSources = useMemo(
    () => [...(englishTranslationLanguages || [])].sort(),
    [englishTranslationLanguages]
  );
  const sortedHindiSources = useMemo(
    () => [...(hindiTranslationLanguages || [])].sort(),
    [hindiTranslationLanguages]
  );

  // Mahankosh callbacks
  const clearMahankoshInformation = useCallback(() => {
    setSelectedLine(-1);
    setSelectedWordIndex(-1);
  }, []);

  const handleMahankoshWordHover = useCallback(
    (word: string, wordIndex: number, lineIndex: number) => {
      dispatch({ type: SET_MAHANKOSH_TOOLTIP_ACTIVE, payload: false });
      setSelectedWordIndex(wordIndex);
      setSelectedLine(lineIndex);
    },
    [dispatch]
  );

  // Shared tooltip for Mahankosh
  const { tooltipElement: mahankoshTooltipElement, getAnchorProps: getMahankoshAnchorProps, isOpen: isMahankoshTooltipOpen, close: closeMahankoshTooltip } = useSharedTooltip({
    position: 'top',
    maxWidth: 400,
    showClose: true,
  });

  // Close tooltip on unmount
  useEffect(() => {
    return () => closeMahankoshTooltip();
  }, [closeMahankoshTooltip]);

  // Clear selected word when tooltip closes
  useEffect(() => {
    if (!isMahankoshTooltipOpen) {
      clearMahankoshInformation();
    }
  }, [isMahankoshTooltipOpen, clearMahankoshInformation]);

  const handleMahankoshWordClick = useCallback(() => {
    dispatch({ type: SET_MAHANKOSH_TOOLTIP_ACTIVE, payload: true });
  }, [dispatch]);

  const handleMahankoshWordLeave = useCallback(() => {
    dispatch({ type: SET_MAHANKOSH_TOOLTIP_ACTIVE, payload: false });
    clearMahankoshInformation();
    closeMahankoshTooltip();
  }, [dispatch, clearMahankoshInformation, closeMahankoshTooltip]);

  // Highlight ref callback — scroll when first set
  const hasScrolled = useRef(false);
  const setHighlightRef = useCallback(
    (node: HTMLElement | null) => {
      highlightRef.current = node;
      if (node && isScroll && !hasScrolled.current) {
        hasScrolled.current = true;
        scrollToHighlight();
      }
    },
    [isScroll, scrollToHighlight]
  );

  // Tooltip attrs factory
  const mahankoshTooltipAttrs = useCallback(
    (word: string) => getMahankoshAnchorProps(<MahankoshTooltipContent word={word} />),
    [getMahankoshAnchorProps]
  );

  // Render prop for non-larivaar mode
  const renderPlainText = useCallback(
    ({ children, highlightIndex, visraams, mahankoshIndex, onWordHover, onWordClick, onWordLeave, enableMahankoshTooltip, selectedWordClassName, activeWordClassName }: any) => (
      <HighlightedSearchResult
        highlightIndex={highlightIndex}
        visraams={visraams}
        mahankoshIndex={mahankoshIndex}
        selectedWordClassName={selectedWordClassName}
        activeWordClassName={activeWordClassName}
        isShowMahankoshTooltip={enableMahankoshTooltip}
        onMouseEnter={onWordHover}
        onClick={onWordClick}
        onMouseLeave={onWordLeave}
        getMahankoshAnchorProps={getMahankoshAnchorProps}
      >
        {children}
      </HighlightedSearchResult>
    ),
    [getMahankoshAnchorProps]
  );

  return (
    <>
      <GurbaniVerseList
        verses={filteredGurbani}
        highlight={highlight != null ? parseInt(highlight, 10) : undefined}
        activeVerse={filteredGurbani.length > 0 ? getVerseId(filteredGurbani[0]) : undefined}
        viewMode={viewMode as any}
        unicode={unicode}
        larivaar={larivaar}
        larivaarAssist={larivaarAssist}
        larivaarAssistColor={larivaarAssistColor}
        visraams={visraams}
        visraamStyle={visraamStyle as any}
        fontSize={fontSize}
        lineHeight={lineHeight}
        fontFamily={fontFamily}
        translationFontSize={translationFontSize}
        transliterationFontSize={transliterationFontSize}
        centerAlign={centerAlignGurbani || showFullScreen}
        isReadingMode={isReadingMode}
        isParagraphMode={isParagraphMode}
        transliterationLanguages={transliterationLanguages}
        translationLanguages={effectiveTranslationLanguages}
        englishTranslationSources={sortedEnglishSources}
        hindiTranslationSources={sortedHindiSources}
        steekLanguages={steekLanguages}
        enableMahankoshTooltip={isMahaanKoshTooltipEnabled}
        mahankosh={{
          onWordHover: handleMahankoshWordHover,
          onWordClick: handleMahankoshWordClick,
          onWordLeave: handleMahankoshWordLeave,
          tooltipAttrs: mahankoshTooltipAttrs,
          selectedLine,
          selectedWordIndex,
          isDarkMode,
        }}
        actions={verseActions}
        menuActions={verseMenuActions}
        renderPlainText={renderPlainText}
        onVerseClick={
          onBaaniLineClick
            ? (verseId: any) => onBaaniLineClick(verseId)()
            : undefined
        }
        highlightRef={setHighlightRef}
      />
      {isSehajPaathMode && source && ang != null && (
        <>
          <InView onChange={prefetchAng}>
            <div data-first-paragraph data-ang={ang} />
          </InView>
          <InView onChange={changeAng({ history, source, ang })}>
            <div data-middle-paragraph data-ang={ang} />
          </InView>
          <h4 className="separator">
            {source === 'G' ? 'Ang' : 'Pannaa'} {ang + 1}
          </h4>
        </>
      )}
      {mahankoshTooltipElement}
    </>
  );
};

export default React.memo(Baani);
