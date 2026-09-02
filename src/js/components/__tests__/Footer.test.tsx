import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/',
}));

jest.mock('next/link', () => {
  const Link = ({ children, href }: any) => <a href={href}>{children}</a>;
  return Link;
});

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  FatehLinkBar: ({ links }: any) => (
    <nav data-testid="fateh-link-bar">
      {links?.map((l: any) => <a key={l.id} href={l.href}>{l.label}</a>)}
    </nav>
  ),
  PrimaryButton: ({ children, onClick, 'aria-label': label }: any) => (
    <button onClick={onClick} aria-label={label}>{children}</button>
  ),
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
}));

jest.mock('../DonateButton', () => {
  const DonateButton = () => <div data-testid="donate-button">Donate</div>;
  return DonateButton;
});

const mockOpenFreshworks = jest.fn();
jest.mock('@/util/freshworks', () => ({
  openFreshworksWidget: () => mockOpenFreshworks(),
}));

import Footer from '../Footer';

describe('Footer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders FatehLinkBar', () => {
    render(<Footer />);
    expect(screen.getByTestId('fateh-link-bar')).toBeInTheDocument();
  });

  it('renders Help link', () => {
    render(<Footer />);
    expect(screen.getByText('Help')).toBeInTheDocument();
  });

  it('renders About Us link', () => {
    render(<Footer />);
    expect(screen.getByText('About Us')).toBeInTheDocument();
  });

  it('renders copyright text', () => {
    render(<Footer />);
    expect(screen.getByText(/Khalis Foundation/)).toBeInTheDocument();
  });

  it('renders DonateButton', () => {
    render(<Footer />);
    expect(screen.getByTestId('donate-button')).toBeInTheDocument();
  });

  it('Need Help button calls openFreshworksWidget', () => {
    render(<Footer />);
    const helpBtn = screen.getByText('Need Help?');
    fireEvent.click(helpBtn);
    expect(mockOpenFreshworks).toHaveBeenCalled();
  });
});
