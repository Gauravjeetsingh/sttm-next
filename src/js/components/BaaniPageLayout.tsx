'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';
import { Icon, SideLabeledButton, useOverlap } from '@sikhi-ui/core';
import FloatingMergedControls from '@/components/FloatingMergedControls';
import SearchSidePanel from '@/components/Search/SearchSidePanel';
import ShabadToolbar from '@/components/ShabadToolbar';
import ShabadMeta from '@/components/ShabadMeta';
import ReviewTranslationsBanner from '@/components/ReviewTranslationsBanner';
import SettingsPanel from '@/components/SettingsPanel';
import ProgressBar from '@/components/ProgressBar';
import AutoScrollControl from '@/components/AutoScrollControl';
import { ShabadProvider } from '@/hooks';
import { setSearchPanelOpen } from '@/features/actions';
import { isShowAutoScrollRoute } from '@/util';
import { clickEvent, ACTIONS } from '@/util/analytics';

const MERGE_THRESHOLD = 0.15;

interface BaaniPageLayoutProps {
  children: React.ReactNode;
  defaultQuery?: string;
  showMeta?: boolean;
}

const BaaniPageLayout: React.FC<BaaniPageLayoutProps> = ({
  children,
  defaultQuery = '',
  showMeta = true,
}) => {
  const dispatch = useDispatch();
  const pathname = usePathname();
  const isSearchPanelOpen = useSelector((state: { isSearchPanelOpen: boolean }) => state.isSearchPanelOpen);
  const autoScrollMode = useSelector((state: any) => state.autoScrollMode);
  const showShabadAudioPlayer = useSelector((state: any) => state.showShabadAudioPlayer);
  const isShowAutoScroll = isShowAutoScrollRoute(pathname) && autoScrollMode;

  // Both floating controls (auto-scroll + audio player) render at the
  // bottom of the viewport. When they overlap by > MERGE_THRESHOLD, we
  // collapse them into a single merged surface. The two originals stay
  // in the DOM with visibility: hidden so their rects keep computing,
  // which keeps useOverlap stable (no flap loop on remount).
  const autoScrollRef = useRef<HTMLElement | null>(null);
  const audioPlayerRef = useRef<HTMLElement | null>(null);
  const [, forceRefresh] = useState(0);
  useEffect(() => {
    if (!isShowAutoScroll && !showShabadAudioPlayer) return;
    let cancelled = false;
    const find = () => {
      if (cancelled) return;
      const a = document.querySelector<HTMLElement>('.auto-scroll-control-host--floating');
      const p = document.querySelector<HTMLElement>('.hukamnama-audio--shown');
      const changed = autoScrollRef.current !== a || audioPlayerRef.current !== p;
      autoScrollRef.current = a;
      audioPlayerRef.current = p;
      if (changed) forceRefresh((n) => n + 1);
    };
    find();
    const id = window.setInterval(find, 500);
    return () => { cancelled = true; window.clearInterval(id); };
  }, [isShowAutoScroll, showShabadAudioPlayer]);
  const overlap = useOverlap(autoScrollRef, audioPlayerRef);
  // Merge only when BOTH floating UIs are active (their flags are on)
  // AND their rects actually overlap. Toggling one off should leave the
  // other rendered standalone.
  const bothActive = isShowAutoScroll && showShabadAudioPlayer;
  const isMerged =
    bothActive &&
    !!autoScrollRef.current &&
    !!audioPlayerRef.current &&
    overlap > MERGE_THRESHOLD;

  return (
    <ShabadProvider>
      <div className={`shabad-page-layout${isMerged ? ' shabad-page-layout--floating-merged' : ''}`}>
        <SearchSidePanel defaultQuery={defaultQuery} />
        <div className="shabad-page-content">
          {!isSearchPanelOpen && (
            <SideLabeledButton
              className="show-results-btn"
              label="Show Results"
              icon={<Icon name="panel-right-close" />}
              direction="right"
              variant="filled"
              size="sm"
              onClick={() => { clickEvent({ action: ACTIONS.SHOW_RESULTS_CLICKED, label: 'show_results' }); dispatch(setSearchPanelOpen(true)); }}
            />
          )}
          <ShabadToolbar />
          {showMeta && <ShabadMeta />}
          <ReviewTranslationsBanner />
          <div className="shabad-content-viewer">
            {children}
          </div>
        </div>
        {isShowAutoScroll && (
          <div className="auto-scroll-control-host--floating">
            <AutoScrollControl />
          </div>
        )}
        {isMerged && <FloatingMergedControls />}
        <SettingsPanel />
        <ProgressBar />
      </div>
    </ShabadProvider>
  );
};

export default BaaniPageLayout;
