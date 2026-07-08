'use client';

import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { usePathname, useSearchParams } from 'next/navigation';
import { Icon, SideNav, useIsMobile, cn } from '@sikhi-ui/core';
import SearchSidePanel from '@/components/Search/SearchSidePanel';
import { SundarGutkaSidePanel } from '@/pages/SundarGutka/SundarGutkaSidePanel';
import { BaniIndexSidePanel } from '@/pages/BaniIndex/BaniIndexSidePanel';
import { ShabadSettings } from '@/components/ShabadSettings';
import ShabadMeta from '@/components/ShabadMeta';
import ReviewTranslationsBanner from '@/components/ReviewTranslationsBanner';
import SettingsPanel from '@/components/SettingsPanel';
import ProgressBar from '@/components/ProgressBar';
import AutoScrollControl from '@/components/AutoScrollControl';
import { ShabadProvider, useImmersiveReading } from '@/hooks';
import { setSearchPanelOpen } from '@/features/actions';
import { setSearchTabIndex, setRailSidePanel, RailSidePanel } from '@/features/search/searchSlice';
import { isShowAutoScrollRoute } from '@/util';
import { clickEvent, ACTIONS } from '@/util/analytics';

// Side panels reachable from the shabad-page rail. Search / Khalis AI reuse the
// existing SearchSidePanel (its two tabs); Gutka / Index are their own panels.
type RailKey = 'search' | 'khalis-ai' | 'gutka' | 'index';

const RAIL_ITEMS: { key: RailKey; label: string; icon: React.ReactNode }[] = [
  { key: 'search', label: 'Search', icon: <Icon name="search" size={24} /> },
  { key: 'khalis-ai', label: 'Khalis AI', icon: <Icon name="asterisk-waves" size={24} /> },
  { key: 'gutka', label: 'Gutka', icon: <Icon name="sundar-gutka" size={24} /> },
  { key: 'index', label: 'Index', icon: <Icon name="bani-index" size={24} /> },
];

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
  const isMobile = useIsMobile();
  const isSearchPanelOpen = useSelector((state: { isSearchPanelOpen: boolean }) => state.isSearchPanelOpen);
  const searchTabIndex = useSelector((state: any) => state.search?.searchTabIndex ?? 0);
  const railSidePanel = useSelector((state: any) => state.search?.railSidePanel ?? null) as RailSidePanel;
  const autoScrollMode = useSelector((state: any) => state.autoScrollMode);
  const isShowAutoScroll = isShowAutoScrollRoute(pathname) && autoScrollMode;
  const immersiveReading = useSelector((state: any) => state.immersiveReading);
  const fullScreenMode = useSelector((state: any) => state.fullScreenMode);

  // Hide-on-scroll reading mode: slides the chrome away on scroll-down and
  // back on scroll-up (no-op while the setting is off).
  useImmersiveReading(immersiveReading);

  // The side panel opens by default only when arriving via the search or
  // Ask-AI flow (both `q` AND `type` in the URL). Every other shabad-showing
  // page — hukamnama, ang, pothi, sundar gutka, a direct shabad link — starts
  // with it closed.
  const searchParams = useSearchParams();
  const searchQ = searchParams.get('q');
  const searchType = searchParams.get('type');
  useEffect(() => {
    dispatch(setSearchPanelOpen(!!(searchQ && searchType)));
  }, [searchQ, searchType, dispatch]);

  // Sundar Gutka pages open the Gutka rail panel by default. Fullscreen
  // (Present) closes every panel so the reading area is distraction-free — and
  // the rail wrapper collapses to width 0 (no leftover border).
  const isSundarGutka = pathname?.includes('/sundar-gutka') ?? false;
  useEffect(() => {
    if (fullScreenMode) {
      dispatch(setRailSidePanel(null));
      dispatch(setSearchPanelOpen(false));
    } else if (isSundarGutka) {
      dispatch(setRailSidePanel('gutka'));
    }
  }, [fullScreenMode, isSundarGutka, dispatch]);

  // Which rail item is highlighted: a Gutka/Index panel wins, else the open
  // search panel maps to its active tab.
  const activeRailKey: RailKey | undefined =
    railSidePanel === 'gutka'
      ? 'gutka'
      : railSidePanel === 'index'
        ? 'index'
        : isSearchPanelOpen
          ? searchTabIndex === 1 ? 'khalis-ai' : 'search'
          : undefined;

  const openRailPanel = (key: RailKey) => {
    switch (key) {
      case 'search':
        dispatch(setRailSidePanel(null));
        dispatch(setSearchTabIndex(0));
        dispatch(setSearchPanelOpen(true));
        break;
      case 'khalis-ai':
        dispatch(setRailSidePanel(null));
        dispatch(setSearchTabIndex(1));
        dispatch(setSearchPanelOpen(true));
        break;
      case 'gutka':
        dispatch(setSearchPanelOpen(false));
        dispatch(setRailSidePanel('gutka'));
        break;
      case 'index':
        dispatch(setSearchPanelOpen(false));
        dispatch(setRailSidePanel('index'));
        break;
    }
  };

  const handleRailSelect = (key: string) => {
    clickEvent({ action: ACTIONS.SHOW_RESULTS_CLICKED, label: `rail:${key}` });
    // Clicking the active item closes the open panel.
    if (key === activeRailKey) {
      dispatch(setSearchPanelOpen(false));
      dispatch(setRailSidePanel(null));
      return;
    }
    openRailPanel(key as RailKey);
  };

  return (
    <ShabadProvider>
      <div className="shabad-page-layout">
        {!isMobile && (
          <SideNav
            className="shabad-rail"
            items={RAIL_ITEMS}
            activeKey={activeRailKey}
            onSelect={handleRailSelect}
          />
        )}
        <SearchSidePanel defaultQuery={defaultQuery} />
        {/* Always mounted so they can slide open (width animation), matching
            the Search / Khalis-AI panel. */}
        <div
          className={cn(
            'rail-side-panel rail-side-panel--gutka',
            railSidePanel === 'gutka' && 'rail-side-panel--open',
          )}
        >
          <div className="rail-side-panel__inner">
            <SundarGutkaSidePanel />
          </div>
        </div>
        <div
          className={cn(
            'rail-side-panel rail-side-panel--index',
            railSidePanel === 'index' && 'rail-side-panel--open',
          )}
        >
          <div className="rail-side-panel__inner">
            <BaniIndexSidePanel />
          </div>
        </div>
        <div className="shabad-page-content">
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
