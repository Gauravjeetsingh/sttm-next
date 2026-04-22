'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import Hukamnama from '@/pages/Hukamnama';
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

export default function NextHukamnama() {
  const searchParams = useSearchParams();
  const date = searchParams.get('date') || 'today';

  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout title="Hukamnama - SikhiToTheMax">
            <BaaniPageLayout>
              <Hukamnama date={date} />
            </BaaniPageLayout>
          </Layout>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </div>
  );
}
