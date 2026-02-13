'use client';

import React, { useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import TermsOfService from '@/pages/TermsOfService';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextTermsOfService() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const history = useMemo(() => {
    const h = createMemoryHistory({ initialEntries: ['/terms-of-service'] });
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
    pathname: '/terms-of-service',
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
            <Layout title="Terms Of Service" location={location} history={history}>
              <TermsOfService />
            </Layout>
            <Notifier />
          </div>
          <AppSidebar />
        </GlobalHotKeys>
      </Router>
    </div>
  );
}
