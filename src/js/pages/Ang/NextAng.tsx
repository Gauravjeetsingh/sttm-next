'use client';

import React, { useMemo } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import Ang from '@/pages/Ang';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
import { SOURCES } from '@/constants';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextAng() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const ang = searchParams.get('ang') || '';
  const source = searchParams.get('source') || '';
  const highlight = searchParams.get('highlight');

  const history = useMemo(() => {
    const h = createMemoryHistory({ initialEntries: [pathname] });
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
    pathname,
    search: searchParams.toString() ? `?${searchParams.toString()}` : '',
    hash: '',
    state: undefined,
    key: 'default',
  }), [pathname, searchParams]);

  const title = `Ang ${ang} of ${
    SOURCES[source] || SOURCES.G
  } Ang/Page Viewer - SikhiToTheMax`;

  return (
    <div id="app-root">
      <Router history={history}>
        <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
          <div className="app-main-content">
            <Layout defaultQuery={ang} title={title} isAng location={location} history={history}>
              <Ang
                ang={parseInt(ang, 10)}
                source={source}
                highlight={highlight === null ? undefined : parseInt(highlight, 10)}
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
