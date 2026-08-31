import React, { useEffect, useState } from 'react';
import { buildApiUrl } from '@sttm/banidb';
import {
  AutoCompleteList,
  type AutoCompleteItem,
  type GurbaniVerse,
  getUnicodeVerse,
  getVerseId,
  getGurmukhiVerse,
} from '@khalisfoundation/sikhi-ui';
import { getShabadId } from '@/util/api/shabad';
import { clickEvent, ACTIONS } from '@/util/analytics';
import type { IShabad } from '@/types/shabad';
import { TEXTS, SEARCH_TYPES } from '../../constants';
import _GenericError, { SachKaur } from '../../components/GenericError';

const GenericError = _GenericError as unknown as React.ComponentType<{
  title: string;
  description: string;
  image: string;
}>;

export interface SearchPayload {
  query: string;
  type: number;
  source: string;
  writer?: string;
  raag?: string;
  offset?: number;
  isGurmukhi?: boolean;
}

interface SearchResultsResponse {
  resultsInfo?: { pages: { totalPages: string | number } };
  verses?: GurbaniVerse[];
}

interface ControllerSearchSocket {
  emit: (event: string, payload: unknown) => void;
}

interface ControllerSearchProps {
  searchData: SearchPayload;
  socket: ControllerSearchSocket | null;
  controllerPin: number;
  onShabadOpen?: (shabadId: number, verseId: number) => void;
}

const buildSearchUrl = (params: SearchPayload & { offset?: number }) => {
  const apiParams: Record<string, unknown> = {
    q: params.query,
    type: params.type,
    source: params.source,
    API_URL: process.env.API_URL,
  };
  if (params.offset !== undefined) apiParams.offset = params.offset;
  if (params.type === SEARCH_TYPES.AUTO_DETECT && params.isGurmukhi) {
    apiParams.isGurmukhi = 1;
  }
  return encodeURI(buildApiUrl(apiParams));
};

const ControllerSearch: React.FC<ControllerSearchProps> = ({
  searchData,
  socket,
  controllerPin,
  onShabadOpen,
}) => {
  const { query, type } = searchData;
  const [verses, setVerses] = useState<GurbaniVerse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) return;
    let cancelled = false;
    setLoading(true);
    setVerses([]);

    fetch(buildSearchUrl(searchData))
      .then((r) => r.json())
      .then(async (firstPage: SearchResultsResponse) => {
        if (cancelled || !firstPage?.resultsInfo) return;
        const totalPages = parseInt(String(firstPage.resultsInfo.pages.totalPages), 10) || 1;
        if (totalPages <= 1) {
          setVerses(firstPage.verses ?? []);
          setLoading(false);
          return;
        }

        const restUrls: string[] = [];
        for (let p = 2; p <= totalPages; p++) {
          restUrls.push(buildSearchUrl({ ...searchData, offset: p }));
        }
        const restResults = await Promise.all(
          restUrls.map((u) =>
            fetch(u)
              .then((r) => r.json() as Promise<SearchResultsResponse>)
              .catch(() => null)
          )
        );
        if (cancelled) return;
        const allVerses: GurbaniVerse[] = [
          ...(firstPage.verses ?? []),
          ...restResults.flatMap((r) => r?.verses ?? []),
        ];
        setVerses(allVerses);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [query, type, searchData.source, searchData.isGurmukhi]);

  if (query === '') {
    return (
      <GenericError
        title={TEXTS.EMPTY_QUERY}
        description={TEXTS.EMPTY_QUERY_DESCRIPTION}
        image={SachKaur}
      />
    );
  }

  const items: AutoCompleteItem[] = verses.map((shabad) => ({
    id: shabad.verseId,
    text: getUnicodeVerse(shabad),
    data: shabad,
  }));

  const handleSelect = (item: AutoCompleteItem) => {
    const shabad = item.data as GurbaniVerse | undefined;
    if (!shabad) return;
    document.querySelector('.active-slide')?.classList.remove('active-slide');
    const shabadId = getShabadId(shabad as unknown as IShabad);
    const verseId = getVerseId(shabad);
    clickEvent({
      action: ACTIONS.CONTROLLER_SEARCH_RESULT_SELECTED,
      label: String(shabadId),
    });
    socket?.emit('data', {
      host: 'sttm-web',
      type: 'shabad',
      pin: controllerPin,
      shabadId,
      verseId,
      gurmukhi: getGurmukhiVerse(shabad),
    });
    onShabadOpen?.(shabadId, verseId);
  };

  return (
    <AutoCompleteList
      items={items}
      isLoading={loading}
      loadingMessage="Searching..."
      emptyMessage="No matched results."
      onSelect={handleSelect}
      maxHeight="unset"
    />
  );
};

export default ControllerSearch;
