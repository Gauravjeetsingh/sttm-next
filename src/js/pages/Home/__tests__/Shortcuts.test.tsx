import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { getDefaultEnabledIds, SHORTCUT_REGISTRY } from '../shortcut-types';
import { Shortcuts } from '../Shortcuts';

// ── Mocks ──────────────────────────────────────────────────────────────

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  ShortcutTray: ({ children, title, className, onAdd, titleVariant: _tv, variant: _v, showAdd: _sa, ...rest }: any) => (
    <div data-testid="shortcut-tray" data-title={title} className={className} {...rest}>
      {title && <span>{title}</span>}
      {onAdd && <button data-testid="add-btn" onClick={onAdd}>+</button>}
      {children}
    </div>
  ),
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  LabeledButton: ({ title, icon, onClick, titleClassName: _tc, variant: _v, ...rest }: any) => (
    <button data-testid="labeled-btn" onClick={onClick} {...rest}>
      {icon}
      {title}
    </button>
  ),
  Dialog: ({ children, isOpen, className, headerLeft, headerRight }: any) =>
    isOpen ? (
      <div data-testid="dialog" className={className}>
        {headerLeft && <div data-testid="dialog-header-left">{headerLeft}</div>}
        {headerRight && <div data-testid="dialog-header-right">{headerRight}</div>}
        {children}
      </div>
    ) : null,
  Icon: ({ name, size }: any) => <span data-testid="icon" data-name={name} data-size={size} />,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  PrimaryButton: ({ children, onClick, variant: _v, mode: _m, size: _s, shape: _sh, ...rest }: any) => (
    <button data-testid="primary-btn" onClick={onClick} {...rest}>
      {children}
    </button>
  ),
  CloseButton: ({ label, onClick, ...rest }: any) => (
    <button data-testid="close-btn" aria-label={label} onClick={onClick} {...rest} />
  ),
  // eslint-disable-next-line @typescript-eslint/no-var-requires -- jest.mock factory must lazily require react (cannot reference out-of-scope import)
  DraggableGroup: require('react').forwardRef(({ containers, renderItem, renderContainer }: any) => (
    <div data-testid="draggable-group">
      {containers.map((c: any) => {
        const children = c.items.map((item: any, index: number) => renderItem(item, index, {}, c.id));
        return <div key={c.id}>{renderContainer(children, c, { ref: undefined })}</div>;
      })}
    </div>
  )),
  useInteractionMode: () => 'pointer',
  useTheme: () => ({ resolvedThemeKey: 'khalis-blue-light' }),
  AutoCompleteList: ({ items, isLoading, emptyMessage }: any) => (
    <ul data-testid="autocomplete-list">
      {isLoading && <li>Loading...</li>}
      {!isLoading && items.length === 0 && <li>{emptyMessage}</li>}
      {items.map((i: any) => <li key={i.id}>{i.text}</li>)}
    </ul>
  ),
  Adorner: ({ children, topRight }: any) => (
    <div data-testid="adorner">
      {topRight && <div data-testid="adorner-action">{topRight}</div>}
      {children}
    </div>
  ),
  Divider: () => <hr />,
  SearchBar: ({ placeholder, dropdown }: any) => (
    <div data-testid="search-bar" data-placeholder={placeholder}>{dropdown}</div>
  ),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
  usePathname: () => '/',
}));

jest.mock('@/components/Search/SearchForm', () => {
  const MockSearchForm = ({ children }: any) => (
    <div data-testid="search-form">
      {children({
        query: '',
        type: 0,
        source: 'all',
        writer: 'all',
        writers: [],
        raag: 'all',
        raags: [],
        placeholder: 'Search...',
        isShowKeyboard: false,
        setQueryAs: jest.fn(),
        handleSearchSourceChange: jest.fn(),
        handleSearchTypeChange: jest.fn(),
        handleSearchWriterChange: jest.fn(),
        handleSearchRaagChange: jest.fn(),
        handleSubmit: jest.fn(),
        handleReset: jest.fn(),
        autoDetectGurmukhi: jest.fn(),
      })}
    </div>
  );
  return MockSearchForm;
});

jest.mock('@/components/Search/SearchBarGroup', () => {
  const MockSearchBarGroup = (props: any) => (
    <div data-testid="search-bar-group" data-query={props.query} />
  );
  MockSearchBarGroup.displayName = 'MockSearchBarGroup';
  return MockSearchBarGroup;
});

