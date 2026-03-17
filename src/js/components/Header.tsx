import React from 'react';
import Link from 'next/link';
import { useSelector, useDispatch } from 'react-redux';
import { Icon, SideLabeledButton, PrimaryButton, DoodleLogo, useTheme } from '@sikhi-ui/core';

import { setSidebarOpen, setSearchPanelOpen } from '@/features/actions';
import { useGetUser } from '@/hooks';
import { IUser } from '@/types/user';
import { clickEvent, ACTIONS } from '@/util/analytics';
import { ROUTES } from '@/routes';
import { Adorner, Indicator } from '@sikhi-ui/core';

interface HeaderProps {
  isHome?: boolean;
  isController?: boolean;
  fullScreenMode?: boolean;
}

const HeaderActions: React.FC = () => {
  const { user } = useGetUser<IUser>();
  const { resolvedThemeKey, setTheme } = useTheme();
  const isDarkMode = resolvedThemeKey.includes('dark');
  const loginUrl = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(window.location.origin)}`;
  const profilePicture = "";

  const darkModeButton = (
    <PrimaryButton
      variant="ghost"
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
      <Icon name={isDarkMode ? 'sun' : 'moon'} className="sui-icon--base" />
    </PrimaryButton>
  );

  if (user) {
    return (
      <>
        {darkModeButton}
        <Adorner className="header-notification-adorner" bottomLeft={<Indicator color="red" />} placement="circle">
          <PrimaryButton
            variant="ghost"
            shape="circle"
            mode="icon"
            size='sm'
            aria-label="Notifications"
            className="header-notification-btn"
            onClick={() => clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'notifications' })}
          >
            <Icon name="bell" className="sui-icon--base" />
          </PrimaryButton>
        </Adorner>
        <Adorner className="header-profile-adorner" bottomLeft={<Indicator color="green" />} placement="circle">
          <PrimaryButton
            variant="ghost"
            shape="circle"
            mode={profilePicture ? "image" : "icon"}
            size='sm'
            className="header-profile-btn"
            onClick={() => {
              clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'profile' });
              window.location.href = ROUTES.FAVOURITES;
            }}
            {...(profilePicture ? { imageSrc: profilePicture, imageAlt: "Profile" } : {})}
            aria-label={`${user?.firstname} ${user?.lastname}`}
          >
            {!profilePicture && <Icon name="user" className="sui-icon--base" />}
          </PrimaryButton>
        </Adorner>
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

export const Header: React.FC<HeaderProps> = ({ isHome = false, isController = false, fullScreenMode = false }) => {
  const dispatch = useDispatch();
  const isSidebarOpen = useSelector((state: { isSidebarOpen: boolean }) => state.isSidebarOpen);
  const isSearchOpen = useSelector((state: { isSearchPanelOpen: boolean }) => state.isSearchPanelOpen);

  const openSidebar = () => {
    clickEvent({ action: ACTIONS.SIDEBAR_OPENED, label: `page:${window.location.pathname}` });
    dispatch(setSidebarOpen(true));
  };
  if (fullScreenMode) {
    return null;
  }

  if (isController) {
    return (
      <div className="header no-select" id="controller-bar">
        <div className="header-wrapper row controller-header">
          <div className="header-title">
            <Link id="sync-logo" href="/" aria-label="back to home" />
            <span className="logo-text">
              <span className="bolder">Bani</span> Controller
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id="nav-bar"
      className={`header no-select ${isHome ? 'header-clean' : ''}`}
    >
      {!isHome && (
        <div className="header-section">
          {isSearchOpen ? (
            <PrimaryButton
              key={0}
              className='header-close-search-btn'
              variant="ghost"
              size='sm'
              aria-label="Close"
              onClick={() => dispatch(setSearchPanelOpen(false))}
            >
              <Icon name="left-arrow" className="sui-icon--base" />
              Close Search
            </PrimaryButton>
          ) : (
            <PrimaryButton
              key={1}
              mode='icon'
              size='sm'
              shape='circle'
              onClick={() => {
                clickEvent({ action: ACTIONS.TOP_NAV_CLICKED, label: 'search_btn' });
                dispatch(setSearchPanelOpen(true));
              }}
            >
              <Icon name="search" />
            </PrimaryButton>
          )}
        </div>
      )}
      <Link href="/" aria-label="back to home" style={{ opacity: isHome ? 0 : 1 }}>
        <DoodleLogo height={48} width={150} />
      </Link>
      <div className="header-section">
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
