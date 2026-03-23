import React from 'react';
import { unicode } from 'anvaad-js';
import { useQuery } from 'react-query';
import { apiClient } from '@/util/api-client';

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
      <div className="mahankosh-tooltip mahankosh-tooltip--loading">
        Loading...
      </div>
    );
  }

  if (data && data.length > 0) {
    let definition = data[0].definition;
    definition = definition.length > 300 ? definition.substring(0, 300) + '...' : definition;

    return (
      <div className="mahankosh-tooltip">
        <span className="mahankosh-tooltip__word">{unicode(word)}</span>
        <p className="mahankosh-tooltip__definition">{unicode(definition)}</p>
      </div>
    );
  }

  return (
    <div className="mahankosh-tooltip">
      <span className="mahankosh-tooltip__empty">No Mahaan Kosh entry available.</span>
    </div>
  );
};