jest.mock('@/util', () => ({
  toAngURL: jest.fn(() => '/ang?ang=1&source=G'),
  readAng: jest.fn(() => 0),
  timeMath: {
    parseTime: jest.fn(() => [0, 0]),
    isInRange: jest.fn(() => false),
  },
}));

jest.mock('@/util/analytics', () => ({
  ...jest.requireActual('@/util/analytics'),
  clickEvent: jest.fn(),
  trackEvent: jest.fn(),
  errorEvent: jest.fn(),
  useFlow: () => ({ flowId: 'test-flow', start: jest.fn(), track: jest.fn(), end: jest.fn() }),
}));

jest.mock('@/constants', () => ({
  TIMED_BAANI_LINKS: [],
  TEXTS: { SEHAJ_PAATH: (ang: string) => `Sehaj Paath Ang ${ang}` },
  LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN: '__khalis_auth_token__',
}));

jest.mock('@/features/actions', () => ({
  setMultiViewPanel: jest.fn((v) => ({ type: 'SET_MULTI_VIEW_PANEL', payload: v })),
}));

// Prevent BaaniSearchPanel from fetching
global.fetch = jest.fn(() =>
  Promise.resolve({ json: () => Promise.resolve([]) })
) as jest.Mock;

// ── Helpers ────────────────────────────────────────────────────────────

const mockStore = configureStore([]);

const defaultState = {
  shortcuts: {
    enabledIds: getDefaultEnabledIds(),
    customShabads: [],
    customBaanis: [],
  },
  showMultiViewPanel: false,
};

const renderShortcuts = (stateOverrides = {}) => {
  const store = mockStore({ ...defaultState, ...stateOverrides });
  return render(
    <Provider store={store}>
      <Shortcuts />
    </Provider>
  );
};

// ── Tests ──────────────────────────────────────────────────────────────

describe('Shortcuts', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the default tray layout', () => {
    const { container } = renderShortcuts();
    expect(container).toMatchSnapshot();
  });

  it('renders overflow — many shortcuts with custom shabads and baanis', () => {
    const allIds = SHORTCUT_REGISTRY.map((s) => s.id);
    const customShabads = [
      { shabadId: 100, title: 'Custom Shabad 1', url: '/shabad?id=100' },
      { shabadId: 200, title: 'Custom Shabad 2', url: '/shabad?id=200' },
      { shabadId: 300, title: 'Custom Shabad 3', url: '/shabad?id=300' },
    ];
    const customBaanis = [
      { baaniId: 100, title: 'Custom Baani 1', url: '/sundar-gutka/custom-1' },
      { baaniId: 200, title: 'Custom Baani 2', url: '/sundar-gutka/custom-2' },
      { baaniId: 300, title: 'Custom Baani 3', url: '/sundar-gutka/custom-3' },
    ];

    const { container } = renderShortcuts({
      shortcuts: {
        enabledIds: [
          ...allIds,
          ...customShabads.map((s) => `custom-shabad-${s.shabadId}`),
          ...customBaanis.map((b) => `custom-baani-${b.baaniId}`),
        ],
        customShabads,
        customBaanis,
      },
    });

    expect(container).toMatchSnapshot();
  });

  it('renders the Add Shortcut dialog — browse view', () => {
    const { container, getAllByTestId } = renderShortcuts();

    // Click the add button on the main tray
    const addBtn = getAllByTestId('add-btn')[0];
    fireEvent.click(addBtn);

    expect(container).toMatchSnapshot();
  });

  it('renders the Add Bani dialog', () => {
    const { container, getAllByTestId, getAllByText } = renderShortcuts();

    // Open dialog
    fireEvent.click(getAllByTestId('add-btn')[0]);
    // Click "Add Bani" button
    fireEvent.click(getAllByText('Add Bani')[0]);

    expect(container).toMatchSnapshot();
  });

  it('renders the Add Shabad dialog', () => {
    const { container, getAllByTestId, getAllByText } = renderShortcuts();

    // Open dialog
    fireEvent.click(getAllByTestId('add-btn')[0]);
    // Click "Add Shabad" button
    fireEvent.click(getAllByText('Add Shabad')[0]);

    expect(container).toMatchSnapshot();
  });
});
