'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Router } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import { buildApiUrl } from '@sttm/banidb';
import Layout from '@/components/Layout';
import Shabad from '@/pages/Shabad';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextShabad() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const random = searchParams.get('random');
  const isRandom = random !== null && random === '';

  // Handle random shabad: fetch API to get a shabad ID, then hard-redirect.
  // This avoids passing random=true to ShabadContent which triggers a
  // React Router <Redirect> that conflicts with the Next.js router.
  const [resolving, setResolving] = useState(isRandom);

  useEffect(() => {
    if (!isRandom) return;

    const url = buildApiUrl({ random: true, API_URL: process.env.API_URL });
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        const shabadId = data?.shabadInfo?.shabadId;
        if (shabadId) {
          window.location.replace(`/shabad?id=${shabadId}`);
        } else {
          setResolving(false);
        }
      })
      .catch(() => setResolving(false));
  }, [isRandom]);

  const id = searchParams.get('id') || '';
  const q = searchParams.get('q') || '';
  const type = searchParams.get('type') || '';
  const highlightParam = searchParams.get('highlight');

  const highlight =
    highlightParam === null
      ? undefined
      : highlightParam.includes(',')
      ? highlightParam
      : parseInt(highlightParam, 10);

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

  // If no search params at all, redirect to /random
  if (typeof window !== 'undefined' && !window.location.search) {
    window.location.replace('/random');
  }

  // Show spinner while resolving random shabad
  if (resolving) {
    return <div id="app-root"><div className="spinner" /></div>;
  }

  return (
    <div id="app-root">
      <Router history={history}>
        <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
          <div className="app-main-content">
            <Layout defaultQuery={q} title="Shabad - SikhiToTheMax" location={location} history={history}>
              <Shabad
                random={false}
                id={id}
                q={q}
                type={type}
                highlight={highlight as string | number}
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
