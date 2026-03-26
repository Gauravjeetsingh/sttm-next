import React from 'react';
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
    const { wordUni, definitionUni } = data[0];
    const definition = definitionUni.length > 300
      ? definitionUni.substring(0, 300) + '...'
      : definitionUni;

    return (
      <div className="mahankosh-tooltip">
        <span className="mahankosh-tooltip__word">{wordUni}</span>
        <p className="mahankosh-tooltip__definition">{definition}</p>
      </div>
    );
  }

  return (
    <div className="mahankosh-tooltip">
      <span className="mahankosh-tooltip__empty">No Mahaan Kosh entry available.</span>
    </div>
  );
};
