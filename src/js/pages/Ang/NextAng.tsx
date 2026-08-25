'use client';

import React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { GlobalHotKeys, configure, type KeyMap } from 'react-hotkeys';
import Layout from '@/components/Layout';
import Ang from '@/pages/Ang';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
import BaaniPageLayout from '@/components/BaaniPageLayout';
import { toAngURL } from '@/util';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { SOURCES, MAX_ANGS } from '@/constants';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextAng() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const ang = parseInt(searchParams.get('ang') || '1', 10);
  const source = searchParams.get('source') || 'G';
  const highlight = searchParams.get('highlight');

  const maxAng = MAX_ANGS[source as keyof typeof MAX_ANGS] || MAX_ANGS['G'];
  const hasPrevious = ang > 1;
  const hasNext = ang < maxAng;

  const goToPrevious = () => {
    if (hasPrevious) { clickEvent({ action: ACTIONS.ANG_NAVIGATION, label: 'previous' }); router.push(toAngURL({ ang: ang - 1, source })); }
  };
  const goToNext = () => {
    if (hasNext) { clickEvent({ action: ACTIONS.ANG_NAVIGATION, label: 'next' }); router.push(toAngURL({ ang: ang + 1, source })); }
  };

  const title = `Ang ${ang} of ${
    SOURCES[source as keyof typeof SOURCES] || SOURCES.G
  } Ang/Page Viewer - SikhiToTheMax`;

  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts as unknown as KeyMap} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout defaultQuery={String(ang)} title={title}>
            <BaaniPageLayout>
              <Ang
                ang={ang}
                source={source as keyof typeof SOURCES}
                highlight={highlight === null ? undefined : parseInt(highlight, 10)}
                navArrows={{
                  hasPrevious,
                  hasNext,
                  onPrevious: goToPrevious,
                  onNext: goToNext,
                  previousLabel: 'Previous Ang',
                  nextLabel: 'Next Ang',
                }}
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
