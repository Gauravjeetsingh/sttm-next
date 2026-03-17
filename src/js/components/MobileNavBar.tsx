import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { NavBar, Icon } from '@sikhi-ui/core';

import { useGetUser } from '@/hooks';
import { IUser } from '@/types/user';

export const MobileNavBar: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useGetUser<IUser>();
  const loginUrl = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(window.location.origin)}`;

  const isHome = pathname === '/';

  return (
    <NavBar className="mobile-navbar">
      <NavBar.Item
        icon={<Icon name="book-home" />}
        isActive={isHome}
        aria-label="Home"
        onClick={() => router.push('/')}
      />
      <NavBar.Item
        icon={<Icon name="search" />}
        isActive={pathname.startsWith('/search')}
        aria-label="Search"
        onClick={() => router.push('/')}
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
            window.location.href = '/user/favourite-shabads';
          } else {
            window.location.href = loginUrl;
          }
        }}
      />
    </NavBar>
  );
};
