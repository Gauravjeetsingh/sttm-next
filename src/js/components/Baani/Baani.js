import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { InView } from 'react-intersection-observer';
import { GurbaniVerseList } from '@sikhi-ui/core';

import Actions from '../BaaniLineActions';
import BaaniLine from '../BaaniLine';
import Translation from '../Translation';
import Transliteration from '../Transliteration';
import Steek from './Steek';
import HighlightedSearchResult from '../SearchResults/HighlightedResult';
import { MahankoshTooltip } from '@/components/MahankoshTooltip';
import { getMahankoshTooltipAttributes } from '@/components/MahankoshTooltip/util';
import { MahankoshContext } from '@/context';

import {
  TEXTS,
  SHABAD_CONTENT_CLASSNAME,
  PUNJABI_LANGUAGE,
  STEEK_LANGUAGES,
  SG_BAANIS_LENGTH_TO_EXISTS_MAP,
  SPANISH_LANGUAGE,
  HINDI_LANGUAGE,
  ENGLISH_LANGUAGE,
} from '@/constants';

import {
  clickEvent,
  ACTIONS,
  translationMap,
  englishTranslationMap,
  transliterationMap,
  getVerseId,
  copyToClipboard,
  showToast,
  shortenURL,
  steekMap,
  hindiTranslationMap,
  isShowSehajPaathModeRoute,
} from '@/util';

import { getLarivaarAssistColor } from '@/features/selectors';
import { SET_MAHANKOSH_TOOLTIP_ACTIVE, setGurbaniVerses, setModalOpen } from '@/features/actions';
import { useFavourite, useGetUser } from '@/hooks';
import { changeAng, prefetchAng } from './utils';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function normalizeGurbani(gurbani, isParagraphMode) {
  if (isParagraphMode) {
    const grouped = {};
    gurbani.forEach((shabad) => {
      const key = shabad.paragraph || 0;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(shabad);
    });
    return grouped;
  }
  const result = {};
  gurbani.forEach((v, i) => {
    result[i] = [v];
  });
  return result;
}

function filterGurbaniOnSgBaaniLength(gurbani, sgBaaniLength) {
  const key = SG_BAANIS_LENGTH_TO_EXISTS_MAP[sgBaaniLength];
  return gurbani.filter((c) => !!c[key]);
}

function getOrderedSteekLanguages(selected) {
  return STEEK_LANGUAGES.filter((l) => selected.some((sL) => sL === l));
}

function getEffectiveTranslationLanguages(translationLanguages, steekLanguages) {
  return steekLanguages.length
    ? translationLanguages.filter((l) => l !== PUNJABI_LANGUAGE)
    : translationLanguages;
}

