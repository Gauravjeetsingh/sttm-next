import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

interface SkeletonMockProps {
  className?: string;
  variant?: string;
}

const mockReduxState = {
  pothi: {
    folders: [
      {
        id: 'folder',
        name: 'Daily Pothi',
        source: 'mypothi',
        createdAt: 1,
        updatedAt: 1,
        items: [
          { id: 'one', type: 'shabad', shabadId: 1, title: 'One' },
          { id: 'two', type: 'shabad', shabadId: 2, title: 'Two' },
          { id: 'three', type: 'bani', baaniId: 3, title: 'Three' },
          { id: 'four', type: 'bani', baaniId: 4, title: 'Four' },
        ],
      },
    ],
  },
  folders: { folders: [] },
};

jest.mock('react-redux', () => ({
  useSelector: (selector: (state: typeof mockReduxState) => unknown) => (
    selector(mockReduxState)
  ),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, href, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={String(href)} {...props}>{children}</a>
  ),
}));

jest.mock('@sttm/banidb', () => ({
  buildApiUrl: () => '/api/shabads',
}));

jest.mock('@/routes', () => ({
  ROUTES: { MY_POTHI: '/mypothi' },
}));

jest.mock('@/util/gurbani/verses-to-gurbani', () => ({
  versesToGurbani: jest.fn(),
}));

jest.mock('@/components/PothiToc', () => ({
  PothiToc: () => null,
  tocId: (id: string) => id,
}));
jest.mock('@/components/Meta', () => () => null);
jest.mock('@/components/Baani', () => () => null);

jest.mock('@sikhi-ui/core', () => ({
  Divider: () => <hr />,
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

import MyPothiFolder from '../MyPothiFolder';

describe('My Pothi folder loading state', () => {
  afterEach(() => {
    jest.clearAllMocks();
    delete (global as typeof globalThis & { fetch?: typeof fetch }).fetch;
  });

  it('keeps folder metadata visible and replaces the content spinner with a capped reader skeleton', async () => {
    Object.defineProperty(global, 'fetch', {
      configurable: true,
      value: jest.fn(() => new Promise<Response>(() => undefined)),
      writable: true,
    });

    const { container } = render(<MyPothiFolder folderId="folder" />);

    expect(screen.getByRole('heading', { name: 'Daily Pothi' })).toBeInTheDocument();
    expect(screen.getByText('2 shabads · 2 banis')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading 4 Pothi items' }))
      .toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.pothi-reader-skeleton__item')).toHaveLength(3);

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(3));
  });
});
