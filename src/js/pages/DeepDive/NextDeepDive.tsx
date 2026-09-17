'use client';

import React from 'react';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import DeepDive from '@/pages/DeepDive';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextDeepDive({
  verseIds,
  shabadHint = null,
}: {
  verseIds: number[];
  shabadHint?: number | null;
}) {
  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
        <div className="app-main-content">
          {/* The page names itself after the selected line once it is known
              (see pages/DeepDive); ids never show. */}
          <Layout title="Explore Gurbani - SikhiToTheMax">
            {/* Keyed by the selection: a dive from a card is a new page, not
                the old one with new ids. */}
            <DeepDive
              key={verseIds.join(',')}
              verseIds={verseIds}
              shabadHint={shabadHint}
            />
          </Layout>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </div>
  );
}
