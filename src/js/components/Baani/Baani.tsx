import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { InView } from 'react-intersection-observer';
import { GurbaniVerseList, Icon, useSharedTooltip } from '@sikhi-ui/core';

import BaaniLine from '../BaaniLine';
import Translation from '../Translation';
import Transliteration from '../Transliteration';
import Steek from './Steek';
import HighlightedSearchResult from '../SearchResults/HighlightedResult';
import { MahankoshTooltipContent } from '@/components/MahankoshTooltip';
import { MahankoshContext } from '@/context';

import {
  SHABAD_CONTENT_CLASSNAME,
  PUNJABI_LANGUAGE,
  STEEK_LANGUAGES,
  SG_BAANIS_LENGTH_TO_EXISTS_MAP,
  SPANISH_LANGUAGE,
  HINDI_LANGUAGE,
  ENGLISH_LANGUAGE,
} from '@/constants';

import {
  translationMap,
  englishTranslationMap,
  transliterationMap,
  getVerseId,
  hindiTranslationMap,
  isShowSehajPaathModeRoute,
} from '@/util';

import { getLarivaarAssistColor } from '@/features/selectors';
import { SET_MAHANKOSH_TOOLTIP_ACTIVE } from '@/features/actions';
import { changeAng, prefetchAng } from './utils';
import { useVerseActions } from './use-verse-actions';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normalizeGurbani(gurbani: any[], isParagraphMode: boolean): Record<string | number, any[]> {
  if (isParagraphMode) {
    const grouped: Record<string | number, any[]> = {};
    gurbani.forEach((shabad) => {
      const key = shabad.paragraph || 0;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(shabad);
    });
    return grouped;
  }
  const result: Record<number, any[]> = {};
  gurbani.forEach((v, i) => {
    result[i] = [v];
  });
  return result;
}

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
// Sehaj Paath Mixed View (legacy - uses InView for intersection observing)
// ---------------------------------------------------------------------------

interface SehajPaathMixedViewProps {
  normalizedGurbani: Record<string | number, any[]>;
  source: string;
  history: any;
  ang: number;
  onBaaniLineClick: any;
  isParagraphMode: boolean;
  transliterationLanguages: string[];
  steekLanguages: string[];
  translationLanguages: string[];
  englishTranslationLanguages: string[];
  hindiTranslationLanguages: string[];
  selectedWord: string;
  selectedWordIndex: number;
  selectedLine: number;
  setMahankoshInformation: (info: { selectedWord: string; selectedLine: number; selectedWordIndex: number }) => void;
  highlight: any;
  highlightRef: (node: HTMLElement | null) => void;
  larivaarAssist: boolean;
  larivaar: boolean;
  unicode: boolean;
  fontSize: any;
  lineHeight: any;
  fontFamily: string;
  showFullScreen: boolean;
  visraams: boolean;
  isReadingMode: boolean;
  translationFontSize: any;
  transliterationFontSize: any;
  verseActions: any[];
}

