import React from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Sidebar, Icon, DoodleLogo, useKeyboardShortcut } from '@sikhi-ui/core';
import { setSidebarOpen } from '@/features/actions';
import { useGetUser } from '@/hooks';
import { IUser } from '@/types/user';
import DonateButton from './DonateButton';

interface NavRoute {
  icon: string;
  label: string;
  to?: string;
  action?: 'login' | 'logout';
  divider?: boolean;
  auth?: 'loggedIn' | 'loggedOut';
}

const navRoutes: NavRoute[] = [
  { icon: 'search', label: 'Search', to: '/' },
  { icon: 'random', label: 'Random Shabad', to: '/random' },
  { icon: 'hukamnama', label: 'Hukamnama', to: '/hukamnama', divider: true },
  { icon: 'sundar-gutka', label: 'Sundar Gutka', to: '/sundar-gutka' },
  { icon: 'bani-index', label: 'Bani Index', to: '/directory' },
  { icon: 'rehat-maryada', label: 'Rehat Maryada', to: '/rehat-maryadha', divider: true },
  { icon: 'sangat-sync', label: 'Sangat Sync', to: '/sync' },
  { icon: 'bani-controller', label: 'Bani Controller', to: '/control', divider: true },
  { icon: 'pothi', label: 'My Pothi', to: '/pothi', auth: 'loggedIn' },
  { icon: 'star', label: 'My Favorites', to: '/favourite-shabads', auth: 'loggedIn' },
  { icon: 'cog', label: 'Settings', to: '/settings', auth: 'loggedIn', divider: true },
  { icon: 'bani-index', label: 'Sri Guru Granth Sahib Jee', to: '/directory/sri-guru-granth-sahib' },
  { icon: 'bani-index', label: 'Sri Dasam Granth', to: '/directory/sri-dasam-granth-sahib' },
  { icon: 'bani-index', label: 'Amrit Keertan', to: '/directory/amrit-keertan', divider: true },
  { icon: 'settings', label: 'Login', action: 'login', auth: 'loggedOut', divider: true },
  { icon: 'power', label: 'Logout', action: 'logout', auth: 'loggedIn', divider: true },
  { icon: 'sundar-gutka', label: 'Help', to: '/help' },
];

export const AppSidebar = () => {
  const history = useHistory();
  const location = useLocation();
  const dispatch = useDispatch();
  const isSidebarOpen = useSelector((state: { isSidebarOpen: boolean }) => state.isSidebarOpen);
  const { user } = useGetUser<IUser>();

  React.useEffect(() => {
    dispatch(setSidebarOpen(false));
  }, [location.pathname]);

  const handleClose = () => {
    dispatch(setSidebarOpen(false));
  };

  useKeyboardShortcut('escape', handleClose, { enabled: isSidebarOpen });

  const handleNavClick = (to: string) => {
    history.push(to);
  };

  const handleLogin = () => {
    window.location.href = `${process.env.SP_API}/login/sso?redirect_url=${encodeURIComponent(window.location.origin)}`;
  };

  const handleLogout = () => {
    window.location.href = '/?logout=success';
  };

  return (
    <Sidebar
      isOpen={isSidebarOpen}
      onClose={handleClose}
      header={<DoodleLogo height={84} width={204} />}
      footer={<DonateButton />}
    >
      {navRoutes
        .filter((route) => {
          if (route.auth === 'loggedIn') return !!user;
          if (route.auth === 'loggedOut') return !user;
          return true;
        })
        .map((route) => (
          <React.Fragment key={route.to || route.action}>
            <Sidebar.Item
              icon={<Icon name={route.icon as any} size={20} />}
              label={route.label}
              isActive={route.to ? location.pathname === route.to : false}
              onClick={() => {
                if (route.action === 'login') handleLogin();
                else if (route.action === 'logout') handleLogout();
                else if (route.to) handleNavClick(route.to);
              }}
            />
            {route.divider && <Sidebar.Divider />}
          </React.Fragment>
        ))}
    </Sidebar>
  );
};

export default AppSidebar;
