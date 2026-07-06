'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { PrimaryButton, LabeledButton, Icon } from '@sikhi-ui/core';

import { setSidebarOpen, setSearchPanelOpen } from '@/features/actions';
import { setSearchTabIndex, setRailSidePanel } from '@/features/search/searchSlice';
import { clickEvent, ACTIONS } from '@/util/analytics';

// Dedicated header for shabad-viewer pages: a back button on the left; Search,
// Khalis AI and Menu labeled buttons on the right. (Icons are placeholders.)
export const ShabadHeader: React.FC = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const isSearchPanelOpen = useSelector((state: { isSearchPanelOpen: boolean }) => state.isSearchPanelOpen);
  const railSidePanel = useSelector((state: { search?: { railSidePanel?: string | null } }) => state.search?.railSidePanel ?? null);

  const openPanelTab = (tabIndex: number, label: string) => {
    clickEvent({ action: ACTIONS.HEADER_SEARCH_PANEL_OPENED, label });
    dispatch(setRailSidePanel(null));
    dispatch(setSearchTabIndex(tabIndex));
    dispatch(setSearchPanelOpen(true));
  };

  // Back closes an open side panel first; otherwise navigates back.
  const handleBack = () => {
    if (isSearchPanelOpen) {
      dispatch(setSearchPanelOpen(false));
      return;
    }
    if (railSidePanel) {
      dispatch(setRailSidePanel(null));
      return;
    }
    router.back();
  };

  // Hidden in fullscreen (Present) mode for a distraction-free reading area
  // (same redux signal the main Header and settings bottom bar hide on).
  const fullScreenMode = useSelector((state: { fullScreenMode: boolean }) => state.fullScreenMode);
  if (fullScreenMode) return null;

  return (
    <header className="shabad-header">
      <div className="shabad-header__left">
        <PrimaryButton
          variant="plain"
          mode="icon"
          size="xs"
          className="shabad-header__back"
          aria-label="Back"
          onClick={handleBack}
        >
          <Icon name="left-arrow" className="sui-icon--base" />
        </PrimaryButton>
      </div>

      <div className="shabad-header__right">
        <LabeledButton
          title="Search"
          icon={<Icon name="search" className="sui-icon--sm" />}
          variant="frost"
          shape="circle"
          size="sm"
          onClick={() => openPanelTab(0, 'shabad_header_search')}
        />
        <LabeledButton
          title="Khalis AI"
          icon={<Icon name="message" className="sui-icon--sm" />}
          variant="frost"
          shape="circle"
          size="sm"
          onClick={() => openPanelTab(1, 'shabad_header_khalis_ai')}
        />
        <LabeledButton
          title="Menu"
          icon={<Icon name="hamburger" />}
          variant="cloudy"
          shape="circle"
          size="sm"
          onClick={() => {
            clickEvent({ action: ACTIONS.SIDEBAR_OPENED, label: 'shabad_header_menu' });
            dispatch(setSidebarOpen(true));
          }}
        />
      </div>
    </header>
  );
};

export default ShabadHeader;
