import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('@sikhi-ui/core', () => ({
  DataTable: ({ columns, rows, onRowClick, stickyHeader: _sh }: any) => (
    <table data-testid="data-table">
      <thead>
        <tr>{columns.map((c: any, i: number) => <th key={i}>{c.header}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row: any) => (
          <tr key={row.key} onClick={() => row.isSection && onRowClick?.(row)}>
            {columns.map((col: any, i: number) => (
              <td key={i}>
                {typeof col.accessor === 'function' ? col.accessor(row) : row[col.accessor]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
  Badge: ({ children, className }: any) => <span data-testid="badge" className={className}>{children}</span>,
  Icon: ({ name, className }: any) => <span data-testid={`icon-${name}`} className={className} />,
  useIsMobile: () => false,
}));

jest.mock('next/link', () => ({ children, href, onClick }: any) => <a href={href} onClick={onClick}>{children}</a>);
jest.mock('next/navigation', () => ({
  usePathname: () => '/index/sri-guru-granth-sahib',
}));

jest.mock('@/util', () => ({
  pageView: jest.fn(),
  toAngURL: ({ ang, source }: any) => `/ang?ang=${ang}&source=${source}`,
  toSearchURL: ({ writer }: any) => `/search?writer=${writer}`,
}));

jest.mock('@/components/Breadcrumb', () => ({ links }: any) => (
  <nav data-testid="breadcrumb">{links.map((l: any) => l.title).join(' > ')}</nav>
));

jest.mock('@/constants', () => ({
  TEXTS: { URIS: { INDEX: 'Index' } },
}));

jest.mock('@/routes', () => ({
  ROUTES: { BANI_INDEX: '/index' },
}));

jest.mock('../../BaniIndex/constants/raag-indices', () => ({
  granthIndices: {
    'sri-guru-granth-sahib': {
      name: 'Sri Guru Granth Sahib',
      source: 'G',
      sections: [
        {
          title: 'Pre-Raga Section',
          entries: [
            { name: 'Japji Sahib', pages: [1, 8], contributors: ['Guru Nanak Dev Ji'] },
            { name: 'So Dar', pages: [8, 12], contributors: ['Guru Nanak Dev Ji', 'Guru Arjan Dev Ji'] },
          ],
        },
      ],
    },
  },
}));

jest.mock('../../BaniIndex/util', () => ({
  scrollToHash: jest.fn(),
}));

jest.mock('../util/get-granth-index', () => ({
  getGranthIndex: () => 'sri-guru-granth-sahib',
}));

import GranthIndex from '../index';

describe('GranthIndex', () => {
  it('renders breadcrumb', () => {
    render(<GranthIndex />);
    expect(screen.getByTestId('breadcrumb')).toBeInTheDocument();
  });

  it('renders data table with columns', () => {
    render(<GranthIndex />);
    expect(screen.getByText('Bani or Raga')).toBeInTheDocument();
    expect(screen.getByText('Ang(s)')).toBeInTheDocument();
    expect(screen.getByText('Author(s)')).toBeInTheDocument();
  });

  it('renders writer names as links', () => {
    render(<GranthIndex />);
    const writerLinks = screen.getAllByText('Guru Nanak Dev Ji');
    const link = writerLinks.find((el) => el.closest('a'));
    expect(link?.closest('a')?.getAttribute('href')).toContain('/search?writer=1');
  });

  it('renders ang range badges as links', () => {
    render(<GranthIndex />);
    const badges = screen.getAllByTestId('badge');
    expect(badges.length).toBeGreaterThan(0);
  });

  it('stopPropagation on writer link click', () => {
    render(<GranthIndex />);
    const writerLinks = screen.getAllByText('Guru Nanak Dev Ji');
    const link = writerLinks.find((el) => el.closest('a'));
    if (link) {
      const event = new MouseEvent('click', { bubbles: true });
      const spy = jest.spyOn(event, 'stopPropagation');
      link.closest('a')?.dispatchEvent(event);
      // The onClick handler calls stopPropagation
      expect(spy).toHaveBeenCalled();
    }
  });
});
