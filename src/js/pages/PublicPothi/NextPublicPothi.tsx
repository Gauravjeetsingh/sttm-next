'use client';

import React from 'react';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import PublicPothiFolder from '@/pages/PublicPothi/PublicPothiFolder';
import BaaniPageLayout from '@/components/BaaniPageLayout';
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
  ownerId: string;
  folderId: string;
}

export default function NextPublicPothi({ ownerId, folderId }: Props) {
  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout title="Shared Pothi - SikhiToTheMax">
            <BaaniPageLayout showMeta={false}>
              <PublicPothiFolder ownerId={ownerId} folderId={folderId} />
            </BaaniPageLayout>
          </Layout>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </div>
  );
}
