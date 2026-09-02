import React, { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { useRouter } from 'next/navigation';
import { AutoCompleteList, Icon } from '@khalisfoundation/sikhi-ui';
import { getShabadList, toSearchURL } from '@/util';
import { SEARCH_TYPES } from '@/constants';
import { useMultiView } from '@/hooks';
import { clickEvent, ACTIONS } from '@/util/analytics';
import type { ShabadListItem } from '@/util/shabad/get-shabad-list';

interface SearchOptions {
  type: number;
  source: string;
  writer?: string;
  raag?: string;
  isGurmukhi?: boolean;
}

interface SearchAutocompleteProps {
  searchOptions: SearchOptions;
  value: string;
  isShowFullResults?: boolean;
  onSuggestionSelect?: (suggestion: ShabadListItem) => void;
}

export interface SearchAutocompleteHandle {
  close: () => void;
}

export const SearchAutocomplete = forwardRef<SearchAutocompleteHandle, SearchAutocompleteProps>(({
  searchOptions,
  value,
  isShowFullResults = false,
  onSuggestionSelect,
}, ref) => {
  const router = useRouter();
  const { addShabadToMultiView } = useMultiView();
  const [suggestions, setSuggestions] = useState<ShabadListItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender = useRef(true);

  useImperativeHandle(ref, () => ({
    close: () => setShowSuggestions(false),
  }));

  const isQueryValid = useCallback((query: string) => {
    const isSearchTypeAng = searchOptions.type === 5;
    const isSearchTypeRomanized = searchOptions.type === 4;

    if (isSearchTypeRomanized) {
      return query.trim().split(' ').length >= 4;
    }
    if (isSearchTypeAng) {
      return query.length >= 1;
    }
    return query.length >= 2;
  }, [searchOptions.type]);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Skip fetching on initial mount to prevent autocomplete from opening on re-render
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (!value || !isQueryValid(value)) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoading(true);
    timeoutRef.current = setTimeout(() => {
      getShabadList(value, searchOptions)
        .then((results) => {
          setSuggestions(results);
          setShowSuggestions(true);
          setIsLoading(false);
        })
        .catch(() => {
          setSuggestions([]);
          setIsLoading(false);
        });
    }, 400);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [value, searchOptions.type, searchOptions.source, searchOptions.writer]);

  if (!showSuggestions || !value) {
    return null;
  }

  const isEnglishSearch = searchOptions.type === 3;
  const isChatBot = searchOptions.type === SEARCH_TYPES.ASK_A_QUESTION;

  if (isChatBot) {
    return null;
  }

  const items = suggestions.map((s) => ({
    id: s.verseId,
    text: isEnglishSearch ? s.translation : (s.verse || s.pankti),
    data: s,
  }));

  const handleSelect = (item: { id: string | number; text: string; data?: unknown }) => {
    const suggestion = item.data as ShabadListItem;
    if (!suggestion) return;
    clickEvent({ action: ACTIONS.AUTOCOMPLETE_SUGGESTION_CLICKED, label: `type:${searchOptions.type}` });
    if (onSuggestionSelect) {
      onSuggestionSelect(suggestion);
      setShowSuggestions(false);
    } else if (suggestion.url) {
      router.push(suggestion.url);
      setShowSuggestions(false);
    }
  };

  const handleShowFullResults = () => {
    router.push(toSearchURL({
      ...searchOptions,
      query: value,
    }));
    setShowSuggestions(false);
  };

  const footer = isShowFullResults && suggestions.length > 0 ? (
    <span
      style={{ cursor: 'pointer', fontWeight: 500 }}
      onClick={handleShowFullResults}
    >
      Show full results
    </span>
  ) : undefined;

  return (
    <AutoCompleteList
      items={items}
      defaultIcon={<Icon name="plus" className="sui-icon--sm" />}
      onSelect={handleSelect}
      onIconClick={(item: { id: string | number; text: string; data?: unknown }) => {
        const suggestion = item.data as ShabadListItem;
        if (!suggestion) return;
        clickEvent({ action: ACTIONS.AUTOCOMPLETE_ADD_TO_MULTIVIEW, label: `shabad:${suggestion.shabadId}` });
        addShabadToMultiView({
          verseId: Number(suggestion.verseId),
          shabadId: Number(suggestion.shabadId),
          verse: suggestion.verse,
          url: suggestion.url,
        });
      }}
      maxHeight={300}
      isLoading={isLoading}
      loadingMessage="Searching..."
      emptyMessage="No matched results."
      footer={footer}
      className=""
    />
  );
});

SearchAutocomplete.displayName = 'SearchAutocomplete';
