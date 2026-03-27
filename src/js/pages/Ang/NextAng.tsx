'use client';

import React from 'react';
import { useSearchParams } from 'next/navigation';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import Ang from '@/pages/Ang';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
import BaaniPageLayout from '@/components/BaaniPageLayout';
import { SOURCES } from '@/constants';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextAng() {
  const searchParams = useSearchParams();

  const ang = searchParams.get('ang') || '';
  const source = searchParams.get('source') || '';
  const highlight = searchParams.get('highlight');

  const title = `Ang ${ang} of ${
    SOURCES[source] || SOURCES.G
  } Ang/Page Viewer - SikhiToTheMax`;

  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout defaultQuery={ang} title={title} isAng>
            <BaaniPageLayout>
              <Ang
                ang={parseInt(ang, 10)}
                source={source}
                highlight={highlight === null ? undefined : parseInt(highlight, 10)}
              />
            </BaaniPageLayout>
          </Layout>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </div>
  );
}
