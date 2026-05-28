'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { GlobalHotKeys, configure } from 'react-hotkeys';
import { buildApiUrl } from '@sttm/banidb';
import Layout from '@/components/Layout';
import Shabad from '@/pages/Shabad';
import { AppSidebar } from '@/components/AppSidebar';
import { Notifier } from '@/components/Notifier';
import { GlobalHandlers, GlobalShortcuts } from '@/Shortcuts';
import { useShabadNavigation } from '@/hooks';
import BaaniPageLayout from '@/components/BaaniPageLayout';
import { setSearchPanelOpen } from '@/features/actions';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { ROUTES } from '@/routes';
import { SEARCH_TYPES } from '@/constants';

configure({
  defaultKeyEvent: 'keydown',
  defaultComponent: 'div',
  ignoreTags: ['input', 'dialog', 'textarea'],
  defaultTabIndex: -1,
});

export default function NextShabad() {
  const searchParams = useSearchParams();

  const random = searchParams.get('random');
  const isRandom = random !== null && random === '';

  // Handle random shabad: fetch API to get a shabad ID, then hard-redirect.
  // This avoids passing random=true to ShabadContent which triggers a
  // React Router <Redirect> that conflicts with the Next.js router.
  const [resolving, setResolving] = useState(isRandom);

  useEffect(() => {
    if (!isRandom) return;

    const url = buildApiUrl({ random: true, API_URL: process.env.API_URL });
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        const shabadId = data?.shabadInfo?.shabadId;
        if (shabadId) {
          window.location.replace(`${ROUTES.SHABAD}?id=${shabadId}`);
        } else {
          setResolving(false);
        }
      })
      .catch(() => setResolving(false));
  }, [isRandom]);

  const id = searchParams.get('id') || '';
  const { hasPrevious, hasNext, goToPrevious, goToNext } = useShabadNavigation(id);
  const dispatch = useDispatch();

  const q = searchParams.get('q') || '';
  const type = searchParams.get('type') || '';
  const isAISearch = parseInt(type, 10) === SEARCH_TYPES.ASK_A_QUESTION;

  // Open the side panel only for search-bar arrivals (both `q` AND
  // `type` set); close it on in-code link navigations.
  useEffect(() => {
    dispatch(setSearchPanelOpen(!!(q && type)));
  }, [q, type, dispatch]);
  const highlightParam = searchParams.get('highlight');

  const highlight =
    highlightParam === null
      ? undefined
      : highlightParam.includes(',')
        ? highlightParam
        : parseInt(highlightParam, 10);

  // If no search params at all, redirect to /random
  if (typeof window !== 'undefined' && !id && !isRandom) {
    window.location.replace(ROUTES.RANDOM);
  }

  // Show spinner while resolving random shabad
  if (resolving) {
    return <div id="app-root"><div className="spinner" /></div>;
  }

  return (
    <div id="app-root">
      <GlobalHotKeys keyMap={GlobalShortcuts} handlers={GlobalHandlers}>
        <div className="app-main-content">
          <Layout defaultQuery={isAISearch ? '' : q} title="Shabad - SikhiToTheMax">
            <BaaniPageLayout defaultQuery={q}>
              <Shabad
                random={false}
                id={id}
                q={q}
                type={type}
                highlight={highlight as string | number}
                navArrows={{
                  hasPrevious,
                  hasNext,
                  onPrevious: () => { clickEvent({ action: ACTIONS.SHABAD_NAVIGATION, label: 'previous' }); goToPrevious(); },
                  onNext: () => { clickEvent({ action: ACTIONS.SHABAD_NAVIGATION, label: 'next' }); goToNext(); },
                  previousLabel: 'Previous Shabad',
                  nextLabel: 'Next Shabad',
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
