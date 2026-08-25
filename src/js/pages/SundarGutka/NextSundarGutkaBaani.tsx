'use client';

import React, { useEffect } from 'react';
import { GlobalHotKeys, configure, type KeyMap } from 'react-hotkeys';
import Layout from '@/components/Layout';
import SundarGutka from '@/pages/SundarGutka';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
import BaaniPageLayout from '@/components/BaaniPageLayout';
import { updateSmartAppBannerMetaTags } from '@/util';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextSundarGutkaBaani() {
  useEffect(() => {
    updateSmartAppBannerMetaTags({
      appIdApple: '431446112',
      appIdGoogle: 'com.WahegurooNetwork.SundarGutka',
      appIconPath: '/assets/images/sundar-gutka-flat-icon.png',
    });
  }, []);

  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts as unknown as KeyMap} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout title="Sundar Gutka - SikhiToTheMax">
            <BaaniPageLayout>
              <SundarGutka />
            </BaaniPageLayout>
          </Layout>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </div>
  );
}
