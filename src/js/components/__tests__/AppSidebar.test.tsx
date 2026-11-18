import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { AppSidebar } from '../AppSidebar';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => '/',
}));

// Mock library components — render children and labels without styles/icons
jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Sidebar: Object.assign(
    ({ children, footer }: { children: React.ReactNode; footer?: React.ReactNode }) => (
      <aside data-testid="sidebar">
        {children}
        {footer}
      </aside>
    ),
    {
      Item: ({ label, onClick }: { label: string; onClick?: () => void }) => (
        <button onClick={onClick}>{label}</button>
      ),
      Divider: () => <hr />,
    }
  ),
  Icon: () => <span />,
  PrimaryButton: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <button onClick={onClick}>{children}</button>
  ),
  DoodleLogo: () => <span />,
  useKeyboardShortcut: jest.fn(),
}));

jest.mock('../DonateButton', () => {
  const DonateButton = () => <div>Donate</div>;
  return DonateButton;
});

const mockForgetNewDesign = jest.fn();
jest.mock('@/util/design-preference', () => ({
  forgetNewDesign: () => mockForgetNewDesign(),
}));

// Control what useGetUser returns per test
const mockUseGetUser = jest.fn();
jest.mock('@/hooks', () => ({
  useGetUser: () => mockUseGetUser(),
}));

const mockStore = configureStore([]);

const renderSidebar = () => {
  const store = mockStore({ isSidebarOpen: true });
  return render(
    <Provider store={store}>
      <AppSidebar />
    </Provider>
  );
};

describe('AppSidebar auth states', () => {
  it('shows Login and hides Logout when logged out', () => {
    mockUseGetUser.mockReturnValue({ user: null, isLoading: false });
    renderSidebar();

    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.queryByText('Logout')).not.toBeInTheDocument();
    // My Pothi is now shown to all users (local Redux + localStorage,
    // no login required); My Favorites and Settings still need auth.
    expect(screen.getByText('My Pothi')).toBeInTheDocument();
    expect(screen.queryByText('My Favorites')).not.toBeInTheDocument();
    expect(screen.queryByText('Settings')).not.toBeInTheDocument();
  });

  it('shows Logout and auth-gated items, hides Login when logged in', () => {
    mockUseGetUser.mockReturnValue({
      user: { id: '1', name: 'Test User' },
      isLoading: false,
    });
    renderSidebar();

    expect(screen.getByText('Logout')).toBeInTheDocument();
    expect(screen.getByText('My Pothi')).toBeInTheDocument();
    expect(screen.getByText('My Favorites')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
    expect(screen.queryByText('Login')).not.toBeInTheDocument();
  });
});

describe('AppSidebar "Go back to old version"', () => {
  it('clears the new-design preference and opens the old site in the same tab', () => {
    mockUseGetUser.mockReturnValue({ user: null, isLoading: false });
    renderSidebar();

    const link = screen.getByText('Go back to old version');
    expect(link).toHaveAttribute('href', 'https://sikhitothemax.org');
    expect(link).not.toHaveAttribute('target');

    fireEvent.click(link);
    expect(mockForgetNewDesign).toHaveBeenCalledTimes(1);
  });
});
