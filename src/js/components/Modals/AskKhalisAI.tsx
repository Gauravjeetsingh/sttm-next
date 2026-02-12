import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { SearchBarWithVoice } from '@/components/SearchBarWithVoice';
import { toSearchURL } from '@/util';
import { SEARCH_TYPES } from '@/constants';

export const AskKhalisAI = ({ className, plain }: { className?: string, plain?: boolean }) => {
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
    <SearchBarWithVoice
      className={className}
      variant="chat"
      plain={plain}
      values={{ query }}
      onChange={(values) => setQuery(values.query || '')}
      onSearch={handleSearch}
      onTranscriptionResult={(result) => setQuery(result.unicode)}
      placeholder="Ask a question about Gurbani..."
      enableFilters
      textareaProps={{
        autoFocus: true,
        autoCapitalize: 'none',
        autoComplete: 'off',
        autoCorrect: 'off',
        spellCheck: false,
      }}
    />
  );
};