// ---------------------------------------------------------------------------
// Sehaj Paath Mixed View (legacy - uses InView for intersection observing)
// ---------------------------------------------------------------------------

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
  type,
  // Sharing
  getShareLine,
  // Favourite
  disabledActions: disabledActionsProp,
  isFavourite,
  onFavouriteClick,
}) {
  const paragraphModeClass = isParagraphMode ? 'paragraph-mode' : '';
  const cls = 'mixed-view-baani';
  const totalParagraphs = Object.keys(normalizedGurbani).length - 1;
  const hasSpanish = translationLanguages.includes('spanish');
  let lineIndex = 0;

  const showSelectionOptions = (e) => {
    const currentShare = document.querySelector('.showShare');
    if (currentShare) currentShare.classList.remove('showShare');
    if (window.getSelection().toString()) {
      e.currentTarget.querySelector('.share')?.classList.add('showShare');
    }
  };
  const removeSelection = () => window.getSelection().removeAllRanges();

  const onCopyClick = (shabad) => () =>
    copyToClipboard(getShareLine(shabad))
      .then(() => showToast(TEXTS.GURBAANI_COPIED))
      .then(() => clickEvent({ action: ACTIONS.LINE_SHARER, label: 'copy-line' }))
      .catch(() => showToast(TEXTS.COPY_FAILURE));

  const onFacebookClick = (shabad) => () => {
    clickEvent({ action: ACTIONS.LINE_SHARER, label: 'facebook' });
    const text = getShareLine(shabad) + '\n#sttm';
    window.open(
      `https://www.facebook.com/sharer/sharer.php?t=${encodeURIComponent(text)}&u=${encodeURIComponent(shortenURL())}`,
      '_blank',
      'noreferrer noopener'
    );
  };

  return (
    <div className={`${cls} ${paragraphModeClass}`}>
      {Object.entries(normalizedGurbani).map(([idx, shabads]) => {
        const isMiddleParagraph = idx == Math.ceil(totalParagraphs / 2);
        const isFirstParagraph = idx == totalParagraphs;
        const middleParagraphAttributes = isFirstParagraph
          ? { 'data-middle-paragraph': true, 'data-ang': ang }
          : {};
        const firstParagraphAttributes = isMiddleParagraph
          ? { 'data-first-paragraph': true, 'data-ang': ang }
          : {};
        const highlightVerseId = shabads[0].verseId;
        const Wrapper = isMiddleParagraph || isFirstParagraph ? InView : 'div';
        let handleChange;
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
              {shabads.map((shabad) => {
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
                  {shabads.map((shabad) => {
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
                  {shabads.map((shabad) => {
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
                  {shabads.map((shabad) => {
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
                  {shabads.map((shabad) => (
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
                  {shabads.map((shabad) => {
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
                {shabads.map((shabad) => (
                  <div key={`${getVerseId(shabad)}-line`} className="line">
                    <Actions
                      disabledActions={disabledActionsProp}
                      shabad={shabad}
                      isFavourite={isFavourite}
                      onFavouriteClick={onFavouriteClick}
                      onFacebookClick={onFacebookClick(shabad)}
                      onCopyClick={onCopyClick(shabad)}
                    />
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

const Baani = (props) => {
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
  const isMahankoshTooltipActive = useSelector((state) => state.isMahankoshTooltipActive);
  const isMahaanKoshTooltipEnabled = useSelector((state) => state.mahaanKoshTooltip);
  const larivaarAssistColor = useSelector(getLarivaarAssistColor);
  const isDarkMode = useSelector((state) => state.darkMode);

  // Favourite
  const { user } = useGetUser();
  const highlightedShabad = useMemo(() => {
    if (!gurbani?.length) return null;
    return highlight
      ? gurbani.find((v) => v.verseId === highlight) ?? gurbani[0]
      : gurbani[0];
  }, [gurbani, highlight]);
  const { isFavourite, removeFavourite } = useFavourite(
    highlightedShabad ? Number(highlightedShabad.shabadid || highlightedShabad.shabadId) : undefined
  );
  const isUserFavourite = user && isFavourite;

  const handleFavouriteClick = useCallback(() => {
    if (!highlightedShabad) return;
    const shabadId = Number(highlightedShabad.shabadid || highlightedShabad.shabadId);
    if (isUserFavourite) {
      removeFavourite.mutate(shabadId);
    } else {
      dispatch(setGurbaniVerses(gurbani));
      dispatch(setModalOpen('addFavoriteShabad'));
    }
  }, [highlightedShabad, isUserFavourite, removeFavourite, dispatch, gurbani]);

  // Mahankosh state
  const [selectedWord, setSelectedWord] = useState('');
  const [selectedWordIndex, setSelectedWordIndex] = useState(-1);
  const [selectedLine, setSelectedLine] = useState(-1);

  // Highlight ref for scroll
  const highlightRef = useRef(null);

  const scrollToHighlight = useCallback(() => {
    if (highlightRef.current) {
      const { top } = highlightRef.current.getBoundingClientRect();
      requestAnimationFrame(() => window.scrollTo(0, window.scrollY + top));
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
  const setMahankoshInformation = useCallback(({ selectedWord, selectedLine, selectedWordIndex }) => {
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
    (word, wordIndex, lineIndex) => {
      dispatch({ type: SET_MAHANKOSH_TOOLTIP_ACTIVE, payload: false });
      setMahankoshInformation({
        selectedWord: word,
        selectedWordIndex: wordIndex,
        selectedLine: lineIndex,
      });
    },
    [dispatch, setMahankoshInformation]
  );

  const handleMahankoshWordClick = useCallback(() => {
    dispatch({ type: SET_MAHANKOSH_TOOLTIP_ACTIVE, payload: true });
  }, [dispatch]);

  const handleMahankoshWordLeave = useCallback(() => {
    dispatch({ type: SET_MAHANKOSH_TOOLTIP_ACTIVE, payload: false });
  }, [dispatch]);

  // Share line builder
  const getShareLine = useCallback(
    (shabad) => {
      return [
        shabad.verse.unicode,
        ...transliterationLanguages.map((lang) => transliterationMap[lang](shabad)),
        ...translationLanguages.map((lang) => translationMap[lang](shabad)),
        ...steekLanguages.map((lang) => steekMap[lang](shabad)),
      ].join('\n');
    },
    [transliterationLanguages, translationLanguages, steekLanguages]
  );

  // Actions render prop for GurbaniVerseList
  const disabledActions = useMemo(() => {
    const disabled = ['ang', 'hukamnama'].includes(type)
      ? ['tweet']
      : ['openShabad', 'tweet'];
    if (!user) disabled.push('favourite');
    return disabled;
  }, [type, user]);

  const renderActions = useCallback(
    (verse) => {
      const onCopyClick = () =>
        copyToClipboard(getShareLine(verse))
          .then(() => showToast(TEXTS.GURBAANI_COPIED))
          .then(() => clickEvent({ action: ACTIONS.LINE_SHARER, label: 'copy-line' }))
          .catch(() => showToast(TEXTS.COPY_FAILURE));

      const onFacebookClick = () => {
        clickEvent({ action: ACTIONS.LINE_SHARER, label: 'facebook' });
        const text = getShareLine(verse) + '\n#sttm';
        window.open(
          `https://www.facebook.com/sharer/sharer.php?t=${encodeURIComponent(text)}&u=${encodeURIComponent(shortenURL())}`,
          '_blank',
          'noreferrer noopener'
        );
      };

      return (
        <Actions
          disabledActions={disabledActions}
          shabad={verse}
          isFavourite={isUserFavourite}
          onFavouriteClick={handleFavouriteClick}
          onFacebookClick={onFacebookClick}
          onCopyClick={onCopyClick}
        />
      );
    },
    [disabledActions, getShareLine, isUserFavourite, handleFavouriteClick]
  );

  // Highlight ref callback
  const setHighlightRef = useCallback(
    (node) => {
      highlightRef.current = node;
    },
    []
  );

  // Mahankosh tooltip data
  const gurbaniLineInfo = normalizedGurbani[selectedLine - 1];

  // Tooltip attrs factory
  const mahankoshTooltipAttrs = useCallback(
    (content) => getMahankoshTooltipAttributes({ isDarkMode, content }),
    [isDarkMode]
  );

  // Render prop for non-larivaar mode (bridges library callback API to HighlightedSearchResult)
  const renderPlainText = useCallback(
    ({ children, highlightIndex, visraams, mahankoshIndex, onWordHover, onWordClick, onWordLeave, enableMahankoshTooltip }) => (
      <HighlightedSearchResult
        highlightIndex={highlightIndex}
        visraams={visraams}
        mahankoshIndex={mahankoshIndex}
        isShowMahankoshTooltip={enableMahankoshTooltip}
        onMouseEnter={onWordHover}
        onClick={onWordClick}
        onMouseLeave={onWordLeave}
      >
        {children}
      </HighlightedSearchResult>
    ),
    []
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
          type={type}
          getShareLine={getShareLine}
          disabledActions={disabledActions}
          isFavourite={isUserFavourite}
          onFavouriteClick={handleFavouriteClick}
        />
        {selectedWord && gurbaniLineInfo && selectedWordIndex > -1 && (
          <MahankoshTooltip
            isTooltipOpen={isMahankoshTooltipActive}
            clearMahankoshInformation={clearMahankoshInformation}
            tooltipId="mahankoshTooltipHighlightSearchResult"
            gurbaniWord={selectedWord}
            gurbaniLineInfo={gurbaniLineInfo}
            wordIndex={selectedWordIndex}
          />
        )}
      </div>
    );
  }

  // All other view modes use GurbaniVerseList from the library
  return (
    <>
      <GurbaniVerseList
        verses={filteredGurbani}
        highlight={highlight != null ? parseInt(highlight, 10) : undefined}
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
        renderActions={renderActions}
        renderPlainText={renderPlainText}
        onVerseClick={
          onBaaniLineClick
            ? (verseId) => onBaaniLineClick(verseId)()
            : undefined
        }
        highlightRef={setHighlightRef}
      />
      {selectedWord && gurbaniLineInfo && selectedWordIndex > -1 && (
        <MahankoshTooltip
          isTooltipOpen={isMahankoshTooltipActive}
          clearMahankoshInformation={clearMahankoshInformation}
          tooltipId="mahankoshTooltipHighlightSearchResult"
          gurbaniWord={selectedWord}
          gurbaniLineInfo={gurbaniLineInfo}
          wordIndex={selectedWordIndex}
        />
      )}
    </>
  );
};

export default React.memo(Baani);
