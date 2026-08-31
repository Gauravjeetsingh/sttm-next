import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockPush = jest.fn();
let mockPathname = '/';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => mockPathname,
}));

jest.mock('@khalisfoundation/sikhi-ui', () => {
  const NavBarImpl = ({ children, className }: any) => (
    <nav data-testid="navbar" className={className}>{children}</nav>
  );
  const NavBarItem = ({ icon, isActive, onClick, 'aria-label': label }: any) => (
    <button
      data-testid={`nav-${label}`}
      data-active={isActive}
      onClick={onClick}
      aria-label={label}
    >
      {icon}
    </button>
  );
  NavBarImpl.Item = NavBarItem;
  return {
    NavBar: NavBarImpl,
    Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
  };
});

const mockUser = { token: 'test' };
jest.mock('@/hooks', () => ({
  useGetUser: () => ({ user: mockUser }),
}));

import { MobileNavBar } from '../MobileNavBar';

describe('MobileNavBar', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPathname = '/';
  });

  it('renders search icon as first item', () => {
    render(<MobileNavBar />);
    expect(screen.getByTestId('nav-Search')).toBeInTheDocument();
    expect(screen.getByTestId('icon-search')).toBeInTheDocument();
  });

  it('renders sundar-gutka icon as second item', () => {
    render(<MobileNavBar />);
    expect(screen.getByTestId('nav-Sundar Gutka')).toBeInTheDocument();
    expect(screen.getByTestId('icon-sundar-gutka')).toBeInTheDocument();
  });

  it('search is active on home page', () => {
    mockPathname = '/';
    render(<MobileNavBar />);
    expect(screen.getByTestId('nav-Search')).toHaveAttribute('data-active', 'true');
  });

  it('sundar gutka is active on /sundar-gutka route', () => {
    mockPathname = '/sundar-gutka';
    render(<MobileNavBar />);
    expect(screen.getByTestId('nav-Sundar Gutka')).toHaveAttribute('data-active', 'true');
  });

  it('clicking search navigates to home', () => {
    render(<MobileNavBar />);
    fireEvent.click(screen.getByTestId('nav-Search'));
    expect(mockPush).toHaveBeenCalledWith('/');
  });

  it('clicking sundar gutka navigates to /sundar-gutka', () => {
    render(<MobileNavBar />);
    fireEvent.click(screen.getByTestId('nav-Sundar Gutka'));
    expect(mockPush).toHaveBeenCalledWith('/sundar-gutka');
  });
});
