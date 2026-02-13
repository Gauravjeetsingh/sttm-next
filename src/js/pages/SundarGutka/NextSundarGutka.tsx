'use client';

import React, { useEffect, useMemo } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { Router, Switch, Route } from 'react-router-dom';
import { createMemoryHistory } from 'history';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import SundarGutka from '@/pages/SundarGutka';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
import { updateSmartAppBannerMetaTags } from '@/util';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextSundarGutka() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    updateSmartAppBannerMetaTags({
      appIdApple: 431446112,
      appIdGoogle: 'com.WahegurooNetwork.SundarGutka',
      appIconPath: '/assets/images/sundar-gutka-flat-icon.png',
    });
  }, []);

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

  return (
    <div id="app-root">
      <Router history={history}>
        <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
          <div className="app-main-content">
            <Layout title="Sundar Gutka - SikhiToTheMax" location={location} history={history}>
              <Switch>
                <Route
                  path="/sundar-gutka"
                  render={(routeProps) => <SundarGutka {...routeProps} />}
                />
              </Switch>
            </Layout>
            <Notifier />
          </div>
          <AppSidebar />
        </GlobalHotKeys>
      </Router>
    </div>
  );
}
