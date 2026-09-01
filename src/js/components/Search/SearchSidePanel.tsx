import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAppSelector } from '@/features/store/hooks';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShabadCard, useScrollLock, useMediaQuery, PrimaryButton, Icon } from '@khalisfoundation/sikhi-ui';
import { setSearchTabIndex } from '@/features/search/searchSlice';
import { setSearchPanelOpen } from '@/features/actions';
import { SEARCH_TYPES } from '@/constants';
import { getShabadList, translationMap, transliterationMap } from '@/util';
import { AskKhalisAI } from './AskKhalisAI';
import { KhalisAiTyping } from '@/components/KhalisAiTyping';
import type { ShabadListItem as Suggestion } from '@/util/shabad/get-shabad-list';
import SearchForm from './SearchForm';
import SearchBarGroup from './SearchBarGroup';
import { useShabadContext } from '@/hooks';
import { aiTurnStageLabel, type ConversationTurn } from '@/hooks/use-khalis-ai-turn';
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
import { KhalisAiLoginPrompt } from './KhalisAiLoginPrompt';
import { KhalisAiRateLimitNotice } from './KhalisAiRateLimitNotice';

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

  const larivaar = useAppSelector((state) => state.larivaar);
  const larivaarAssist = useAppSelector((state) => state.larivaarAssist);
  const lineHeight = useAppSelector((state) => state.lineHeight);
  // Result font sizes are fixed (see displayOptions) — not driven by settings.
  const translationLanguages = useAppSelector((state) => state.translationLanguages) || [];
  const transliterationLanguages = useAppSelector((state) => state.transliterationLanguages) || [];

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
                  if (lang === 'punjabi' && typeof result !== 'string') return { language: lang, text: { unicode: result.unicode, gurmukhi: result.gurmukhi } };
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
 * One shabad's first line + source + Ang + translation, hydrated by its banidb
 * ShabadID. Shared by the selected shabad and the related list.
 */
interface VerseDetail {
  verseId: string;
  shabadId: string;
  verse?: { unicode: string; gurmukhi: string };
  translation?: { en?: { bdb?: string } };
  source?: { english?: string };
  pageNo?: string;
  writer?: { english?: string };
  raag?: { unicode?: string; english?: string };
}

function useAIShabadDetail(
  shabadId: string | null,
  preferVerseId: string | null = null,
): VerseDetail | null {
  const [detail, setDetail] = useState<VerseDetail | null>(null);
  useEffect(() => {
    if (!shabadId) {
      setDetail(null);
      return undefined;
    }
    let cancelled = false;
    fetch(`${process.env.API_URL}shabads/${shabadId}`)
      .then((r) => r.json())
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((d: any) => {
        if (cancelled) return;
        // Show the answer verse the AI used when known, else the first verse.
        const verses = d?.verses ?? [];
        const line =
          (preferVerseId &&
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            verses.find((v: any) => String(v.verseId) === preferVerseId)) ||
          verses[0];
        setDetail(
          line
            ? {
              verseId: String(line.verseId ?? ''),
              shabadId,
              verse: {
                unicode: line.verse?.unicode || '',
                gurmukhi: line.verse?.gurmukhi || '',
              },
              translation: { en: { bdb: line.translation?.en?.bdb || '' } },
              source: d.shabadInfo?.source,
              pageNo: line.pageNo,
              writer: d.shabadInfo?.writer,
              raag: d.shabadInfo?.raag,
            }
            : null,
        );
      })
      .catch(() => {
        if (!cancelled) setDetail(null);
      });
    return () => {
      cancelled = true;
    };
  }, [shabadId, preferVerseId]);
  return detail;
}

/**
 * A related shabad rendered as a compact card, matching the shabad-page Related
 * Shabads: first line + source + Ang + writer (no translation). Clicking opens
 * it in the reading pane while keeping the Khalis AI panel open (type=ASK, no
 * `q`, so the thread isn't re-seeded).
 */
