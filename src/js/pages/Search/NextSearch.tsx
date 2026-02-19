'use client';

import React, { useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import Search from '@/pages/Search';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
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
  const router = useRouter();
  const searchParams = useSearchParams();

  const type = searchParams.get('type') || String(DEFAULT_SEARCH_TYPE);
  const source = searchParams.get('source') || String(DEFAULT_SEARCH_SOURCE);
  const q = searchParams.get('q') || '';
  const offset = searchParams.get('offset') || '1';
  const writer = searchParams.get('writer') || String(DEFAULT_SEARCH_WRITER);
  const raag = searchParams.get('raag') || String(DEFAULT_SEARCH_RAAG);
  const autoDetectGurmukhi = searchParams.get('autoDetectGurmukhi') || '';

  // Redirect ANG searches to the ang viewer
  if (parseInt(type, 10) === SEARCH_TYPES.ANG) {
    if (typeof window !== 'undefined') {
      window.location.replace(toAngURL({ ang: q, source }));
    }
    return null;
  }

  const history = useMemo(() => {
    const searchStr = searchParams.toString();
    const initialPath = searchStr ? `/search?${searchStr}` : '/search';
    const h = createMemoryHistory({ initialEntries: [initialPath] });
    const originalPush = h.push.bind(h);
    const originalReplace = h.replace.bind(h);

    h.push = (path: string | { pathname?: string }) => {
      const url = typeof path === 'string' ? path : (path.pathname || '/');
      router.push(url);
      originalPush(path);
    };

    h.replace = (path: string | { pathname?: string }) => {
      const url = typeof path === 'string' ? path : (path.pathname || '/');
      router.replace(url);
      originalReplace(path);
    };

    return h;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const location = useMemo(() => ({
    pathname: '/search',
    search: searchParams.toString() ? `?${searchParams.toString()}` : '',
    hash: '',
    state: undefined,
    key: 'default',
  }), [searchParams]);

  return (
    <div id="app-root">
      <Router history={history}>
        <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
          <div className="app-main-content">
            <Layout
              defaultQuery={q}
              title="Search Results - SikhiToTheMax"
              location={location}
              history={history}
            >
              <Search
                q={q ? decodeURIComponent(q) : ''}
                type={parseInt(type, 10)}
                source={source}
                offset={parseInt(offset, 10)}
                writer={writer}
                raag={raag}
                autoDetectGurmukhi={!!autoDetectGurmukhi}
              />
            </Layout>
            <Notifier />
          </div>
          <AppSidebar />
        </GlobalHotKeys>
      </Router>
    </div>
  );
}
