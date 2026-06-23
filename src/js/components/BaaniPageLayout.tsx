'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';
import { Icon, SideLabeledButton } from '@sikhi-ui/core';
import SearchSidePanel from '@/components/Search/SearchSidePanel';
import { ShabadSettings } from '@/components/ShabadSettings';
import ShabadMeta from '@/components/ShabadMeta';
import ReviewTranslationsBanner from '@/components/ReviewTranslationsBanner';
import SettingsPanel from '@/components/SettingsPanel';
import ProgressBar from '@/components/ProgressBar';
import AutoScrollControl from '@/components/AutoScrollControl';
import { ShabadProvider } from '@/hooks';
import { setSearchPanelOpen } from '@/features/actions';
import { isShowAutoScrollRoute } from '@/util';
import { clickEvent, ACTIONS } from '@/util/analytics';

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
  const isShowAutoScroll = isShowAutoScrollRoute(pathname) && autoScrollMode;

  return (
    <ShabadProvider>
      <div className="shabad-page-layout">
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
          <ShabadSettings />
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
        <SettingsPanel />
        <ProgressBar />
      </div>
    </ShabadProvider>
  );
};

export default BaaniPageLayout;
