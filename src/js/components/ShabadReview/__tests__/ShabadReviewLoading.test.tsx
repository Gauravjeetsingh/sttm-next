import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

interface SkeletonMockProps {
  className?: string;
  variant?: string;
}

jest.mock('@sttm/banidb', () => ({
  buildApiUrl: () => '/api/shabad/1',
}));

jest.mock('@/hooks', () => ({
  useGetUser: () => ({ user: null }),
}));

jest.mock('@/constants', () => ({
  LOCAL_STORAGE_KEY_FOR_PENDING_SHABAD_REVIEW: 'pending-review',
  TEXTS: {
    SHABAD_RATING: {
      HEADING: 'Review the English Translation of Teeka',
      TAGLINE: 'Review subtitle',
    },
  },
}));

jest.mock('@/util', () => ({ showToast: jest.fn() }));
jest.mock('../VerseReview', () => () => null);
jest.mock('../ShabadRating', () => () => null);

jest.mock('@sikhi-ui/core', () => ({
  Box: ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={className}>{children}</div>
  ),
  Icon: () => null,
  PrimaryButton: ({ children }: { children: React.ReactNode }) => <button>{children}</button>,
  Skeleton: ({ className, variant = 'text' }: SkeletonMockProps) => (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skeleton"
      data-variant={variant}
    />
  ),
}));

import ShabadReview from '../ShabadReview';

describe('Shabad review loading state', () => {
  afterEach(() => {
    jest.clearAllMocks();
    delete (global as typeof globalThis & { fetch?: typeof fetch }).fetch;
  });

  it('renders an accessible two-column review skeleton instead of the inner spinner', () => {
    Object.defineProperty(global, 'fetch', {
      configurable: true,
      value: jest.fn(() => new Promise<Response>(() => undefined)),
      writable: true,
    });

    const { container } = render(<ShabadReview shabadId="1" />);

    expect(screen.getByRole('status', { name: 'Loading Shabad review' }))
      .toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();
    expect(container.querySelector('.shabad-review-skeleton__header')).toBeInTheDocument();
    expect(container.querySelectorAll('.shabad-review-skeleton__verse')).toHaveLength(3);
    expect(container.querySelector('.shabad-review-skeleton__feedback')).toBeInTheDocument();
    expect(screen.getAllByTestId('skeleton').length).toBeGreaterThan(20);
  });
});
