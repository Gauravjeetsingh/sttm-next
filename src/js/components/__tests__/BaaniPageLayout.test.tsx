import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/shabad',
  useSearchParams: () => new URLSearchParams(),
}));

jest.mock('@sikhi-ui/core', () => ({
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
  SideNav: ({ items, onSelect, activeKey }: any) => (
    <nav data-testid="side-nav">
      {items.map((it: any) => (
        <button
          key={it.key}
          data-testid={`rail-${it.key}`}
          data-active={it.key === activeKey}
          onClick={() => onSelect(it.key)}
        >
          {it.label}
        </button>
      ))}
    </nav>
  ),
  useIsMobile: () => false,
  useEventListener: () => undefined,
  cn: (...args: unknown[]) => args.filter(Boolean).join(' '),
}));

jest.mock('@/pages/SundarGutka/SundarGutkaSidePanel', () => ({
  SundarGutkaSidePanel: () => <div data-testid="sundar-gutka-side-panel" />,
}));
jest.mock('@/pages/BaniIndex/BaniIndexSidePanel', () => ({
  BaniIndexSidePanel: () => <div data-testid="bani-index-side-panel" />,
}));

jest.mock('@/components/AutoScrollControl', () => () => (
  <div data-testid="auto-scroll-control" />
));
jest.mock('@/components/ReviewTranslationsBanner', () => () => (
  <div data-testid="review-translations-banner" />
));

jest.mock('@/components/Search/SearchSidePanel', () => () => (
  <div data-testid="search-side-panel" />
));
jest.mock('@/components/ShabadSettings', () => ({
  ShabadSettings: () => <div data-testid="shabad-settings" />,
  Meanings: () => <div data-testid="meanings" />,
  Display: () => <div data-testid="display" />,
  ReadingMode: () => <div data-testid="reading-mode" />,
  AudioControls: () => <div data-testid="audio-controls" />,
  Others: () => <div data-testid="others" />,
}));
jest.mock('@/components/ShabadMeta', () => () => (
  <div data-testid="shabad-meta" />
));
jest.mock('@/components/SettingsPanel', () => () => (
  <div data-testid="settings-panel" />
));
jest.mock('@/components/ProgressBar', () => () => (
  <div data-testid="progress-bar" />
));
jest.mock('@/hooks', () => ({
  ShabadProvider: ({ children }: any) => <div data-testid="shabad-provider">{children}</div>,
  useImmersiveReading: jest.fn(),
}));

import BaaniPageLayout from '../BaaniPageLayout';

const mockStore = configureStore([]);

const renderLayout = (props: any = {}, stateOverrides: any = {}) => {
  const store = mockStore({
    isSearchPanelOpen: false,
    ...stateOverrides,
  });
  return render(
    <Provider store={store}>
      <BaaniPageLayout {...props}>
        <div data-testid="children">Content</div>
      </BaaniPageLayout>
    </Provider>
  );
};

describe('BaaniPageLayout', () => {
  it('renders ShabadProvider wrapping content', () => {
    renderLayout();
    expect(screen.getByTestId('shabad-provider')).toBeInTheDocument();
  });

  it('renders SearchSidePanel', () => {
    renderLayout();
    expect(screen.getByTestId('search-side-panel')).toBeInTheDocument();
  });

  it('renders ShabadSettings', () => {
    renderLayout();
    expect(screen.getByTestId('shabad-settings')).toBeInTheDocument();
  });

  it('renders ShabadMeta by default', () => {
    renderLayout();
    expect(screen.getByTestId('shabad-meta')).toBeInTheDocument();
  });

  it('hides ShabadMeta when showMeta is false', () => {
    renderLayout({ showMeta: false });
    expect(screen.queryByTestId('shabad-meta')).not.toBeInTheDocument();
  });

  it('renders children inside content viewer', () => {
    renderLayout();
    expect(screen.getByTestId('children')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('renders the side-nav rail with all panel items', () => {
    renderLayout();
    expect(screen.getByTestId('side-nav')).toBeInTheDocument();
    ['search', 'khalis-ai', 'gutka', 'index'].forEach((key) => {
      expect(screen.getByTestId(`rail-${key}`)).toBeInTheDocument();
    });
  });

  it('renders the Gutka panel when railSidePanel is gutka', () => {
    renderLayout({}, { search: { railSidePanel: 'gutka' } });
    expect(screen.getByTestId('sundar-gutka-side-panel')).toBeInTheDocument();
  });

  it('renders the Index panel when railSidePanel is index', () => {
    renderLayout({}, { search: { railSidePanel: 'index' } });
    expect(screen.getByTestId('bani-index-side-panel')).toBeInTheDocument();
  });

  it('renders SettingsPanel', () => {
    renderLayout();
    expect(screen.getByTestId('settings-panel')).toBeInTheDocument();
  });

  it('renders ProgressBar', () => {
    renderLayout();
    expect(screen.getByTestId('progress-bar')).toBeInTheDocument();
  });
});
