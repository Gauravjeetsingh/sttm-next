'use client';

import React from 'react';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import Sync from '@/pages/Sync';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
import BaaniPageLayout from '@/components/BaaniPageLayout';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextSync() {
  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout title="Sync - SikhiToTheMax">
            <Sync />
          </Layout>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </div>
  );
}
