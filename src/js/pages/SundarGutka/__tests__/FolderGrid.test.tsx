import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- destructured to omit these props from ...rest so they are not spread onto the DOM button.
  PrimaryButton: ({ children, onClick, className, disabled, variant: _v, mode: _m, size: _s, shape: _sh, leftIcon: _li, ...rest }: any) => (
    <button onClick={onClick} className={className} disabled={disabled} {...rest}>{children}</button>
  ),
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
  ButtonCard: ({ children, onClick, className }: any) => <div data-testid="button-card" onClick={onClick} className={className}>{children}</div>,
  Badge: ({ children }: any) => <span data-testid="badge">{children}</span>,
  PopupMenu: ({ children, items }: any) => (
    <div data-testid="popup-menu">
      {children}
      {items?.map((item: any) => (
        <button
          key={item.key}
          data-testid={`popup-item-${item.key}`}
          onClick={item.onClick}
        >
          {item.label}
        </button>
      ))}
    </div>
  ),
  Dialog: ({ children, isOpen, headerLeft, headerRight }: any) =>
    isOpen ? (
      <div data-testid="dialog">
        {headerLeft}
        {headerRight}
        {children}
      </div>
    ) : null,
  useIsMobile: () => false,
  useInteractionMode: () => 'pointer',
  cn: (...inputs: unknown[]) => inputs.filter(Boolean).join(' '),
}));

jest.mock('next/link', () => {
  const Link = ({ children, href }: any) => <a href={href}>{children}</a>;
  return Link;
});
jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useDispatch: () => jest.fn(),
  useSelector: (fn: any) => fn({ sgBaaniLength: 's' }),
}));

jest.mock('@/routes', () => ({
  ROUTES: { SUNDAR_GUTKA: '/sundar-gutka' },
}));

jest.mock('@/constants', () => ({
  SG_BAANIS: [{ name: 'Short', length: 's', value: 0 }],
  SG_MULTIPLE_VERSION_BAANIS: [9],
}));

jest.mock('@/features/actions', () => ({
  setSgBaaniLength: jest.fn((v) => ({ type: 'SET_SG_BAANI_LENGTH', payload: v })),
}));

jest.mock('../use-sundar-gutka', () => ({
  useSundarGutka: () => ({
    baanies: [
      { ID: 1, gurmukhiUni: 'ਗੁਰ ਮੰਤ੍ਰ', transliteration: 'gur mantr' },
      { ID: 9, gurmukhiUni: 'ਰਹਿਰਾਸ ਸਾਹਿਬ', transliteration: 'rehiraas saahib' },
    ],
    isLoading: false,
  }),
}));

const mockCreateFolder = jest.fn();
const mockDeleteFolder = jest.fn();

jest.mock('../use-folders', () => ({
  useFolders: () => ({
    folders: [
      {
        id: 'f1',
        name: 'Nitnem',
        source: 'sundar-gutka',
        items: [
          { id: 'i-1', type: 'bani', baaniId: 1, title: 'Japji Sahib' },
          { id: 'i-9', type: 'bani', baaniId: 9, title: 'Anand Sahib' },
        ],
        createdAt: 0,
        updatedAt: 0,
      },
    ],
    createFolder: mockCreateFolder,
    deleteFolder: mockDeleteFolder,
    renameFolder: jest.fn(),
    addBaani: jest.fn(),
    removeBaani: jest.fn(),
  }),
}));

jest.mock('../utils', () => ({
  sanitizeBaani: (t: string) => t.replace(/\(n\)/gi, 'n'),
}));

jest.mock('../CreateFolderDialog', () => ({
  CreateFolderDialog: ({ isOpen, onClose }: any) =>
    isOpen ? <div data-testid="create-folder-dialog"><button onClick={onClose}>close</button></div> : null,
}));

jest.mock('../AddBaaniDialog', () => ({
  AddBaaniDialog: ({ folderId, onClose }: any) =>
    folderId ? <div data-testid="add-baani-dialog"><button onClick={onClose}>close</button></div> : null,
}));

import { FolderGrid } from '../FolderGrid';

describe('FolderGrid', () => {
  it('renders folder sections with baani cards', () => {
    const { container } = render(<FolderGrid />);
    expect(container.textContent).toContain('Nitnem');
    expect(screen.getAllByTestId('button-card').length).toBeGreaterThan(0);
  });

  it('renders bani length selector', () => {
    const { container } = render(<FolderGrid />);
    expect(container.textContent).toContain('Short');
  });

  it('renders New Folder button', () => {
    const { container } = render(<FolderGrid />);
    expect(container.textContent).toContain('New Folder');
  });

  it('opens create folder dialog on New Folder click', () => {
    render(<FolderGrid />);
    const buttons = screen.getAllByRole('button');
    const newFolderBtn = buttons.find((b) => b.textContent?.includes('New Folder'));
    fireEvent.click(newFolderBtn!);
    expect(screen.getByTestId('create-folder-dialog')).toBeInTheDocument();
  });

  it('renders add card in folder section', () => {
    render(<FolderGrid />);
    const addCards = screen.getAllByTestId('button-card').filter(
      (el) => el.className.includes('add-card')
    );
    expect(addCards.length).toBeGreaterThan(0);
  });

  it('shows badge for multi-version banis', () => {
    render(<FolderGrid />);
    expect(screen.getAllByTestId('badge').length).toBeGreaterThan(0);
  });

  it('uses Link navigation by default', () => {
    const { container } = render(<FolderGrid />);
    expect(container.querySelectorAll('a').length).toBeGreaterThan(0);
  });

  it('invokes onBaniClick instead of navigating when handler is provided', () => {
    const onBaniClick = jest.fn();
    const { container } = render(<FolderGrid onBaniClick={onBaniClick} />);
    expect(container.querySelectorAll('a')).toHaveLength(0);
    const baniCards = screen
      .getAllByTestId('button-card')
      .filter((el) => !el.className.includes('add-card'));
    fireEvent.click(baniCards[0]);
    expect(onBaniClick).toHaveBeenCalledWith(1);
  });
});