const AIShabadCard: React.FC<{ shabadId: string; turnLocalId: string; preferVerseId?: string }> = ({ shabadId, turnLocalId, preferVerseId }) => {
  const { regenerateForShabad } = useShabadContext();
  const larivaar = useAppSelector((state) => state.larivaar);
  const larivaarAssist = useAppSelector((state) => state.larivaarAssist);
  const lineHeight = useAppSelector((state) => state.lineHeight);
  // Legacy backend: show the verse the search actually matched, not the
  // shabad's first line (preferVerseId comes from the turn's legacyVerseIds).
  const verse = useAIShabadDetail(shabadId, preferVerseId ?? null);
  if (!verse) return null;
  return (
    <ShabadCard
      text={{ unicode: verse.verse?.unicode || '', gurmukhi: verse.verse?.gurmukhi || '' }}
      translations={[{ language: 'english', text: verse.translation?.en?.bdb || '' }]}
      source={verse.source?.english || ''}
      ang={verse.pageNo || ''}
      writer={verse.writer?.english || ''}
      // Clicking a related shabad re-grounds this turn's answer in it (rather
      // than navigating away): the answer regenerates and the reading pane
      // follows the new selected shabad.
      onClick={() => { clickEvent({ action: ACTIONS.SIDE_PANEL_AI_RESULT_CLICKED, label: `shabad:${shabadId}` }); regenerateForShabad(turnLocalId, shabadId); }}
      style={{ cursor: 'pointer' }}
      displayOptions={{
        // Force Unicode text — cards render in Baloo Paaji (a Unicode font),
        // which can't display the ASCII-mapped non-Unicode gurmukhi.
        unicode: true,
        larivaar,
        larivaarAssist,
        // Compact sizes — smaller than the full-size result cards, and
        // independent of the reading-view font settings.
        fontSize: AI_RELATED_GURBANI_FONT_SIZE / 16,
        // Fixed Baloo Paaji (Unicode) font — independent of the setting.
        fontFamily: CARD_GURBANI_FONT,
        lineHeight,
        translationFontSize: AI_RELATED_TRANSLATION_FONT_SIZE / 16,
        transliterationFontSize: DEFAULT_TRANSLITERATION_FONT_SIZE / 16,
      }}
    />
  );
};

/**
 * The AI answer card: the grounded shabad's first line as a title, the answer
 * text, then the source + Ang citation at the bottom (e.g. "In Sri Guru Granth
 * Sahib Ji on Ang 383").
 */
const AIAnswerCard: React.FC<{ turn: ConversationTurn }> = ({ turn }) => {
  // Prefer the verse the AI used; fall back to the first line.
  const detail = useAIShabadDetail(
    turn.answer ? turn.selectedShabadId : null,
    turn.groundedVerseId != null ? String(turn.groundedVerseId) : null,
  );
  if (!turn.answer && !turn.message) return null;
  const firstLine = detail?.verse?.unicode || detail?.verse?.gurmukhi || '';
  const ang = detail?.pageNo || '';
  // A self-contained reference to the grounded shabad for the disclaimer —
  // the raag heading (e.g. ਗਉੜੀ), falling back to the source.
  const heading =
    detail?.raag?.unicode || detail?.raag?.english || detail?.source?.english || 'this Shabad';
  return (
    <div className="ai-answer-card">
      {turn.answer && firstLine && (
        <p className="ai-answer-card__verse">{firstLine}</p>
      )}
      <p className="ai-answer-card__answer">{turn.answer || turn.message}</p>
      {turn.answer && (
        <p className="ai-answer-card__grounding">
          Answer based on {heading}{ang ? ` (Ang ${ang})` : ''}&rsquo;s translation.
        </p>
      )}
      {/* Grounding readout: the answer verse the reading pane highlights and the
          resolved shabad. Debug aid — always rendered for now so
          answerVerses → highlight is easy to eyeball; re-gate behind NODE_ENV
          once verified. Hidden for legacy-backend turns (turn.legacyVerseIds
          is only set there) — that debug data is specific to the newer
          backend's grounding/highlight machinery. */}
      {turn.answer && !turn.legacyVerseIds && (
        <p className="ai-answer-card__debug">
          grounded → verse {turn.groundedVerseId ?? '—'} · shabad{' '}
          {turn.selectedShabadId ?? '—'}
        </p>
      )}
    </div>
  );
};

const AITurnRelated: React.FC<{ turn: ConversationTurn }> = ({ turn }) => {
  // relatedShabadIds already excludes the selected shabad; guard anyway.
  const ids = turn.relatedShabadIds.filter((id) => id !== turn.selectedShabadId);
  if (ids.length === 0) return null;
  return (
    <>
      <p className="search-side-panel__other-answers">Other Answers</p>
      <div className="search-side-panel__results">
        {ids.map((id) => (
          <AIShabadCard
            key={id}
            shabadId={id}
            turnLocalId={turn.id}
            preferVerseId={turn.legacyVerseIds?.[id]}
          />
        ))}
      </div>
    </>
  );
};

/**
 * One chat turn: the user's question (right bubble) + the assistant's answer
 * and related shabads (left). Typing dots while loading; a message on terminal
 * outcomes that yield no answer.
 */
