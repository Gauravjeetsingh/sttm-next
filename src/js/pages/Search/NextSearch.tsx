'use client';

import React, { useEffect } from 'react';
import { useAppSelector } from '@/features/store/hooks';
import { useSearchParams } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { setSearchTabIndex } from '@/features/search/searchSlice';
import { GlobalHotKeys, configure, type KeyMap } from 'react-hotkeys';
import Layout from '@/components/Layout';
import Search from '@/pages/Search';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
import TabbedSearch from '@/components/Search/TabbedSearch';
import { toAngURL } from '@/util';
import {
  DEFAULT_SEARCH_SOURCE,
  DEFAULT_SEARCH_TYPE,
  DEFAULT_SEARCH_WRITER,
  DEFAULT_SEARCH_RAAG,
  SEARCH_TYPES,
} from '@/constants';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextSearch() {
  const searchParams = useSearchParams();

  const type = searchParams.get('type') || String(DEFAULT_SEARCH_TYPE);
  const source = searchParams.get('source') || String(DEFAULT_SEARCH_SOURCE);
  const q = searchParams.get('q') || '';
  const offset = searchParams.get('offset') || '1';
  const writer = searchParams.get('writer') || String(DEFAULT_SEARCH_WRITER);
  const raag = searchParams.get('raag') || String(DEFAULT_SEARCH_RAAG);
  const autoDetectGurmukhi = searchParams.get('autoDetectGurmukhi') || '';

  const dispatch = useDispatch();
  const searchTabIndex = useAppSelector((state) => state.search?.searchTabIndex ?? 0);
  const isChatBot = parseInt(type, 10) === SEARCH_TYPES.ASK_A_QUESTION;

  // Set initial tab based on URL search type
  useEffect(() => {
    dispatch(setSearchTabIndex(isChatBot ? 1 : 0));
  }, [isChatBot, dispatch]);

  // Redirect ANG searches to the ang viewer
  if (parseInt(type, 10) === SEARCH_TYPES.ANG) {
    if (typeof window !== 'undefined') {
      window.location.replace(toAngURL({ ang: Number(q), source }));
    }
    return null;
  }

  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts as unknown as KeyMap} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout
            defaultQuery={isChatBot ? '' : q}
            title="Search Results - SikhiToTheMax"
          >
            <div className="search-results-page">
              <TabbedSearch
                className="search-results-tabbed"
                defaultQuery={!isChatBot ? q : ''}
                defaultAIQuery={isChatBot ? q : ''}
                defaultType={isChatBot ? DEFAULT_SEARCH_TYPE : parseInt(type, 10)}
                defaultSource={source}
                defaultWriter={writer}
                defaultRaag={raag}
                defaultAutoDetectGurmukhi={!!autoDetectGurmukhi}
                showFilters
                wrapperVariant="default"
                submitOnChangeOf={['type', 'source', 'writer', 'raag']}
              />

              {/* Only show results when active tab matches the search type */}
              {((searchTabIndex === 0 && !isChatBot) || (searchTabIndex === 1 && isChatBot)) && (
                <Search
                  q={q}
                  type={parseInt(type, 10)}
                  source={source}
                  offset={parseInt(offset, 10)}
                  writer={writer}
                  raag={raag}
                  autoDetectGurmukhi={!!autoDetectGurmukhi}
                />
              )}
            </div>
          </Layout>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </div>
  );
}
