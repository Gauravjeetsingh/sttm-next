import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

interface SkeletonMockProps {
  className?: string;
  variant?: string;
}

const mockFetchPublicPothi = jest.fn();

jest.mock('react-redux', () => ({
  useDispatch: () => jest.fn(),
  useSelector: () => undefined,
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock('@sttm/banidb', () => ({
  buildApiUrl: () => '/api/shabads',
}));

jest.mock('@/routes', () => ({
  ROUTES: { HOME: '/', MY_POTHI: '/mypothi', SYNC: '/sync' },
}));

jest.mock('@/util/gurbani/verses-to-gurbani', () => ({
  versesToGurbani: jest.fn(),
}));

jest.mock('@/util/public-pothi-api', () => ({
  fetchPublicPothi: (...args: unknown[]) => mockFetchPublicPothi(...args),
  savePublicPothi: jest.fn(),
}));

jest.mock('@/hooks/use-get-user', () => ({
  useGetUser: () => ({ user: null }),
}));

jest.mock('@/util', () => ({ showToast: jest.fn() }));
jest.mock('@/components/PothiToc', () => ({
  PothiToc: () => null,
  tocId: (id: string) => id,
}));
jest.mock('@/components/dialogs/NameInputDialog', () => ({
  NameInputDialog: () => null,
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

import PublicPothiFolder from '../PublicPothiFolder';

describe('Public Pothi loading states', () => {
  afterEach(() => {
    jest.clearAllMocks();
    delete (global as typeof globalThis & { fetch?: typeof fetch }).fetch;
  });

  it('renders an accessible reader skeleton while the shared Pothi loads', () => {
    mockFetchPublicPothi.mockReturnValue(new Promise(() => undefined));

    const { container } = render(
      <PublicPothiFolder ownerId="owner" folderId="folder" />,
    );

    expect(screen.getByRole('status', { name: 'Loading shared Pothi' }))
      .toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();
    expect(container.querySelector('.pothi-reader-skeleton__header')).toBeInTheDocument();
    expect(container.querySelectorAll('.pothi-reader-skeleton__item')).toHaveLength(2);
    expect(screen.getAllByTestId('skeleton').length).toBeGreaterThan(10);
  });

  it('keeps folder metadata visible and skeletonizes each pending content item', async () => {
    mockFetchPublicPothi.mockResolvedValue({
      name: 'Morning Pothi',
      updatedAt: 1,
      items: [
        { id: 'one', type: 'shabad', shabadId: 1, title: 'First Shabad' },
        { id: 'two', type: 'bani', baaniId: 2, title: 'Japji Sahib' },
      ],
    });
    Object.defineProperty(global, 'fetch', {
      configurable: true,
      value: jest.fn(() => new Promise<Response>(() => undefined)),
      writable: true,
    });

    const { container } = render(
      <PublicPothiFolder ownerId="owner" folderId="folder" />,
    );

    expect(await screen.findByRole('heading', { name: 'Morning Pothi' }))
      .toBeInTheDocument();
    expect(screen.getByText('1 shabad · 1 bani · Shared Pothi')).toBeInTheDocument();
    const status = await screen.findByRole('status', {
      name: 'Loading 2 Pothi items',
    });
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.pothi-reader-skeleton__header')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.pothi-reader-skeleton__item')).toHaveLength(2);
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  });
});
