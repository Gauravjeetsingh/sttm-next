import React from 'react';
import { buildApiUrl } from '@sttm/banidb';
import { SEARCH_TYPES, TEXTS } from '../../constants';
import PageLoader from '../PageLoader';
import GenericError, { SachKaur } from '../../components/GenericError';
import Layout, { Stub } from './Layout';

interface SearchProps {
  q: string;
  type?: number;
  source?: string;
  offset?: number;
  writer?: string;
  raag?: string;
  autoDetectGurmukhi?: boolean;
}

const Search: React.FC<SearchProps> = ({
  q,
  type,
  source = 'all',
  offset = 0,
  writer,
  raag,
  autoDetectGurmukhi,
}) => {
  // Prepare API parameters
  const apiParams: Record<string, string | number | boolean | undefined> = { q, type, source, offset, writer, API_URL: process.env.API_URL };
  if (raag && raag !== 'all') {
    apiParams.raag = raag;
  }
  if (autoDetectGurmukhi) {
    apiParams.isGurmukhi = 1;
  }

  const url = encodeURI(buildApiUrl(apiParams));

  if (q === '') {
    return (
      <GenericError
        title={TEXTS.EMPTY_QUERY}
        description={TEXTS.EMPTY_QUERY_DESCRIPTION}
        image={SachKaur}
      />
    );
  }

  return (
    <PageLoader url={url}>
      {({ loading, data }: { loading: boolean; data: any }) => {
        if (loading || data === undefined || !data.resultsInfo) return <Stub />;

        const { resultsInfo, verses } = data;

        return (
          <Layout
            pages={Array.from(
              Array(parseInt(resultsInfo.pages.totalPages)),
              (_, i) => i + 1
            )}
            totalResults={resultsInfo.totalResults || 0}
            resultsCount={resultsInfo.pageResults || 0}
            offset={offset}
            shabads={verses}
            q={q}
            type={type ?? SEARCH_TYPES.FIRST_LETTERS}
            source={source}
            writer={writer}
            raag={raag}
            autoDetectGurmukhi={autoDetectGurmukhi}
          />
        );
      }}
    </PageLoader>
  );
};

export default Search;
