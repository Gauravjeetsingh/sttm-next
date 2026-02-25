'use client';

import React from 'react';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import GranthIndex from '@/pages/GranthIndex';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

interface Props {
  title: string;
  pathname: string;
}

export default function NextGranthIndex({ title, pathname }: Props) {
  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout title={title}>
            <GranthIndex />
          </Layout>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </div>
  );
}
