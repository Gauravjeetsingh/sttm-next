import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  FatehTabs: ({ children, className }: any) => <div data-testid="fateh-tabs" className={className}>{children}</div>,
  FatehTabList: ({ children }: any) => <div data-testid="tab-list">{children}</div>,
  FatehTab: ({ children }: any) => <button data-testid="tab">{children}</button>,
  FatehTabPanel: ({ children }: any) => <div data-testid="tab-panel">{children}</div>,
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
  Box: ({ children, className }: any) => <div className={className}>{children}</div>,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  PrimaryButton: ({ children, onClick, className, variant: _v, mode: _m, size: _s, shape: _sh, leftIcon: _li, rightIcon: _ri, ...rest }: any) => (
    <button onClick={onClick} className={className} {...rest}>{children}</button>
  ),
  CloseButton: ({ onClick, className, label }: any) => (
    <button onClick={onClick} className={className} aria-label={label}>close</button>
  ),
  PrimaryInput: ({ children, placeholder, value, onChange, rightActions, className }: any) => (
    <div className={className}>
      <input placeholder={placeholder} value={value} onChange={onChange} />
      {rightActions}
      {children}
    </div>
  ),
  GurmukhiKeyboard: ({ active }: any) => active ? <div data-testid="gurmukhi-keyboard" /> : null,
  Badge: ({ children }: any) => <span data-testid="badge">{children}</span>,
  Dialog: ({ children, isOpen }: any) => isOpen ? <div data-testid="dialog">{children}</div> : null,
  PopupMenu: ({ children, items }: any) => (
    <div data-testid="popup-menu">
      {children}
      {items?.map((item: any) => (
        <button key={item.key} data-testid={`popup-item-${item.key}`} onClick={item.onClick}>
          {item.label}
        </button>
      ))}
    </div>
  ),
  useIsMobile: () => false,
  useInteractionMode: () => 'pointer',
  cn: (...inputs: unknown[]) => inputs.filter(Boolean).join(' '),
}));

jest.mock('@/routes', () => ({
  ROUTES: { SUNDAR_GUTKA: '/sundar-gutka' },
}));

jest.mock('next/link', () => {
  const MockLink = ({ children, href }: any) => <a href={href}>{children}</a>;
  MockLink.displayName = 'MockLink';
  return MockLink;
});

jest.mock('../use-sundar-gutka', () => ({
  useSundarGutka: () => ({
    baanies: [
      { ID: 1, gurmukhi: 'gur mMqR', gurmukhiUni: 'ਗੁਰ ਮੰਤ੍ਰ', transliteration: 'gur ma(n)tr' },
      { ID: 2, gurmukhi: 'jpujI', gurmukhiUni: 'ਜਪੁਜੀ ਸਾਹਿਬ', transliteration: 'japujee saahib' },
    ],
    isLoading: false,
  }),
}));

jest.mock('../use-folders', () => ({
  useFolders: () => ({
    folders: [
      { id: 'f1', name: 'Nitnem', baaniIds: [1] },
    ],
    createFolder: jest.fn(),
    deleteFolder: jest.fn(),
    addBaani: jest.fn(),
    removeBaani: jest.fn(),
  }),
}));

jest.mock('../utils', () => ({
  sanitizeBaani: (t: string) => t.replace(/\(n\)/gi, 'n'),
}));

jest.mock('../CreateFolderDialog', () => ({
  CreateFolderDialog: ({ isOpen }: any) => isOpen ? <div data-testid="create-folder-dialog" /> : null,
}));

jest.mock('../AddBaaniDialog', () => ({
  AddBaaniDialog: ({ folderId }: any) => folderId ? <div data-testid="add-baani-dialog" /> : null,
}));

import { SundarGutkaSidePanel } from '../SundarGutkaSidePanel';

const mockStore = configureStore([]);
const store = mockStore({ folders: { folders: [] } });

const renderPanel = () =>
  render(
    <Provider store={store}>
      <SundarGutkaSidePanel />
    </Provider>
  );

describe('SundarGutkaSidePanel', () => {
  it('renders header with fateh and title', () => {
    const { container } = renderPanel();
    expect(container.textContent).toContain('ੴ');
    expect(container.textContent).toContain('ਸੁੰਦਰ ਗੁਟਕਾ');
  });

  it('renders search input', () => {
    renderPanel();
    expect(screen.getByPlaceholderText('Search banis...')).toBeInTheDocument();
  });

  it('renders bani list on desktop', () => {
    const { container } = renderPanel();
    expect(container.textContent).toContain('ਗੁਰ ਮੰਤ੍ਰ');
    expect(container.textContent).toContain('ਜਪੁਜੀ ਸਾਹਿਬ');
  });

  it('renders All Banis header', () => {
    const { container } = renderPanel();
    expect(container.textContent).toContain('All Banis:');
  });

  it('filters bani list when typing in search', () => {
    renderPanel();
    const input = screen.getByPlaceholderText('Search banis...');
    fireEvent.change(input, { target: { value: 'japujee' } });
    expect(screen.getByText('ਜਪੁਜੀ ਸਾਹਿਬ')).toBeInTheDocument();
    expect(screen.queryByText('ਗੁਰ ਮੰਤ੍ਰ')).not.toBeInTheDocument();
  });
});
