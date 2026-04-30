import React, { useEffect, useState } from 'react';
import { buildApiUrl } from '@sttm/banidb';
import { AutoCompleteList } from '@sikhi-ui/core';
import { TEXTS, SEARCH_TYPES } from '../../constants';

import GenericError, { SachKaur } from '../../components/GenericError';

import {
  getUnicodeVerse,
  getShabadId,
  getVerseId,
  getGurmukhiVerse,
} from '@/util/api/shabad';

interface SearchData {
  query: string;
  type: number;
  source: string;
  isGurmukhi?: boolean;
}

interface ControllerSearchProps {
  searchData: SearchData;
  socket: { emit: (event: string, payload: unknown) => void } | null;
  controllerPin: number;
  onShabadOpen?: (shabadId: number, verseId: number) => void;
}

const buildSearchUrl = (params: SearchData & { offset?: number }) => {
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
  const [verses, setVerses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) return;
    let cancelled = false;
    setLoading(true);
    setVerses([]);

    fetch(buildSearchUrl(searchData))
      .then((r) => r.json())
      .then(async (firstPage) => {
        if (cancelled || !firstPage?.resultsInfo) return;
        const totalPages = parseInt(firstPage.resultsInfo.pages.totalPages, 10) || 1;
        if (totalPages <= 1) {
          setVerses(firstPage.verses || []);
          setLoading(false);
          return;
        }

        const restUrls = [];
        for (let p = 2; p <= totalPages; p++) {
          restUrls.push(buildSearchUrl({ ...searchData, offset: p }));
        }
        const restResults = await Promise.all(
          restUrls.map((u) => fetch(u).then((r) => r.json()).catch(() => null))
        );
        if (cancelled) return;
        const allVerses = [
          ...(firstPage.verses || []),
          ...restResults.flatMap((r) => r?.verses || []),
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

  const items = verses.map((shabad: any) => ({
    id: shabad.verseId,
    text: getUnicodeVerse(shabad),
    data: shabad,
  }));

  const handleSelect = (item: { id: string | number; text: string; data?: unknown }) => {
    const shabad = item.data as any;
    if (!shabad) return;
    document.querySelector('.active-slide')?.classList.remove('active-slide');
    const shabadId = getShabadId(shabad);
    const verseId = getVerseId(shabad);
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
