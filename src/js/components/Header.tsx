import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { Icon, SideLabeledButton, PrimaryButton, DoodleLogo, useTheme, PopupMenu, useIsMobile } from '@sikhi-ui/core';

import { setSidebarOpen, setSearchPanelOpen } from '@/features/actions';
import { setRequestFiltersOpenInPanel, setSearchTabIndex, setRailSidePanel } from '@/features/search/searchSlice';
import { ROUTES } from '@/routes';
import { isShowFullscreenRoute } from '@/util';
import TabbedSearch from './Search/TabbedSearch';
import { BaniControllerPlayer } from './BaniControllerPlayer';
import { SyncPlayer } from './SyncPlayer';
import { useGetUser } from '@/hooks';
import { IUser } from '@/types/user';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { Adorner, Indicator } from '@sikhi-ui/core';

interface HeaderProps {
  isHome?: boolean;
  fullScreenMode?: boolean;
  defaultQuery?: string;
}

const HeaderActions: React.FC = () => {
  const { user } = useGetUser<IUser>();
  const { resolvedThemeKey, setTheme } = useTheme();
  const isDarkMode = resolvedThemeKey.includes('dark');
  const loginUrl = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(window.location.origin)}`;
  const profilePicture = "";

  const darkModeButton = (
    <PrimaryButton
      variant="link"
      shape="circle"
      mode="icon"
      size="sm"
      className="header-darkmode-btn"
      aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => {
        clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'dark_mode_toggle' });
        setTheme(isDarkMode ? 'khalis-blue-light' : 'khalis-blue-dark');
      }}
    >
      <Icon name={isDarkMode ? 'sun' : 'moon'} className="sui-icon--sm" />
    </PrimaryButton>
  );

  if (user) {
    return (
      <>
        {darkModeButton}
        <Adorner className="header-notification-adorner" bottomLeft={<Indicator color="red" />} placement="circle">
          <PrimaryButton
            variant="light"
            shape="circle"
            mode="icon"
            size='sm'
            aria-label="Notifications"
            className="header-notification-btn"
            onClick={() => clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'notifications' })}
          >
            <Icon name="bell" className="sui-icon--sm" />
          </PrimaryButton>
        </Adorner>
        <PopupMenu
          items={[
            {
              key: 'favourites',
              label: 'Favourites',
              icon: <Icon name="heart-solid" className="sui-icon--sm" />,
              onClick: () => {
                clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'favourites' });
                window.location.href = ROUTES.FAVOURITES;
              },
            },
            { key: 'divider', label: '', divider: true },
            {
              key: 'logout',
              label: 'Logout',
              icon: <Icon name="power" className="sui-icon--sm" />,
              danger: true,
              onClick: () => {
                clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'logout' });
                window.location.href = '/?logout=success';
              },
            },
          ]}
          placement="bottom-end"
        >
          <Adorner className="header-profile-adorner" bottomLeft={<Indicator color="green" />} placement="circle">
            <PrimaryButton
              variant="link"
              shape="circle"
              mode={profilePicture ? "image" : "icon"}
              size='sm'
              className="header-profile-btn"
              {...(profilePicture ? { imageSrc: profilePicture, imageAlt: "Profile" } : {})}
              aria-label={`${user?.firstname} ${user?.lastname}`}
            >
              {!profilePicture && <Icon name="user" className="sui-icon--sm" />}
            </PrimaryButton>
          </Adorner>
        </PopupMenu>
      </>
    );
  }

  return (
    <>
      {darkModeButton}
      <PrimaryButton
        variant="muted"
        aria-label="Sign In"
        shape='circle'
        size='sm'
        className="header-signin-btn"
        onClick={() => {
          clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'sign_in' });
          window.location.href = loginUrl;
        }}
      >
        Sign In
      </PrimaryButton>
    </>
  );
};

export const Header: React.FC<HeaderProps> = ({ isHome = false, fullScreenMode = false, defaultQuery = '' }) => {
  const dispatch = useDispatch();
  const isMobile = useIsMobile();
  const isSidebarOpen = useSelector((state: { isSidebarOpen: boolean }) => state.isSidebarOpen);
  const isSearchPanelOpen = useSelector((state: { isSearchPanelOpen: boolean }) => state.isSearchPanelOpen);
  const pathname = usePathname();

  // Mobile replacement for the desktop shabad-page rail: open the side panel
  // straight to the Search or Ask Khalis AI tab.
  const openPanelTab = (tabIndex: number, label: string) => {
    clickEvent({ action: ACTIONS.HEADER_SEARCH_PANEL_OPENED, label });
    dispatch(setRailSidePanel(null));
    dispatch(setSearchTabIndex(tabIndex));
    dispatch(setSearchPanelOpen(true));
  };
  // Any page that renders a shabad/bani viewer (shabad, ang, hukamnama,
  // sundar-gutka bani reading) — header search routes clicks into the
  // side panel and exposes filters on these routes.
  const isShabadViewerPage = isShowFullscreenRoute(pathname);
  const isSearchPage = pathname.includes(ROUTES.SEARCH);
  const isControllerPage = pathname.includes(ROUTES.CONTROLLER);
  const isSyncPage = pathname.includes(ROUTES.SYNC);
  const controllerNamespace = useSelector(
    (state: { controller?: { namespaceString: string } }) => state.controller?.namespaceString || ''
  );
  const syncNamespace = useSelector(
    (state: { sync?: { namespaceString: string } }) => state.sync?.namespaceString || ''
  );
  const showControllerPlayer = isControllerPage && Boolean(controllerNamespace);
  const showSyncPlayer = isSyncPage && Boolean(syncNamespace);
  const showHeaderSearch = !isHome && !isSearchPage && !isControllerPage && !isSyncPage;

  const openSidebar = () => {
    clickEvent({ action: ACTIONS.SIDEBAR_OPENED, label: `page:${window.location.pathname}` });
    dispatch(setSidebarOpen(true));
  };
  if (fullScreenMode) {
    return null;
  }

  return (
    <div
      id="nav-bar"
      className={`header no-select ${isHome ? 'header-clean' : ''} ${showControllerPlayer || showSyncPlayer ? 'header--controller' : ''}`}
    >
      <Link href="/" aria-label="back to home" style={{
        opacity: isHome ? 0 : 1,
        pointerEvents: isHome ? 'none' : 'auto'
      }}>
        <DoodleLogo height={48} width={150} />
      </Link>
      <div className="header-search">
        {showControllerPlayer ? (
          <BaniControllerPlayer namespaceString={controllerNamespace} />
        ) : showSyncPlayer ? (
          <SyncPlayer namespaceString={syncNamespace} />
        ) : (
          showHeaderSearch && !(isShabadViewerPage && isSearchPanelOpen) && (
            <div
              onClick={isShabadViewerPage ? (e) => {
                // Filter-button clicks should land the user in the side
                // panel with filters expanded. Everything else just opens
                // the panel as before.
                const isFilterClick = !!(e.target as HTMLElement)
                  ?.closest?.('.sui-search-bar__filter-btn');
                if (isFilterClick) {
                  dispatch(setRequestFiltersOpenInPanel(true));
                }
                clickEvent({ action: ACTIONS.HEADER_SEARCH_PANEL_OPENED, label: isFilterClick ? 'header_filters' : 'header_search' });
                dispatch(setSearchPanelOpen(true));
              } : undefined}
            >
              <TabbedSearch
                defaultQuery={defaultQuery}
                compact
                wrapperVariant="default"
                isShowFullResults={!isShabadViewerPage}
                // Filter UI is noisy in the global header — hide it
                // everywhere except shabad-viewer routes (shabad, ang,
                // hukamnama, sundar-gutka bani), where readers can
                // refine the already-open side-panel search.
                hideFilters={!isShabadViewerPage}
              />
            </div>
          )
        )}
      </div>
      <div className="header-section header-section--right">
        {isMobile && isShabadViewerPage && !isSearchPanelOpen && (
          <div className="header-shabad-panels">
            <PrimaryButton
              variant="plain"
              mode="icon"
              size="sm"
              aria-label="Search"
              onClick={() => openPanelTab(0, 'header_search')}
            >
              <Icon name="search" className="sui-icon--sm" />
            </PrimaryButton>
            <PrimaryButton
              variant="plain"
              mode="icon"
              size="sm"
              aria-label="Ask Khalis AI"
              onClick={() => openPanelTab(1, 'header_ask_khalis_ai')}
            >
              <Icon name="asterisk-waves" className="sui-icon--sm" />
            </PrimaryButton>
          </div>
        )}
        <HeaderActions />
        {!isSidebarOpen && (
          <SideLabeledButton
            className="header-menu-btn"
            label="Menu"
            size='sm'
            icon={<Icon name="hamburger" />}
            direction="left"
            variant='filled'
            onClick={openSidebar}
          />
        )}
        <PrimaryButton
          className='header-menu-btn-mobile'
          mode='icon'
          size='sm'
          shape='circle'
          onClick={openSidebar}
        >
          <Icon name="hamburger" />
        </PrimaryButton>
      </div>
    </div>
  );
};
