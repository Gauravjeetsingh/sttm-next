import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

interface FetchMockProps {
  children: (state: { data: Record<string, unknown>; loading: boolean }) => React.ReactNode;
}

interface SkeletonMockProps {
  className?: string;
  variant?: string;
}

let mockPathname = '/sundar-gutka/japujee-saahib';

jest.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
}));

jest.mock('../../Fetch', () => ({
  __esModule: true,
  default: ({ children }: FetchMockProps) => children({ data: {}, loading: true }),
}));

jest.mock('../../ShabadContent', () => () => null);
jest.mock('../../../util/analytics', () => ({ pageView: jest.fn() }));
jest.mock('../utils', () => ({
  getBaaniUrl: () => '/api/gurbani',
  getGurbani: jest.fn(),
  getPageView: () => '/reader',
  getRouteValue: () => 'reader',
}));

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Divider: ({ className }: { className?: string }) => <hr className={className} />,
  Skeleton: ({ className, variant = 'text' }: SkeletonMockProps) => (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skeleton"
      data-variant={variant}
    />
  ),
}));

import { RenderShabads } from '../RenderShabads';

describe('Shared Gurbani reader loading state', () => {
  beforeEach(() => {
    window.scrollTo = jest.fn();
  });

  it.each([
    ['/sundar-gutka/japujee-saahib', undefined],
    ['/amrit-keertan/shabads/123', undefined],
  ])('renders a verse skeleton for %s', (pathname, sundarGutkaBaaniId) => {
    mockPathname = pathname;

    const { container } = render(
      <RenderShabads sundarGutkaBaaniId={sundarGutkaBaaniId} />,
    );

    expect(screen.getByRole('status', { name: 'Loading Gurbani' }))
      .toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.shabad-skeleton__verse')).toHaveLength(6);
  });
});
