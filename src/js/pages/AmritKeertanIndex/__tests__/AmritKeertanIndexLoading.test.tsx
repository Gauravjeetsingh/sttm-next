import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

interface PageLoaderMockProps {
  children: (state: typeof mockPageLoaderState) => React.ReactNode;
}

interface DataTableMockProps {
  columns: Array<{
    accessor: (row: Record<string, unknown>) => React.ReactNode;
    header: string;
  }>;
  rows: Array<{
    key: string;
    spacerContent?: React.ReactNode;
  } & Record<string, unknown>>;
}

interface SkeletonMockProps {
  className?: string;
  variant?: string;
}

let mockPageLoaderState = {
  data: undefined as undefined | {
    headers: Array<{
      Gurmukhi: string;
      GurmukhiUni: string;
      HeaderID: number;
      Transliterations: { en: string; hi: string; ipa: string; ur: string };
      Updated: string;
    }>;
  },
  loading: true,
};

jest.mock('../../PageLoader', () => ({
  __esModule: true,
  default: ({ children }: PageLoaderMockProps) => children(mockPageLoaderState),
}));

jest.mock('@/components/Breadcrumb', () => ({
  __esModule: true,
  default: () => <nav aria-label="Breadcrumb">Amrit Keertan</nav>,
}));

jest.mock('@sikhi-ui/core', () => ({
  DataTable: ({ columns, rows }: DataTableMockProps) => (
    <div role="table">
      <div role="row">
        {columns.map(({ header }) => <div key={header} role="columnheader">{header}</div>)}
      </div>
      {rows.map((row) => (
        <div key={row.key} role="row">
          {row.spacerContent ?? columns.map((column) => (
            <div key={column.header} role="cell">{column.accessor(row)}</div>
          ))}
        </div>
      ))}
    </div>
  ),
  Icon: () => null,
  Skeleton: ({ className, variant = 'text' }: SkeletonMockProps) => (
    <div
      aria-hidden="true"
      className={className}
      data-testid="skeleton"
      data-variant={variant}
    />
  ),
}));

import AmritKeertanIndex from '../index';

describe('Amrit Keertan index loading state', () => {
  beforeEach(() => {
    mockPageLoaderState = { data: undefined, loading: true };
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete (global as typeof globalThis & { fetch?: typeof fetch }).fetch;
  });

  it('renders an accessible chapter-list skeleton instead of the inner spinner', () => {
    const { container } = render(<AmritKeertanIndex />);

    const status = screen.getByRole('status', {
      name: 'Loading Amrit Keertan index',
    });

    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.spinner')).not.toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Chapter' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Author' })).toBeInTheDocument();
    expect(container.querySelectorAll('.granth-index-skeleton__chapter')).toHaveLength(13);
    expect(screen.getAllByTestId('skeleton')).toHaveLength(26);
    expect(screen.getAllByTestId('skeleton').filter((skeleton) => skeleton.dataset.variant === 'circular')).toHaveLength(13);
  });

  it('renders row-shaped skeletons while an expanded chapter is loading', () => {
    mockPageLoaderState = {
      data: {
        headers: [{
          Gurmukhi: 'chapter',
          GurmukhiUni: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ',
          HeaderID: 1,
          Transliterations: { en: '', hi: '', ipa: '', ur: '' },
          Updated: '',
        }],
      },
      loading: false,
    };
    Object.defineProperty(global, 'fetch', {
      configurable: true,
      value: jest.fn(() => new Promise<Response>(() => undefined)),
      writable: true,
    });

    const { container } = render(<AmritKeertanIndex />);
    fireEvent.click(screen.getByRole('button', { name: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ' }));

    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Loading chapter shabads' })).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('.granth-index-skeleton__loading-chapter')).toBeInTheDocument();
    expect(container.querySelector('.granth-index-skeleton__loading-author')).toBeInTheDocument();
  });
});