const AITurn: React.FC<{ turn: ConversationTurn }> = ({ turn }) => {
  const isTerminalEmpty =
    turn.status === 'no_match' || turn.status === 'refused' || turn.status === 'error';

  return (
    <div className="khalis-ai-chat__turn">
      <div className="khalis-ai-chat__message khalis-ai-chat__message--user">
        {turn.question}
      </div>
      <div className="khalis-ai-chat__message khalis-ai-chat__message--assistant">
        {turn.status === 'loading' ? (
          <KhalisAiTyping
            label={process.env.NODE_ENV === 'development' ? aiTurnStageLabel(turn) : undefined}
          />
        ) : turn.status === 'login_required' ? (
          <KhalisAiLoginPrompt
            onLogin={() => {
              clickEvent({ action: ACTIONS.ASK_LOGIN_REQUIRED_LOGIN_CLICKED, label: 'follow_up' });
              // Return to the exact page (with its ?type/?q). The SSO service
              // appends `?token=…` even onto a redirect_url that already has a
              // query string; Layout.processAuth normalises that stray `?` and
              // keeps us here rather than bouncing to the home page.
              window.location.href = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(
                window.location.href,
              )}`;
            }}
          />
        ) : turn.status === 'rate_limited' ? (
          <KhalisAiRateLimitNotice quota={turn.quota} />
        ) : isTerminalEmpty ? (
          <div className="ai-answer-card">
            <p className="ai-answer-card__answer">
              {turn.message ||
                (turn.status === 'no_match'
                  ? 'No matching Gurbani was found for this question.'
                  : 'Sorry, this question could not be answered.')}
            </p>
          </div>
        ) : (
          <>
            <AIAnswerCard turn={turn} />
            <AITurnRelated turn={turn} />
          </>
        )}
      </div>
    </div>
  );
};

const SearchSidePanel: React.FC<SearchSidePanelProps> = ({ defaultQuery }) => {
  const isOpen = useSelector((state: { isSearchPanelOpen: boolean }) => state.isSearchPanelOpen);
  const searchTabIndex = useAppSelector((state) => state.search?.searchTabIndex ?? 0);
  const requestFiltersOpenInPanel = useAppSelector(
    (state) => state.search?.requestFiltersOpenInPanel ?? false,
  );
  const searchParams = useSearchParams();
  const currentShabadId = searchParams.get('id') || '';
  const currentHighlight = searchParams.get('highlight') || '';
  const urlType = searchParams.get('type') || '';
  const urlQuery = searchParams.get('q') || '';
  const urlSource = searchParams.get('source') || 'all';
  const isAISearch = parseInt(urlType, 10) === SEARCH_TYPES.ASK_A_QUESTION;
  const dispatch = useDispatch();
  // On tablet/mobile the panel is a full-screen overlay (see SCSS @include
  // tablet, max-width 1024px) — lock the page scroll behind it while it's open.
  const isOverlay = useMediaQuery('(max-width: 1024px)');
  useScrollLock(isOpen && isOverlay);

  // The Khalis AI chat thread + the follow-up asker, shared via context with the
  // shabad page (which seeds the first turn from the URL question).
  const { conversation, askFollowUp, resetConversation } = useShabadContext();
  // Keep the newest turn in view as the thread grows / streams.
  const conversationRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = conversationRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [conversation]);

  const handleClearChat = useCallback(() => {
    clickEvent({ action: ACTIONS.ASK_CLEAR_CHAT, label: `turns:${conversation.length}` });
    resetConversation();
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('q');
      url.searchParams.delete('id');
      url.searchParams.delete('highlight');
      window.history.replaceState(window.history.state, '', url);
    } catch {
      /* no-op if history / URL is unavailable */
    }
  }, [conversation.length, resetConversation]);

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
        variant="secondary"
        shape="circle"
        mode="icon"
        size="sm"
        aria-label="Close panel"
        onClick={() => { clickEvent({ action: ACTIONS.SIDE_PANEL_CLOSED, label: `tab:${searchTabIndex === 1 ? 'khalis-ai' : 'search'}` }); dispatch(setSearchPanelOpen(false)); }}
      >
        <Icon name="panel-left-close" size={18} />
      </PrimaryButton>

      <div className="search-side-panel__clip">
        <div className="search-side-panel__inner">
          <div className="search-side-panel__tab-panel">
            {searchTabIndex === 1 ? (
              <div className="khalis-ai-chat">
                <div className="khalis-ai-chat__conversation" ref={conversationRef}>
                  {conversation.length === 0 ? (
                    <div className="khalis-ai-chat__empty">
                      <Icon name="question-circle" size={36} />
                      <p className="khalis-ai-chat__empty-title">Ask Khalis AI</p>
                      <p className="khalis-ai-chat__empty-text">
                        Ask a question and get answers from Gurbani, grounded in Shabads.
                      </p>
                    </div>
                  ) : (
                    <>
                      {conversation.map((turn) => <AITurn key={turn.id} turn={turn} />)}
                      {/* Hidden while a turn is still generating. */}
                      {!conversation.some((turn) => turn.status === 'loading') && (
                        <div className="khalis-ai-chat__clear">
                          <PrimaryButton
                            variant="outline"
                            size="sm"
                            leftIcon={<Icon name="x-circle-solid" size={14} />}
                            onClick={handleClearChat}
                          >
                            Clear chat
                          </PrimaryButton>
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="khalis-ai-chat__composer">
                  <p className="khalis-ai-chat__disclaimer">
                    Khalis AI doesn&apos;t generate Gurbani — it retrieves Shabads and rephrases their published translations.
                  </p>
                  <AskKhalisAI
                    wrapperVariant="default"
                    defaultSource={urlSource}
                    onSubmit={askFollowUp}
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
