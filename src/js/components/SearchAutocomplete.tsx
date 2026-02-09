import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useHistory } from 'react-router-dom';
import { AutoCompleteList, Icon } from '@sikhi-ui/core';
import { toSearchURL } from '@/util';
import { SEARCH_TYPES } from '@/constants';

interface SearchOptions {
  type: number;
  source: string;
  writer: string;
  isGurmukhi?: boolean;
}

interface Suggestion {
  pankti: string;
  translation: string;
  query: string;
  url: string;
  highlightIndex: number[];
  verseId: number;
  shabadId: number;
  verse: string;
}

interface SearchAutocompleteProps {
  getSuggestions: (query: string, options: SearchOptions) => Promise<Suggestion[]>;
  searchOptions: SearchOptions;
  value: string;
  isShowFullResults?: boolean;
}

export const SearchAutocomplete: React.FC<SearchAutocompleteProps> = ({
  getSuggestions,
  searchOptions,
  value,
  isShowFullResults = false,
}) => {
  const history = useHistory();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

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

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    if (suggestion?.url) {
      history.push(suggestion.url);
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
    <div ref={wrapperRef}>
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
    </div>
  );
};
