import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { SearchBar } from '@sikhi-ui/components';
import { toSearchURL } from '@/util';
import { SEARCH_TYPES } from '@/constants';

export const AskKhalisAI = ({ className }: { className?: string }) => {
  const history = useHistory();
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    if (!query.trim()) return;

    history.push(
      toSearchURL({
        query,
        type: SEARCH_TYPES.ASK_A_QUESTION,
        writer: 'all',
        source: 'all',
        offset: '',
      })
    );
  };

  return (
    <SearchBar
      className={className}
      values={{ query }}
      onChange={(values) => setQuery(values.query || '')}
      onSearch={handleSearch}
      placeholder="Ask a question about Gurbani..."
      inputProps={{
        autoFocus: true,
        autoCapitalize: 'none',
        autoComplete: 'off',
        autoCorrect: 'off',
        spellCheck: false,
      }}
    />
  );
};
