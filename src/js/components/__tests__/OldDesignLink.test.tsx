import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { OldDesignLink } from '../OldDesignLink';

jest.mock('next/navigation', () => ({
  usePathname: () => globalThis.location.pathname,
}));

const mockClickEvent = jest.fn();
jest.mock('@/util/analytics', () => ({
  clickEvent: (args: unknown) => mockClickEvent(args),
  ACTIONS: { NEW_DESIGN_BANNER_OLD_VERSION_CLICKED: 'old_version_clicked' },
}));

const mockForgetNewDesign = jest.fn();
jest.mock('@/util/design-preference', () => ({
  forgetNewDesign: () => mockForgetNewDesign(),
}));

describe('OldDesignLink', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/');
    jest.clearAllMocks();
  });

  it('links to the current page in the old design', () => {
    window.history.replaceState(null, '', '/shabad?id=1');
    render(<OldDesignLink source="footer" />);

    expect(screen.getByText('Go back to old version')).toHaveAttribute(
      'href',
      'https://sikhitothemax.org/shabad?id=1',
    );
  });

  it('links to the old home page from the home page', () => {
    render(<OldDesignLink source="footer" />);
    expect(screen.getByText('Go back to old version')).toHaveAttribute('href', 'https://sikhitothemax.org');
  });

  it('uses the URL at click time and clears the new-design preference', () => {
    window.history.replaceState(null, '', '/shabad?id=1');
    render(<OldDesignLink source="sidebar" />);
    // Next Shabad: the query changes, the path doesn't.
    window.history.replaceState(null, '', '/shabad?id=2');

    const link = screen.getByText('Go back to old version');
    fireEvent.click(link);

    expect(link).toHaveAttribute('href', 'https://sikhitothemax.org/shabad?id=2');
    expect(link).not.toHaveAttribute('target');
    expect(mockForgetNewDesign).toHaveBeenCalledTimes(1);
    expect(mockClickEvent).toHaveBeenCalledWith({ action: 'old_version_clicked', label: 'sidebar' });
  });
});
