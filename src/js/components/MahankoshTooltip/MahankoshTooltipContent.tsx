import React from 'react';
import { useQuery } from 'react-query';
import { apiClient } from '@/util/api-client';
import { MAHANKOSH_TOOLTIP_SOURCE } from '@/constants';

interface Props {
  word: string;
}

export const MahankoshTooltipContent: React.FC<Props> = ({ word }) => {
  const url = word ? `${process.env.API_URL}kosh/word/${word}` : '';

  const { data, isLoading } = useQuery({
    queryKey: ['mahakosh-word', word],
    queryFn: () => apiClient(url),
    enabled: !!word,
  });

  if (!word) return null;

  if (isLoading) {
    return (
      <div className="mahankosh-tooltip">
        <span className="mahankosh-tooltip__word">{word}</span>
        <span className="mahankosh-tooltip__loading">Loading...</span>
      </div>
    );
  }

  if (data && data.length > 0) {
    let definition = data[0].definition;
    definition = definition.length > 300 ? definition.substring(0, 300) + '...' : definition;

    return (
      <div className="mahankosh-tooltip">
        <span className="mahankosh-tooltip__word">{word}</span>
        <p className="mahankosh-tooltip__definition">{definition}</p>
        <span className="mahankosh-tooltip__source">{MAHANKOSH_TOOLTIP_SOURCE}</span>
      </div>
    );
  }

  return (
    <div className="mahankosh-tooltip">
      <span className="mahankosh-tooltip__empty">No Mahaan Kosh entry available.</span>
    </div>
  );
};
