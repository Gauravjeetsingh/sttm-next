import React from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Sidebar, Icon } from '@sikhi-ui/core';
import { setSidebarOpen } from '@/features/actions';
import { useGetUser } from '@/hooks';
import { IUser } from '@/types/user';

interface NavRoute {
  icon: string;
  label: string;
  to: string;
}

const navRoutes: NavRoute[] = [
  { icon: 'search', label: 'Search', to: '/' },
  { icon: 'sundar-gutka', label: 'Sundar Gutka', to: '/sundar-gutka' },
  { icon: 'hukamnama', label: 'Hukamnama', to: '/hukamnama' },
  { icon: 'random', label: 'Random Shabad', to: '/random' },
  { icon: 'bani-index', label: 'Bani Index', to: '/index' },
  { icon: 'rehat-maryada', label: 'Rehat Maryada', to: '/rehat-maryadha' },
  { icon: 'sangat-sync', label: 'Sync', to: '/sync' },
  { icon: 'bani-controller', label: 'Controller', to: '/control' },
  { icon: 'favorites', label: 'Favorites', to: '/favourite-shabads' },
  { icon: 'settings', label: 'Settings', to: '/settings' },
];

const indexRoutes: NavRoute[] = [
  { icon: 'bani-index', label: 'Sri Guru Granth Sahib Jee', to: '/index/sri-guru-granth-sahib' },
  { icon: 'bani-index', label: 'Sri Dasam Granth', to: '/index/sri-dasam-granth-sahib' },
  { icon: 'bani-index', label: 'Amrit Keertan', to: '/index/amrit-keertan' },
];

export const AppSidebar = () => {
  const history = useHistory();
  const location = useLocation();
  const dispatch = useDispatch();
  const isSidebarOpen = useSelector((state: { isSidebarOpen: boolean }) => state.isSidebarOpen);
  const { user } = useGetUser<IUser>();

  const handleClose = () => {
    dispatch(setSidebarOpen(false));
  };

  const handleNavClick = (to: string) => {
    history.push(to);
    // Close sidebar on mobile after navigation
    if (window.innerWidth <= 768) {
      dispatch(setSidebarOpen(false));
    }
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
      header={<img src="/assets/images/sttm_logo.png" alt="STTM" style={{ height: 32 }} />}
    >
      {navRoutes.map((route) => (
        <Sidebar.Item
          key={route.to}
          icon={<Icon name={route.icon as any} size={20} />}
          label={route.label}
          isActive={location.pathname === route.to}
          onClick={() => handleNavClick(route.to)}
        />
      ))}

      <Sidebar.Divider />
      {indexRoutes.map((route) => (
        <Sidebar.Item
          key={route.to}
          icon={<Icon name={route.icon as any} size={20} />}
          label={route.label}
          isActive={location.pathname === route.to}
          onClick={() => handleNavClick(route.to)}
        />
      ))}

      <Sidebar.Divider />
      {user ? (
        <>
          <Sidebar.Item
            icon={<Icon name="favorites" size={20} />}
            label={`${user.firstname} ${user.lastname}`}
            onClick={() => handleNavClick('/user/favourite-shabads')}
            isActive={location.pathname === '/user/favourite-shabads'}
          />
          <Sidebar.Item
            icon={<Icon name="settings" size={20} />}
            label="Logout"
            onClick={handleLogout}
          />
        </>
      ) : (
        <Sidebar.Item
          icon={<Icon name="settings" size={20} />}
          label="Login"
          onClick={handleLogin}
        />
      )}

      <Sidebar.Item
        icon={<Icon name="dark-mode" size={20} />}
        label="Help"
        onClick={() => handleNavClick('/help')}
        isActive={location.pathname === '/help'}
      />
    </Sidebar>
  );
};

export default AppSidebar;
