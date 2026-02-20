import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { SearchBarWithVoice } from '@/components/SearchBarWithVoice';
import { toSearchURL, getWriterList, reformatSearchTypes } from '@/util';
import { SEARCH_TYPES, SOURCES, SOURCES_WITH_ANG, TYPES, SOURCE_WRITER_FILTER } from '@/constants';

interface Writer {
  writerID: number | string;
  writerEnglish: string;
}

interface AskKhalisAIProps {
  className?: string;
  plain?: boolean;
  defaultQuery?: string;
  defaultType?: number;
  defaultSource?: string;
  defaultWriter?: string;
}

export const AskKhalisAI = ({
  className,
  plain,
  defaultQuery = '',
  defaultType = SEARCH_TYPES.ASK_A_QUESTION,
  defaultSource = 'all',
  defaultWriter = 'all',
}: AskKhalisAIProps) => {
  const history = useHistory();
  const [query, setQuery] = useState(defaultQuery);
  const [type, setType] = useState(defaultType);
  const [source, setSource] = useState(defaultSource);
  const [writer, setWriter] = useState(defaultWriter);
  const [writers, setWriters] = useState<Writer[]>([]);

  useEffect(() => {
    getWriterList().then((list: Writer[]) => setWriters(list));
  }, []);

  const sourceFilterKey = source as keyof typeof SOURCE_WRITER_FILTER;
  const filters = {
    type: reformatSearchTypes(TYPES).map(({ type: label, value }: { type: string; value: number }) => ({
      value: String(value),
      label,
    })),
    source: Object.entries(
      type === SEARCH_TYPES['ANG'] ? SOURCES_WITH_ANG : SOURCES
    ).map(([value, label]) => ({ value, label })),
    writer: writers
      ?.filter((e) =>
        source === 'G' || source === 'A'
          ? !(SOURCE_WRITER_FILTER[sourceFilterKey] as (string | number)[]).includes(e.writerID)
          : source !== 'all' && sourceFilterKey in SOURCE_WRITER_FILTER
            ? (SOURCE_WRITER_FILTER[sourceFilterKey] as (string | number)[]).includes(e.writerID)
            : true
      )
      .map((w) => ({
        value: String(w.writerID),
        label: w.writerEnglish,
      })) || [],
  };

  const handleChange = (values: Record<string, string | undefined>) => {
    if (values.query !== undefined && values.query !== query) {
      setQuery(values.query);
    }
    if (values.type !== undefined && values.type !== String(type)) {
      setType(Number(values.type));
    }
    if (values.source !== undefined && values.source !== source) {
      setSource(values.source);
      setWriter('all');
    }
    if (values.writer !== undefined && values.writer !== writer) {
      setWriter(values.writer);
    }
  };

  const handleSearch = () => {
    if (!query.trim()) return;

    history.push(
      toSearchURL({
        query,
        type,
        writer,
        source,
        offset: '',
      })
    );
  };

  return (
    <SearchBarWithVoice
      className={className}
      variant="chat"
      plain={plain}
      values={{ query, type: String(type), source, writer }}
      filters={filters}
      onChange={handleChange}
      onSearch={handleSearch}
      onTranscriptionResult={(result) => setQuery(result.unicode)}
      placeholder="Ask a question about Gurbani..."
      enableFilters
      textareaProps={{
        'aria-label': 'Ask a question about Gurbani',
        autoFocus: true,
        autoCapitalize: 'none',
        autoComplete: 'off',
        autoCorrect: 'off',
        spellCheck: false,
      }}
    />
  );
};
