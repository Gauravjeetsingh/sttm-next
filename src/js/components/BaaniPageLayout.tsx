'use client';

import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';
import { Icon, SideLabeledButton } from '@sikhi-ui/core';
import { ShabadNavArrowLeft, ShabadNavArrowRight } from '@/components/ShabadNavArrows';
import SearchSidePanel from '@/components/Search/SearchSidePanel';
import ShabadToolbar from '@/components/ShabadToolbar';
import ShabadMeta from '@/components/ShabadMeta';
import SettingsPanel from '@/components/SettingsPanel';
import ProgressBar from '@/components/ProgressBar';
import AutoScrollControl from '@/components/AutoScrollControl';
import { ShabadProvider } from '@/hooks';
import { setSearchPanelOpen } from '@/features/actions';
import { isShowAutoScrollRoute } from '@/util';
import { clickEvent, ACTIONS } from '@/util/analytics';

interface NavArrowProps {
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
  previousLabel?: string;
  nextLabel?: string;
}

interface BaaniPageLayoutProps {
  children: React.ReactNode;
  defaultQuery?: string;
  showMeta?: boolean;
  navArrows?: NavArrowProps;
}

const BaaniPageLayout: React.FC<BaaniPageLayoutProps> = ({
  children,
  defaultQuery = '',
  showMeta = true,
  navArrows,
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
          <ShabadToolbar />
          {showMeta && <ShabadMeta />}
          <div className="shabad-content-viewer">
            {navArrows && !isSearchPanelOpen && (
              <ShabadNavArrowLeft
                hasPrevious={navArrows.hasPrevious}
                onPrevious={navArrows.onPrevious}
                previousLabel={navArrows.previousLabel}
              />
            )}
            {children}
            {navArrows && !isSearchPanelOpen && (
              <ShabadNavArrowRight
                hasNext={navArrows.hasNext}
                onNext={navArrows.onNext}
                nextLabel={navArrows.nextLabel}
              />
            )}
          </div>
        </div>
        {isShowAutoScroll && <AutoScrollControl />}
        <SettingsPanel />
        <ProgressBar />
      </div>
    </ShabadProvider>
  );
};

export default BaaniPageLayout;
