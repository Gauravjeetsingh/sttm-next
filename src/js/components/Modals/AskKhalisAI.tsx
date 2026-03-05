import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SearchBarWithVoice } from '@/components/SearchBarWithVoice';
import { toSearchURL, getWriterList, reformatSearchTypes } from '@/util';
import { SEARCH_TYPES, SOURCES, SOURCES_WITH_ANG, TYPES, SOURCE_WRITER_FILTER } from '@/constants';
import { clickEvent, errorEvent, ACTIONS } from '@/util/analytics';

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
  const router = useRouter();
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
    clickEvent({ action: ACTIONS.ASK_SUBMITTED, label: `query_length:${query.length},source:${source},writer:${writer}` });
    router.push(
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
      onMicClick={() => clickEvent({ action: ACTIONS.ASK_VOICE_INPUT_STARTED, label: 'ask_tab' })}
      onTranscriptionResult={(result) => {
        clickEvent({ action: ACTIONS.ASK_VOICE_INPUT_SUCCEEDED, label: result.unicode });
        setQuery(result.unicode);
      }}
      onTranscriptionError={(error) => errorEvent({ action: ACTIONS.ASK_VOICE_INPUT_FAILED, label: error })}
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
