import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { NavBar, Icon } from '@sikhi-ui/core';

import { useGetUser } from '@/hooks';
import { IUser } from '@/types/user';
import { ROUTES } from '@/routes';

export const MobileNavBar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useGetUser<IUser>();
  const loginUrl = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(window.location.origin)}`;

  const isHome = pathname === ROUTES.HOME;

  return (
    <NavBar className="mobile-navbar">
      <NavBar.Item
        icon={<Icon name="search" />}
        isActive={isHome || pathname.startsWith(ROUTES.SEARCH)}
        aria-label="Search"
        onClick={() => router.push(ROUTES.HOME)}
      />
      <NavBar.Item
        icon={<Icon name="sundar-gutka" />}
        isActive={pathname.startsWith(ROUTES.SUNDAR_GUTKA)}
        aria-label="Sundar Gutka"
        onClick={() => router.push(ROUTES.SUNDAR_GUTKA)}
      />
      <NavBar.Item
        icon={<Icon name="bell" />}
        aria-label="Notifications"
      />
      <NavBar.Item
        icon={<Icon name="cog" />}
        aria-label="Settings"
      />
      <NavBar.Item
        icon={<Icon name="user" />}
        isActive={pathname.startsWith('/user')}
        aria-label="Profile"
        onClick={() => {
          if (user) {
            window.location.href = ROUTES.FAVOURITES;
          } else {
            window.location.href = loginUrl;
          }
        }}
      />
    </NavBar>
  );
};
