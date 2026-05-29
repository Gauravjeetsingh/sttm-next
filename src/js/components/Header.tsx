import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { Icon, SideLabeledButton, PrimaryButton, DoodleLogo, useTheme, PopupMenu } from '@sikhi-ui/core';

import { setSidebarOpen, setSearchPanelOpen } from '@/features/actions';
import { ROUTES } from '@/routes';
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
  const isSidebarOpen = useSelector((state: { isSidebarOpen: boolean }) => state.isSidebarOpen);
  const isSearchPanelOpen = useSelector((state: { isSearchPanelOpen: boolean }) => state.isSearchPanelOpen);
  const pathname = usePathname();
  const isShabadPage = pathname.includes(ROUTES.SHABAD);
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
          showHeaderSearch && !(isShabadPage && isSearchPanelOpen) && (
            <div onClick={isShabadPage ? () => { clickEvent({ action: ACTIONS.HEADER_SEARCH_PANEL_OPENED, label: 'header_search' }); dispatch(setSearchPanelOpen(true)); } : undefined}>
              <TabbedSearch
                defaultQuery={defaultQuery}
                compact
                plain
                isShowFullResults={!isShabadPage}
              />
            </div>
          )
        )}
      </div>
      <div className="header-section header-section--right">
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
