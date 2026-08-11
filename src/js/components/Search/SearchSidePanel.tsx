import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShabadCard, useScrollLock, useMediaQuery, PrimaryButton, Icon } from '@sikhi-ui/core';
import { setSearchTabIndex } from '@/features/search/searchSlice';
import { setSearchPanelOpen } from '@/features/actions';
import { SEARCH_TYPES } from '@/constants';
import { getShabadList, translationMap, transliterationMap } from '@/util';
import { AskKhalisAI } from './AskKhalisAI';
import { KhalisAiTyping } from '@/components/KhalisAiTyping';
import type { Suggestion } from './SearchAutocomplete';
import SearchForm from './SearchForm';
import SearchBarGroup from './SearchBarGroup';
import { useShabadContext } from '@/hooks';
import { aiTurnStageLabel } from '@/hooks/use-khalis-ai-turn';
import { ROUTES } from '@/routes';
import { clickEvent, ACTIONS } from '@/util/analytics';
import {
  DEFAULT_SEARCH_SOURCE,
  DEFAULT_SEARCH_TYPE,
  DEFAULT_SEARCH_WRITER,
  DEFAULT_SEARCH_RAAG,
  DEFAULT_FONT_SIZE,
  DEFAULT_TRANSLATION_FONT_SIZE,
  DEFAULT_TRANSLITERATION_FONT_SIZE,
  CARD_GURBANI_FONT,
  AI_RELATED_GURBANI_FONT_SIZE,
  AI_RELATED_TRANSLATION_FONT_SIZE,
} from '@/constants';

interface SearchSidePanelProps {
  defaultQuery?: string;
}

/**
 * Inner component so we can use hooks inside SearchForm's render prop.
 */
