import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

interface SkeletonMockProps {
  className?: string;
  variant?: string;
}

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Pagination: () => null,
  Skeleton: ({ variant = 'text', className }: SkeletonMockProps) => (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skeleton"
      data-variant={variant}
    />
  ),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
  }),
}));

import { Stub } from '../Layout';

describe('Search results loading state', () => {
  it('renders accessible, result-shaped skeleton cards instead of a spinner', () => {
    const { container } = render(<Stub />);

    const status = screen.getByRole('status', {
      name: 'Loading search results',
    });

    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();
    expect(
      container.querySelectorAll('.search-results-skeleton__item')
    ).toHaveLength(6);
    expect(screen.getAllByTestId('skeleton')).toHaveLength(24);
    expect(screen.getAllByTestId('skeleton').filter(
      (skeleton) => skeleton.dataset.variant === 'circular'
    )).toHaveLength(6);
  });
});
