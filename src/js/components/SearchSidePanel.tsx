import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter, useSearchParams } from 'next/navigation';
import { FatehTabs, FatehTabList, FatehTab, FatehTabPanel, ShabadCard, PrimaryButton, Icon } from '@sikhi-ui/core';
import { setSearchPanelOpen } from '@/features/actions';
import { setSearchTabIndex } from '@/features/search/searchSlice';
import { SEARCH_TYPES } from '@/constants';
import { getShabadList, translationMap, transliterationMap } from '@/util';
import { AskKhalisAI } from './Modals/AskKhalisAI';
import type { Suggestion } from './SearchAutocomplete';
import SearchForm from './SearchForm';
import SearchBarGroup from './SearchBarGroup';
import { getSourceColor } from '@/constants/source-colors';
import {
  DEFAULT_SEARCH_SOURCE,
  DEFAULT_SEARCH_TYPE,
  DEFAULT_SEARCH_WRITER,
  DEFAULT_SEARCH_RAAG,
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
}> = ({ searchFormProps, currentShabadId, currentHighlight }) => {
  const router = useRouter();
  const { query, type, source, writer, raag, autoDetectGurmukhi } = searchFormProps;

  const unicode = useSelector((state: any) => state.unicode);
  const larivaar = useSelector((state: any) => state.larivaar);
  const larivaarAssist = useSelector((state: any) => state.larivaarAssist);
  const fontSize = useSelector((state: any) => state.fontSize);
  const fontFamily = useSelector((state: any) => state.fontFamily);
  const lineHeight = useSelector((state: any) => state.lineHeight);
  const translationFontSize = useSelector((state: any) => state.translationFontSize);
  const transliterationFontSize = useSelector((state: any) => state.transliterationFontSize);
  const translationLanguages = useSelector((state: any) => state.translationLanguages) || [];
  const transliterationLanguages = useSelector((state: any) => state.transliterationLanguages) || [];

  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isQueryValid = useCallback((q: string) => {
    const t = parseInt(type);
    if (t === SEARCH_TYPES.ROMANIZED) return q.trim().split(' ').length >= 4;
    if (t === SEARCH_TYPES.ANG) return q.length >= 1;
    return q.length >= 2;
  }, [type]);

  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);

    if (!query || !isQueryValid(query)) {
      setSuggestions([]);
      return;
    }

    setIsLoading(true);
    timeoutRef.current = setTimeout(() => {
      getShabadList(query, {
        type: parseInt(type),
        source,
        writer,
        raag,
        isGurmukhi: parseInt(type) === SEARCH_TYPES.AUTO_DETECT && autoDetectGurmukhi,
        livesearch: false,
      })
        .then((results: Suggestion[]) => {
          setSuggestions(results);
          setIsLoading(false);
        })
        .catch(() => {
          setSuggestions([]);
          setIsLoading(false);
        });
    }, 400);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [query, type, source, writer, raag, autoDetectGurmukhi]);

  return (
    <>
      <SearchBarGroup
        {...searchFormProps}
        className="search-side-panel__search-bar"
        plain
        enableFilters
        disableDropdown
      />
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
            sourceColor={getSourceColor(s.sourceId)}
            onClick={() => router.push(s.url)}
            style={{ cursor: 'pointer' }}
            displayOptions={{
              unicode,
              larivaar,
              larivaarAssist,
              fontSize,
              fontFamily,
              lineHeight,
              translationFontSize,
              transliterationFontSize,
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
  const searchParams = useSearchParams();
  const currentShabadId = searchParams.get('id') || '';
  const currentHighlight = searchParams.get('highlight') || '';
  const dispatch = useDispatch();

  return (
    <aside className={`search-side-panel ${isOpen ? 'search-side-panel--open' : ''}`}>
      <div className="search-side-panel__inner">
        <PrimaryButton
          variant="ghost"
          size="xs"
          className="search-side-panel__close"
          aria-label="Close search panel"
          onClick={() => dispatch(setSearchPanelOpen(false))}
          rightIcon={<Icon name="panel-left-close" className="sui-icon--base" />}
        >
          Hide Results
        </PrimaryButton>
        <FatehTabs
          className="search-side-panel__tabs"
          index={searchTabIndex}
          onChange={(i: number) => dispatch(setSearchTabIndex(i))}
        >
          <FatehTabList>
            <FatehTab>Search Gurbani</FatehTab>
            <FatehTab>Ask Khalis AI</FatehTab>
          </FatehTabList>
          <FatehTabPanel>
            <SearchForm
              defaultQuery={defaultQuery ? decodeURIComponent(defaultQuery) : ''}
              defaultSource={DEFAULT_SEARCH_SOURCE}
              defaultType={DEFAULT_SEARCH_TYPE}
              defaultWriter={DEFAULT_SEARCH_WRITER}
              defaultRaag={DEFAULT_SEARCH_RAAG}
            >
              {(searchFormProps: any) => (
                <SidePanelSearchContent searchFormProps={searchFormProps} currentShabadId={currentShabadId} currentHighlight={currentHighlight} />
              )}
            </SearchForm>
          </FatehTabPanel>
          <FatehTabPanel>
            <AskKhalisAI />
          </FatehTabPanel>
        </FatehTabs>
      </div>
    </aside>
  );
};

export default SearchSidePanel;