function SehajPaathMixedView({
  normalizedGurbani,
  source,
  history,
  ang,
  onBaaniLineClick,
  isParagraphMode,
  transliterationLanguages,
  steekLanguages,
  translationLanguages,
  englishTranslationLanguages,
  hindiTranslationLanguages,
  selectedWord,
  selectedWordIndex,
  selectedLine,
  setMahankoshInformation,
  highlight,
  highlightRef,
  // Display props
  larivaarAssist,
  larivaar,
  unicode,
  fontSize,
  lineHeight,
  fontFamily,
  showFullScreen,
  visraams,
  isReadingMode,
  translationFontSize,
  transliterationFontSize,
  // Actions
  verseActions,
}: SehajPaathMixedViewProps) {
  const paragraphModeClass = isParagraphMode ? 'paragraph-mode' : '';
  const cls = 'mixed-view-baani';
  const totalParagraphs = Object.keys(normalizedGurbani).length - 1;
  const hasSpanish = translationLanguages.includes('spanish');
  let lineIndex = 0;

  const showSelectionOptions = (e: React.MouseEvent<HTMLElement>) => {
    const currentShare = document.querySelector('.showShare');
    if (currentShare) currentShare.classList.remove('showShare');
    if (window.getSelection().toString()) {
      e.currentTarget.querySelector('.share')?.classList.add('showShare');
    }
  };
  const removeSelection = () => window.getSelection().removeAllRanges();


  return (
    <div className={`${cls} ${paragraphModeClass}`}>
      {Object.entries(normalizedGurbani).map(([idx, shabads]) => {
        const isMiddleParagraph = idx == String(Math.ceil(totalParagraphs / 2));
        const isFirstParagraph = idx == String(totalParagraphs);
        const middleParagraphAttributes = isFirstParagraph
          ? { 'data-middle-paragraph': true, 'data-ang': ang }
          : {};
        const firstParagraphAttributes = isMiddleParagraph
          ? { 'data-first-paragraph': true, 'data-ang': ang }
          : {};
        const highlightVerseId = shabads[0].verseId;
        const Wrapper: any = isMiddleParagraph || isFirstParagraph ? InView : 'div';
        let handleChange: any;
        if (isMiddleParagraph) {
          handleChange = prefetchAng;
        } else if (isFirstParagraph) {
          handleChange = changeAng({ history, source, ang });
        }

        return (
          <Wrapper
            key={idx}
            {...firstParagraphAttributes}
            {...middleParagraphAttributes}
            onChange={handleChange}
            onClick={onBaaniLineClick ? onBaaniLineClick(highlightVerseId) : undefined}
            onMouseUp={isParagraphMode ? undefined : showSelectionOptions}
            onMouseDown={isParagraphMode ? undefined : removeSelection}
            className={`${cls}-wrapper ${paragraphModeClass}`}
          >
            <div className={`${cls}-paragraph ${paragraphModeClass}`}>
              {shabads.map((shabad: any) => {
                lineIndex++;
                const verseId = parseInt(getVerseId(shabad), 10);
                const isHighlighted = highlight === verseId;
                return (
                  <MahankoshContext.Provider
                    key={lineIndex}
                    value={{
                      currentLine: lineIndex,
                      selectedLine,
                      selectedWord,
                      selectedWordIndex,
                      setMahankoshInformation,
                    }}
                  >
                    <div
                      className="line"
                      ref={isHighlighted ? highlightRef : undefined}
                    >
                      <BaaniLine
                        text={shabad.verse}
                        unicode={unicode}
                        shouldHighlight={showFullScreen ? false : isHighlighted}
                        larivaar={larivaar}
                        larivaarAssist={larivaarAssist}
                        fontSize={fontSize}
                        lineHeight={lineHeight}
                        fontFamily={fontFamily}
                        isVisraam={visraams}
                        visraam={shabad.visraam}
                        isReadingMode={isReadingMode}
                      />
                    </div>
                  </MahankoshContext.Provider>
                );
              })}
            </div>
            <div className={`${cls}-transliteration ${paragraphModeClass}`}>
              {transliterationLanguages.map((language) => (
                <div key={language} className={`${cls}-transliteration-${language} ${paragraphModeClass}`}>
                  {shabads.map((shabad: any) => {
                    const text = transliterationMap[language](shabad);
                    if (!text) return null;
                    return (
                      <div key={`${getVerseId(shabad)}-line`} className="line">
                        <Transliteration fontSize={transliterationFontSize} key={getVerseId(shabad) + language}>
                          {text}
                        </Transliteration>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            {/* English */}
            <div className={`${cls}-translation ${paragraphModeClass}`}>
              {englishTranslationLanguages.map((src) => (
                <div key={src} className={`${cls}-translation-${ENGLISH_LANGUAGE} ${paragraphModeClass}`}>
                  {shabads.map((shabad: any) => {
                    const props = Translation.getTranslationProps({ translationMap: englishTranslationMap, language: src, shabad, unicode });
                    if (!props.children && !props.text) return null;
                    return (
                      <div key={`${getVerseId(shabad)}-line`} className="line">
                        <Translation fontSize={translationFontSize} type={src} {...props} />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            {/* Spanish */}
            <div className={`${cls}-translation ${paragraphModeClass}`}>
              {hasSpanish && (
                <div key={SPANISH_LANGUAGE} className={`${cls}-translation-${SPANISH_LANGUAGE} ${paragraphModeClass}`}>
                  {shabads.map((shabad: any) => {
                    const props = Translation.getTranslationProps({ translationMap, language: SPANISH_LANGUAGE, shabad, unicode });
                    if (!props.children && !props.text) return null;
                    return (
                      <div key={`${getVerseId(shabad)}-line`} className="line">
                        <Translation fontSize={translationFontSize} type={SPANISH_LANGUAGE} {...props} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            {/* Steek */}
            <div className={`${cls}-steek ${paragraphModeClass}`}>
              {steekLanguages.map((language) => (
                <div key={language} className={`${cls}-steek-${language} ${paragraphModeClass}`}>
                  {shabads.map((shabad: any) => (
                    <div key={`${getVerseId(shabad)}-line`} className="line">
                      <Steek fontSize={translationFontSize} type={language} shabad={shabad} unicode={unicode} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
            {/* Hindi */}
            <div className={`${cls}-translation ${paragraphModeClass}`}>
              {hindiTranslationLanguages.map((src) => (
                <div key={src} className={`${cls}-translation-${HINDI_LANGUAGE} ${paragraphModeClass}`}>
                  {shabads.map((shabad: any) => {
                    const props = Translation.getTranslationProps({ translationMap: hindiTranslationMap, language: src, shabad, unicode });
                    if (!props.children && !props.text) return null;
                    return (
                      <div key={`${getVerseId(shabad)}-line`} className="line">
                        <Translation fontSize={translationFontSize} type={src} {...props} />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
            {/* Actions */}
            {!isParagraphMode && (
              <div className={`${cls}-actions ${paragraphModeClass}`}>
                {shabads.map((shabad: any) => (
                  <div key={`${getVerseId(shabad)}-line`} className="line">
                    <div className="sui-gurbani-verse-actions">
                      {verseActions.map((action: any) => (
                        <button
                          key={action.label}
                          className="sui-btn sui-btn--ghost sui-btn--icon sui-btn--xs"
                          aria-label={action.label}
                          title={action.label}
                          onClick={(e) => {
                            e.stopPropagation();
                            action.onClick(shabad);
                          }}
                        >
                          <Icon name={action.icon} className="sui-icon--sm" />
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Wrapper>
        );
      })}
      <h4 className="separator">
        {source === 'G' ? 'Ang' : 'Pannaa'} {ang + 1}
      </h4>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Baani Component (functional)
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
    // Sehaj paath specific
    source,
    history,
    ang,
  } = props;

  // Redux state
  const dispatch = useDispatch();
  const isMahankoshTooltipActive = useSelector((state: any) => state.isMahankoshTooltipActive);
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
  const [selectedWord, setSelectedWord] = useState('');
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

  // Normalized for MahankoshTooltip lookup
  const normalizedGurbani = useMemo(
    () => normalizeGurbani(filteredGurbani, isParagraphMode),
    [filteredGurbani, isParagraphMode]
  );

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
  const setMahankoshInformation = useCallback(({ selectedWord, selectedLine, selectedWordIndex }: { selectedWord: string; selectedLine: number; selectedWordIndex: number }) => {
    setSelectedWord(selectedWord);
    setSelectedLine(selectedLine);
    setSelectedWordIndex(selectedWordIndex);
  }, []);

  const clearMahankoshInformation = useCallback(() => {
    setSelectedWord('');
    setSelectedLine(-1);
    setSelectedWordIndex(-1);
  }, []);

  const handleMahankoshWordHover = useCallback(
    (word: string, wordIndex: number, lineIndex: number) => {
      dispatch({ type: SET_MAHANKOSH_TOOLTIP_ACTIVE, payload: false });
      setMahankoshInformation({
        selectedWord: word,
        selectedWordIndex: wordIndex,
        selectedLine: lineIndex,
      });
    },
    [dispatch, setMahankoshInformation]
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

  // Tooltip attrs factory — getAnchorProps provides onClick for positioning
  const mahankoshTooltipAttrs = useCallback(
    (word: string) => getMahankoshAnchorProps(<MahankoshTooltipContent word={word} />),
    [getMahankoshAnchorProps]
  );

  // Render prop for non-larivaar mode (bridges library callback API to HighlightedSearchResult)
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

  // Sehaj paath mode uses legacy InView-based rendering
  if (viewMode === 'mixed' && isSehajPaathMode) {
    return (
      <div
        className={`${SHABAD_CONTENT_CLASSNAME} ${centerAlignGurbani ? ' center-align' : ''}`}
      >
        <SehajPaathMixedView
          normalizedGurbani={normalizedGurbani}
          source={source}
          history={history}
          ang={ang}
          onBaaniLineClick={onBaaniLineClick}
          isParagraphMode={isParagraphMode}
          transliterationLanguages={transliterationLanguages}
          steekLanguages={orderedSteekLanguages}
          translationLanguages={effectiveTranslationLanguages}
          englishTranslationLanguages={sortedEnglishSources}
          hindiTranslationLanguages={sortedHindiSources}
          selectedWord={selectedWord}
          selectedWordIndex={selectedWordIndex}
          selectedLine={selectedLine}
          setMahankoshInformation={setMahankoshInformation}
          highlight={highlight}
          highlightRef={setHighlightRef}
          larivaarAssist={larivaarAssist}
          larivaar={larivaar}
          unicode={unicode}
          fontSize={fontSize}
          lineHeight={lineHeight}
          fontFamily={fontFamily}
          showFullScreen={showFullScreen}
          visraams={visraams}
          isReadingMode={isReadingMode}
          translationFontSize={translationFontSize}
          transliterationFontSize={transliterationFontSize}
          verseActions={verseActions}
        />
        {mahankoshTooltipElement}
      </div>
    );
  }

  // All other view modes use GurbaniVerseList from the library
  return (
    <>
      <GurbaniVerseList
        verses={filteredGurbani}
        highlight={highlight != null ? parseInt(highlight, 10) : undefined}
        activeVerse={filteredGurbani.length > 0 ? getVerseId(filteredGurbani[0]) : undefined}
        viewMode={viewMode}
        unicode={unicode}
        larivaar={larivaar}
        larivaarAssist={larivaarAssist}
        larivaarAssistColor={larivaarAssistColor}
        visraams={visraams}
        visraamStyle={visraamStyle}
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
      {mahankoshTooltipElement}
    </>
  );
};

export default React.memo(Baani);
