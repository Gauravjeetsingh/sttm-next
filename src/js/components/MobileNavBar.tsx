import React from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { NavBar, Icon } from '@sikhi-ui/core';

import { useGetUser } from '@/hooks';
import { IUser } from '@/types/user';

export const MobileNavBar: React.FC = () => {
  const history = useHistory();
  const { pathname } = useLocation();
  const { user } = useGetUser<IUser>();
  const loginUrl = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(window.location.origin)}`;

  const isHome = pathname === '/';

  return (
    <NavBar className="mobile-navbar">
      <NavBar.Item
        icon={<Icon name="pothi" size={24} />}
        isActive={isHome}
        aria-label="Home"
        onClick={() => history.push('/')}
      />
      <NavBar.Item
        icon={<Icon name="search" size={24} />}
        isActive={pathname.startsWith('/search')}
        aria-label="Search"
        onClick={() => history.push('/')}
      />
      <NavBar.Item
        icon={<Icon name="notification" size={24} />}
        aria-label="Notifications"
      />
      <NavBar.Item
        icon={<Icon name="settings" size={24} />}
        aria-label="Settings"
      />
      <NavBar.Item
        icon={<Icon name="user" size={24} />}
        isActive={pathname.startsWith('/user')}
        aria-label="Profile"
        onClick={() => {
          if (user) {
            window.location.href = '/user/favourite-shabads';
          } else {
            window.location.href = loginUrl;
          }
        }}
      />
    </NavBar>
  );
};
