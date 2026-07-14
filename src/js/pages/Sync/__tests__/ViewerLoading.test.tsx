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

jest.mock('../../../constants', () => ({
  SYNC_TYPES: { BANI: 'bani', CEREMONY: 'ceremony', SHABAD: 'shabad' },
  TEXTS: { SYNC_WAITING_FOR_SHABAD: 'Waiting for a Shabad' },
}));

jest.mock('../../../util', () => ({
  versesToGurbani: jest.fn(),
}));

jest.mock('../../../components/ShabadContent', () => () => null);

jest.mock('@sikhi-ui/core', () => ({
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

import Viewer from '../Viewer';

describe('Sync viewer loading state', () => {
  afterEach(() => {
    jest.clearAllMocks();
    delete (global as typeof globalThis & { fetch?: typeof fetch }).fetch;
  });

  it('renders an accessible verse skeleton while synced content is fetched', () => {
    Object.defineProperty(global, 'fetch', {
      configurable: true,
      value: jest.fn(() => new Promise<Response>(() => undefined)),
      writable: true,
    });

    const { container } = render(
      <Viewer data={{ type: 'shabad', id: 1, highlight: 2 }} />,
    );

    expect(screen.getByRole('status', { name: 'Loading synced content' }))
      .toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.shabad-skeleton__verse')).toHaveLength(6);
  });

  it('keeps the waiting message when no content has been pushed', () => {
    render(<Viewer data={{}} />);

    expect(screen.getByText('Waiting for a Shabad')).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: 'Loading synced content' }))
      .not.toBeInTheDocument();
  });
});
