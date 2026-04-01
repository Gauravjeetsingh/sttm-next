'use client';

import React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import Layout from '@/components/Layout';
import Ang from '@/pages/Ang';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
import BaaniPageLayout from '@/components/BaaniPageLayout';
import { PrimaryButton, Icon } from '@sikhi-ui/core';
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

  const maxAng = MAX_ANGS[source] || MAX_ANGS['G'];
  const hasPrevious = ang > 1;
  const hasNext = ang < maxAng;

  const goToPrevious = () => {
    if (hasPrevious) { clickEvent({ action: ACTIONS.ANG_NAVIGATION, label: 'previous' }); router.push(toAngURL({ ang: ang - 1, source })); }
  };
  const goToNext = () => {
    if (hasNext) { clickEvent({ action: ACTIONS.ANG_NAVIGATION, label: 'next' }); router.push(toAngURL({ ang: ang + 1, source })); }
  };

  const title = `Ang ${ang} of ${
    SOURCES[source] || SOURCES.G
  } Ang/Page Viewer - SikhiToTheMax`;

  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout defaultQuery={String(ang)} title={title} isAng>
            <BaaniPageLayout>
              <PrimaryButton
                variant="plain"
                mode="icon"
                shape="circle"
                className="shabad-nav-arrow"
                onClick={goToPrevious}
                disabled={!hasPrevious}
                aria-label="Previous Ang"
              >
                <Icon name="arrow-left" />
              </PrimaryButton>
              <Ang
                ang={ang}
                source={source}
                highlight={highlight === null ? undefined : parseInt(highlight, 10)}
              />
              <PrimaryButton
                variant="plain"
                mode="icon"
                shape="circle"
                className="shabad-nav-arrow"
                onClick={goToNext}
                disabled={!hasNext}
                aria-label="Next Ang"
              >
                <Icon name="arrow-right" />
              </PrimaryButton>
            </BaaniPageLayout>
          </Layout>
          <Notifier />
        </div>
        <AppSidebar />
      </GlobalHotKeys>
    </div>
  );
}
