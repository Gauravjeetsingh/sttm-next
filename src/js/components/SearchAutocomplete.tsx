import React, { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { useRouter } from 'next/navigation';
import { AutoCompleteList, Icon } from '@sikhi-ui/core';
import { toSearchURL } from '@/util';
import { SEARCH_TYPES } from '@/constants';

interface SearchOptions {
  type: number;
  source: string;
  writer: string;
  isGurmukhi?: boolean;
}

export interface Suggestion {
  pankti: string;
  translation: string;
  query: string;
  url: string;
  highlightIndex: number[];
  verseId: number;
  shabadId: number;
  verse: string;
  sourceName?: string;
  ang?: number | string;
  writerName?: string;
}

interface SearchAutocompleteProps {
  getSuggestions: (query: string, options: SearchOptions) => Promise<Suggestion[]>;
  searchOptions: SearchOptions;
  value: string;
  isShowFullResults?: boolean;
  onSuggestionSelect?: (suggestion: Suggestion) => void;
}

export interface SearchAutocompleteHandle {
  close: () => void;
}

export const SearchAutocomplete = forwardRef<SearchAutocompleteHandle, SearchAutocompleteProps>(({
  getSuggestions,
  searchOptions,
  value,
  isShowFullResults = false,
  onSuggestionSelect,
}, ref) => {
  const router = useRouter();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

    if (!value || !isQueryValid(value)) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoading(true);
    timeoutRef.current = setTimeout(() => {
      getSuggestions(value, searchOptions)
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
    text: isEnglishSearch ? s.translation : s.pankti,
    data: s,
  }));

  const handleSelect = (item: { id: string | number; text: string; data?: unknown }) => {
    const suggestion = item.data as Suggestion;
    if (!suggestion) return;
    if (onSuggestionSelect) {
      onSuggestionSelect(suggestion);
      setShowSuggestions(false);
    } else if (suggestion.url) {
      router.push(suggestion.url);
      setShowSuggestions(false);
    }
  };

  const handleShowFullResults = () => {
    history.push(toSearchURL({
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
      defaultIcon={<Icon name="plus" size={16} />}
      onSelect={handleSelect}
      onIconClick={handleSelect}
      maxHeight={300}
      isLoading={isLoading}
      loadingMessage="Searching..."
      emptyMessage="No matched results."
      footer={footer}
      className={isEnglishSearch ? '' : 'gurbani-font'}
    />
  );
});

SearchAutocomplete.displayName = 'SearchAutocomplete';
