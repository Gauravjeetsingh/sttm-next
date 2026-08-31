import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

interface SkeletonMockProps {
  className?: string;
  variant?: string;
}

const mockUseSelector = jest.fn();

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

jest.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) => mockUseSelector(selector),
}));

jest.mock('next/navigation', () => ({
  usePathname: () => '/ang',
  useRouter: () => ({ replace: jest.fn() }),
}));

jest.mock('@/components/GenericError', () => function MockGenericError() {
  return null;
});
jest.mock('@/components/ShabadContent', () => function MockShabadContent() {
  return <div data-testid="shabad-content" />;
});

jest.mock('@/constants', () => ({
  SOURCES: { G: 'Sri Guru Granth Sahib Ji' },
  TEXTS: {},
}));

jest.mock('@/routes', () => ({
  ROUTES: { HELP: '/help', BANI_INDEX: '/bani-index' },
}));

jest.mock('@/hooks', () => ({
  useKeydownEventHandler: jest.fn(),
}));

jest.mock('@/util', () => ({
  ACTIONS: {},
  errorEvent: jest.fn(),
  isShowSehajPaathModeRoute: () => true,
  pageView: jest.fn(),
  saveAng: jest.fn(),
}));

jest.mock('@/util/ang/create-ang-page-title', () => ({
  createAngTitle: () => 'Ang',
}));

jest.mock('../hooks/use-fetch-ang-data', () => ({
  useFetchAngData: () => ({ errorFetchingAngData: '', angsDataMap: {} }),
}));

jest.mock('../utils', () => ({
  changeHighlightedPankti: () => jest.fn(),
}));

import Ang, { Stub } from '../components/Ang';

describe('Ang loading state', () => {
  beforeEach(() => {
    mockUseSelector.mockImplementation((selector) =>
      selector({ sehajPaathMode: false, isLoadingAng: false }),
    );
  });

  it('renders an accessible verse skeleton instead of the API spinner', () => {
    const { container } = render(<Stub />);

    const status = screen.getByRole('status', { name: 'Loading Ang' });

    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.ang-skeleton__verse')).toHaveLength(6);
    expect(screen.getAllByTestId('skeleton')).toHaveLength(18);
  });

  it('keeps the reader mounted while Sehaj Paath fetches another Ang', () => {
    mockUseSelector.mockImplementation((selector) =>
      selector({ sehajPaathMode: true, isLoadingAng: true }),
    );

    render(<Ang ang={2} highlight={1} source="G" />);

    expect(screen.getByTestId('shabad-content')).toBeInTheDocument();
    expect(screen.queryByRole('status', { name: 'Loading Ang' })).not.toBeInTheDocument();
  });
});
