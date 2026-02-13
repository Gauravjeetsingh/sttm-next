'use client';

import React, { useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import Home from '@/pages/Home';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextHome() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const history = useMemo(() => {
    const h = createMemoryHistory({ initialEntries: ['/'] });
    const originalPush = h.push.bind(h);
    const originalReplace = h.replace.bind(h);

    h.push = (path: string | { pathname?: string }) => {
      const url = typeof path === 'string' ? path : (path.pathname || '/');
      router.push(url);
      // Also update memory history so react-router context stays in sync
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
    pathname: '/',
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
            <Layout title="SikhiToTheMax" isHome location={location} history={history}>
              <Home isHome history={history} />
            </Layout>
            <Notifier />
          </div>
          <AppSidebar />
        </GlobalHotKeys>
      </Router>
    </div>
  );
}
