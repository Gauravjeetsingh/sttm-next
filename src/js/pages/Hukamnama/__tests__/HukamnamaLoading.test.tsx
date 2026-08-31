import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

interface SkeletonMockProps {
  className?: string;
  variant?: string;
}

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Skeleton: ({ className, variant = 'text' }: SkeletonMockProps) => (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skeleton"
      data-variant={variant}
    />
  ),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({ back: jest.fn() }),
}));

jest.mock('@/constants', () => ({
  TEXTS: {},
}));

jest.mock('@/routes', () => ({
  ROUTES: { HUKAMNAMA: '/hukamnama' },
}));

jest.mock('@/util/analytics', () => ({
  pageView: jest.fn(),
}));

jest.mock('@/util/index', () => ({
  getHukamnama: jest.fn(),
}));

jest.mock('@/components/ShabadContent', () => () => null);
jest.mock('@/components/GenericError', () => () => null);

import { Stub } from '../Layout';

describe('Hukamnama loading state', () => {
  it('renders an accessible Hukamnama skeleton instead of the API spinner', () => {
    const { container } = render(<Stub />);

    const status = screen.getByRole('status', {
      name: 'Loading Hukamnama',
    });

    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.hukamnama-skeleton__verse')).toHaveLength(6);
    expect(screen.getAllByTestId('skeleton')).toHaveLength(18);
  });
});
