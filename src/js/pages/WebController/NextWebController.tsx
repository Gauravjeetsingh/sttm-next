'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { GlobalHotKeys, configure, type KeyMap } from 'react-hotkeys';
import Layout from '@/components/Layout';
import WebControllerPage from '@/pages/WebController';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
import { TEXTS } from '@/constants';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextWebController() {
  const pathname = usePathname();

  const codeRegex = /[A-Za-z]{3}-[A-Za-z]{3}/;
  const segments = pathname.split('/');
  const rawNamespace = segments[2] || '';
  const namespaceString = codeRegex.test(rawNamespace) ? rawNamespace : '';

  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts as unknown as KeyMap} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout title={`${TEXTS.CONTROLLER} - SikhiToTheMax`}>
            <WebControllerPage namespaceString={namespaceString} />
          </Layout>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </div>
  );
}