const SidePanelSearchContent: React.FC<{
  searchFormProps: any;
  currentShabadId: string;
  currentHighlight: string;
  showFiltersDefault: boolean;
}> = ({ searchFormProps, currentShabadId, currentHighlight, showFiltersDefault }) => {
  const router = useRouter();
  const { query, type, source, writer, raag, autoDetectGurmukhi } = searchFormProps;

  const larivaar = useSelector((state: any) => state.larivaar);
  const larivaarAssist = useSelector((state: any) => state.larivaarAssist);
  const lineHeight = useSelector((state: any) => state.lineHeight);
  // Result font sizes are fixed (see displayOptions) — not driven by settings.
  const translationLanguages = useSelector((state: any) => state.translationLanguages) || [];
  const transliterationLanguages = useSelector((state: any) => state.transliterationLanguages) || [];

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  // Bumped from the SearchBarGroup onSearch callback — the *only*
  // trigger that fires a fetch after mount. Typing in the search bar
  // no longer auto-searches; user has to hit Enter or click the
  // search button.
  const [searchToken, setSearchToken] = useState(0);

  const isQueryValid = useCallback((q: string) => {
    const t = parseInt(type);
    if (t === SEARCH_TYPES.ROMANIZED) return q.trim().split(' ').length >= 4;
    if (t === SEARCH_TYPES.ANG) return q.length >= 1;
    return q.length >= 2;
  }, [type]);

  // Fire the search exactly once on mount if we already arrived with
  // a query (i.e. the panel opened on a search-originated URL). Uses
  // a ref so it doesn't re-fire when query changes by typing.
  const didInitialFetch = useRef(false);
  useEffect(() => {
    if (didInitialFetch.current) return;
    if (!query || !isQueryValid(query)) return;
    didInitialFetch.current = true;
    setSearchToken((n) => n + 1);
  }, [query, isQueryValid]);

  useEffect(() => {
    // Only fires when searchToken bumps (user submitted). Skip the
    // initial mount tick so we don't fetch on first paint.
    if (searchToken === 0) return;

    if (!query || !isQueryValid(query)) {
      setSuggestions([]);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    getShabadList(query, {
      type: parseInt(type),
      source,
      writer,
      raag,
      isGurmukhi: parseInt(type) === SEARCH_TYPES.AUTO_DETECT && autoDetectGurmukhi,
      livesearch: false,
    })
      .then((results: Suggestion[]) => {
        if (cancelled) return;
        setSuggestions(results);
        setIsLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setSuggestions([]);
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [searchToken]);

  // Library's SearchBar manages filter visibility purely in internal
  // useState (no controlled prop). To keep the toggle button present
  // AND expand filters by default when requested, mount the bar with
  // `enableFilters=true` and click the toggle once after mount.
  const searchBarWrapperRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!showFiltersDefault) return;
    const wrapper = searchBarWrapperRef.current;
    if (!wrapper) return;
    const btn = wrapper.querySelector<HTMLButtonElement>('.sui-search-bar__filter-btn');
    if (btn && btn.getAttribute('aria-expanded') === 'false') {
      btn.click();
    }
  }, [showFiltersDefault]);

  return (
    <>
      <div ref={searchBarWrapperRef}>
        <SearchBarGroup
          {...searchFormProps}
          className="search-side-panel__search-bar"
          wrapperVariant="default"
          enableFilters
          disableDropdown
          // Stay on the shabad page and force a fresh fetch each time
          // the user submits — wrap the existing handleSubmit instead of
          // adding a parallel callback.
          preventNavigation
          handleSubmit={() => {
            searchFormProps.handleSubmit?.();
            setSearchToken((n) => n + 1);
          }}
        />
      </div>
      <div className="search-side-panel__results">
        {isLoading && <p className="search-side-panel__loading">Searching...</p>}
        {!isLoading && suggestions.length === 0 && query && isQueryValid(query) && (
          <p className="search-side-panel__empty">No results found.</p>
        )}
        {suggestions.map((s) => (
          <ShabadCard
            key={s.verseId}
            text={{ unicode: s.verse, gurmukhi: s.pankti }}
            transliterations={transliterationLanguages
              .map((lang: string) => {
                try {
                  const text = transliterationMap[lang]?.(s.raw);
                  return text ? { language: lang, text } : null;
                } catch { return null; }
              })
              .filter(Boolean)}
            translations={translationLanguages
              .map((lang: string) => {
                try {
                  const result = translationMap[lang]?.(s.raw);
                  if (!result) return null;
                  if (lang === 'punjabi') return { language: lang, text: { unicode: result.unicode, gurmukhi: result.gurmukhi } };
                  return { language: lang, text: String(result) };
                } catch { return null; }
              })
              .filter(Boolean)}
            source={s.sourceName || ''}
            ang={s.ang || ''}
            writer={s.writerName || ''}
            isActive={String(s.shabadId) === currentShabadId && String(s.verseId) === currentHighlight}
            onClick={() => { clickEvent({ action: ACTIONS.SIDE_PANEL_RESULT_CLICKED, label: `shabad:${s.shabadId}` }); router.push(s.url); }}
            style={{ cursor: 'pointer' }}
            displayOptions={{
              // Force Unicode text — cards render in Baloo Paaji (a Unicode font),
              // which can't display the ASCII-mapped non-Unicode gurmukhi.
              unicode: true,
              larivaar,
              larivaarAssist,
              // Library reads these as em multipliers. Fixed to the defaults so
              // panel results aren't affected by the reading-view font settings.
              fontSize: DEFAULT_FONT_SIZE / 16,
              // Fixed Baloo Paaji (Unicode) font — independent of the setting.
              fontFamily: CARD_GURBANI_FONT,
              lineHeight,
              translationFontSize: DEFAULT_TRANSLATION_FONT_SIZE / 16,
              transliterationFontSize: DEFAULT_TRANSLITERATION_FONT_SIZE / 16,
            }}
          />
        ))}
      </div>
    </>
  );
};

/**
 * AI Answer Card — shows the rephrased translation from Gurbani Assistant
 */
const AIAnswerCard: React.FC<{ query?: string; hideUntilReady?: boolean }> = ({ query, hideUntilReady }) => {
  const { rephrasedTranslation, setRephrasedTranslation, aiTurn } = useShabadContext();
  const prevQueryRef = useRef(query);

  // Clear stale answer when query changes
  useEffect(() => {
    if (query && prevQueryRef.current !== query) {
      prevQueryRef.current = query;
      setRephrasedTranslation(null);
    }
  }, [query, setRephrasedTranslation]);

  // Show a chat-style "typing" indicator while waiting for the AI answer + results.
  // The live stage label is surfaced only in dev; users just see the dots.
  if (query && (!rephrasedTranslation || hideUntilReady)) {
    return (
      <KhalisAiTyping
        label={process.env.NODE_ENV === 'development' ? aiTurnStageLabel(aiTurn) : undefined}
      />
    );
  }

  if (!rephrasedTranslation) return null;

  return (
    <div className="ai-answer-card">
      {rephrasedTranslation.verse && (
        <p className="ai-answer-card__verse">
          {rephrasedTranslation.verse.unicode || rephrasedTranslation.verse.gurmukhi}
        </p>
      )}
      <p className="ai-answer-card__answer">{rephrasedTranslation.answer}</p>
    </div>
  );
};

/**
 * AI results panel — fetches chatbot results and shows as ShabadCards
 */
interface VerseDetail {
  verseId: string;
  shabadId: string;
  verse?: { unicode: string; gurmukhi: string };
  translation?: { en?: { bdb?: string } };
  source?: { english: string; sourceId: string };
  pageNo?: string;
  writer?: { english: string };
}

const AISidePanelResults: React.FC<{
  query: string;
  source: string;
  currentShabadId: string;
  currentHighlight: string;
  onLoadingChange?: (loading: boolean) => void;
}> = ({ currentShabadId, onLoadingChange }) => {
  const router = useRouter();
  const larivaar = useSelector((state: any) => state.larivaar);
  const larivaarAssist = useSelector((state: any) => state.larivaarAssist);
  const lineHeight = useSelector((state: any) => state.lineHeight);
  // Related shabads come from the shared Khalis AI turn (run once on the shabad
  // page). Ids are banidb ShabadIDs; hydrate each shabad's first verse to render.
  const { aiTurn } = useShabadContext();
  const [results, setResults] = useState<VerseDetail[]>([]);

  const relatedKey = (aiTurn?.relatedShabadIds ?? []).join(',');

  useEffect(() => {
    const ids = aiTurn?.relatedShabadIds ?? [];
    if (ids.length === 0) {
      setResults([]);
      return undefined;
    }
    let cancelled = false;
    onLoadingChange?.(true);
    Promise.all(
      ids.map((id) =>
        fetch(`${process.env.API_URL}shabads/${id}`)
          .then((r) => r.json())
          .then((d: any): VerseDetail | null => {
            const first = d?.verses?.[0];
            if (!first) return null;
            return {
              verseId: String(first.verseId ?? ''),
              shabadId: id,
              verse: {
                unicode: first.verse?.unicode || '',
                gurmukhi: first.verse?.gurmukhi || '',
              },
              translation: { en: { bdb: first.translation?.en?.bdb || '' } },
              source: d.shabadInfo?.source,
              pageNo: first.pageNo,
              writer: d.shabadInfo?.writer,
            };
          })
          .catch(() => null),
      ),
    ).then((cards) => {
      if (cancelled) return;
      setResults(cards.filter((c): c is VerseDetail => c !== null));
      onLoadingChange?.(false);
    });
    return () => {
      cancelled = true;
    };
  }, [relatedKey]);

  if (!aiTurn || aiTurn.status === 'loading' || results.length === 0) {
    return null;
  }

  const filtered = results.filter(
    (verse) => String(verse.shabadId) !== currentShabadId,
  );

  if (filtered.length === 0) return null;

  return (
    <>
      <p className="search-side-panel__other-answers">Related Shabads</p>
      <div className="search-side-panel__results">
        {filtered.map((verse) => (
          <ShabadCard
            key={verse.verseId}
            text={{ unicode: verse.verse?.unicode || '', gurmukhi: verse.verse?.gurmukhi || '' }}
            translations={[{ language: 'english', text: verse.translation?.en?.bdb || '' }]}
            isActive={String(verse.shabadId) === currentShabadId}
            onClick={() => { clickEvent({ action: ACTIONS.SIDE_PANEL_AI_RESULT_CLICKED, label: `shabad:${verse.shabadId}` }); router.push(`${ROUTES.SHABAD}?id=${verse.shabadId}`); }}
            style={{ cursor: 'pointer' }}
            displayOptions={{
              // Force Unicode text — cards render in Baloo Paaji (a Unicode font),
              // which can't display the ASCII-mapped non-Unicode gurmukhi.
              unicode: true,
              larivaar,
              larivaarAssist,
              // Compact sizes for the related list — smaller than the full-size
              // result cards, and independent of the reading-view font settings.
              fontSize: AI_RELATED_GURBANI_FONT_SIZE / 16,
              // Fixed Baloo Paaji (Unicode) font — independent of the setting.
              fontFamily: CARD_GURBANI_FONT,
              lineHeight,
              translationFontSize: AI_RELATED_TRANSLATION_FONT_SIZE / 16,
              transliterationFontSize: DEFAULT_TRANSLITERATION_FONT_SIZE / 16,
            }}
          />
        ))}
      </div>
    </>
  );
};

const SearchSidePanel: React.FC<SearchSidePanelProps> = ({ defaultQuery }) => {
  const isOpen = useSelector((state: { isSearchPanelOpen: boolean }) => state.isSearchPanelOpen);
  const searchTabIndex = useSelector((state: any) => state.search?.searchTabIndex ?? 0);
  const requestFiltersOpenInPanel = useSelector(
    (state: any) => state.search?.requestFiltersOpenInPanel ?? false,
  );
  const searchParams = useSearchParams();
  const currentShabadId = searchParams.get('id') || '';
  const currentHighlight = searchParams.get('highlight') || '';
  const urlType = searchParams.get('type') || '';
  const urlQuery = searchParams.get('q') || '';
  const urlSource = searchParams.get('source') || 'all';
  const isAISearch = parseInt(urlType, 10) === SEARCH_TYPES.ASK_A_QUESTION;
  const [aiResultsLoading, setAiResultsLoading] = useState(true);
  const dispatch = useDispatch();
  // On tablet/mobile the panel is a full-screen overlay (see SCSS @include
  // tablet, max-width 1024px) — lock the page scroll behind it while it's open.
  const isOverlay = useMediaQuery('(max-width: 1024px)');
  useScrollLock(isOpen && isOverlay);

  // Auto-switch to AI tab when coming from AI search
  useEffect(() => {
    if (isAISearch && urlQuery) {
      dispatch(setSearchTabIndex(1));
    }
  }, [isAISearch, urlQuery, dispatch]);

  const tabModifier = searchTabIndex === 1 ? 'search-side-panel--ai' : 'search-side-panel--search';

  return (
    <aside className={`search-side-panel ${tabModifier} ${isOpen ? 'search-side-panel--open' : ''}`}>

      <PrimaryButton
        className="search-side-panel__close"
        variant="default"
        shape="circle"
        mode="icon"
        size="sm"
        aria-label="Close panel"
        onClick={() => dispatch(setSearchPanelOpen(false))}
      >
        <Icon name="panel-left-close" size={18} />
      </PrimaryButton>

      <div className="search-side-panel__clip">
        <div className="search-side-panel__inner">
          <div className="search-side-panel__tab-panel">
            {searchTabIndex === 1 ? (
              <div className="khalis-ai-chat">
                <div className="khalis-ai-chat__conversation">
                  {/* The question the user asked — right-aligned bubble, like a chat. */}
                  {isAISearch && urlQuery && (
                    <div className="khalis-ai-chat__message khalis-ai-chat__message--user">
                      {urlQuery}
                    </div>
                  )}
                  {/* The assistant's answer + related shabads — left-aligned. */}
                  <div className="khalis-ai-chat__message khalis-ai-chat__message--assistant">
                    <AIAnswerCard query={isAISearch ? urlQuery : undefined} hideUntilReady={aiResultsLoading} />
                    {isAISearch && urlQuery && (
                      <AISidePanelResults
                        onLoadingChange={setAiResultsLoading}
                        query={urlQuery}
                        source={urlSource}
                        currentShabadId={currentShabadId}
                        currentHighlight={currentHighlight}
                      />
                    )}
                  </div>
                </div>
                <div className="khalis-ai-chat__composer">
                  <AskKhalisAI
                    wrapperVariant="default"
                    defaultQuery={isAISearch ? urlQuery : ''}
                    defaultSource={urlSource}
                  />
                </div>
              </div>
            ) : (
              <SearchForm
                defaultQuery={!isAISearch && defaultQuery ? defaultQuery : ''}
                defaultSource={DEFAULT_SEARCH_SOURCE}
                defaultType={DEFAULT_SEARCH_TYPE}
                defaultWriter={DEFAULT_SEARCH_WRITER}
                defaultRaag={DEFAULT_SEARCH_RAAG}
              >
                {(searchFormProps: any) => (
                  <SidePanelSearchContent
                    searchFormProps={searchFormProps}
                    currentShabadId={currentShabadId}
                    currentHighlight={currentHighlight}
                    showFiltersDefault={requestFiltersOpenInPanel}
                  />
                )}
              </SearchForm>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
};

export default SearchSidePanel;
