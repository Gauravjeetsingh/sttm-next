import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureMockStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import SettingsPanel from '../SettingsPanel';

// The real hook would need the library's own React copy; record what the
// panel registers and run the handler directly.
const mockUseKeyboardShortcut = jest.fn();

jest.mock('@khalisfoundation/sikhi-ui', () => {
  const Stub = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
  return {
    Dialog: ({ isOpen, children }: { isOpen: boolean; children?: React.ReactNode }) =>
      isOpen ? <div role="dialog">{children}</div> : null,
    BottomSheet: Stub,
    PrimaryButton: ({ children }: { children?: React.ReactNode }) => <button>{children}</button>,
    CloseButton: () => <button>Close</button>,
    Icon: () => <span />,
    Divider: () => <hr />,
    SectionNav: () => <nav />,
    SectionNavToggle: () => <button />,
    ScrollRow: Stub,
    useIsMobile: () => false,
    useKeyboardShortcut: (...args: unknown[]) => mockUseKeyboardShortcut(...args),
    useScrollSpy: () => ({ activeKey: null, scrollRef: { current: null }, navRef: { current: null }, scrollToKey: jest.fn() }),
  };
});

jest.mock('@/components/ShabadSettings', () => {
  const Section = () => <div />;
  return {
    Meanings: Section,
    Display: Section,
    ReadingMode: Section,
    AudioControls: Section,
    Others: Section,
    Actions: Section,
    SettingsBottomBar: Section,
  };
});

const mockStore = configureMockStore([thunk]);

const renderPanel = (showSettingsPanel: boolean) => {
  const store = mockStore({ showSettingsPanel, larivaar: false, larivaarAssist: false });
  render(
    <Provider store={store}>
      <SettingsPanel />
    </Provider>,
  );
  return store;
};

const lastEscapeShortcut = () => {
  const calls = mockUseKeyboardShortcut.mock.calls.filter(([key]) => key === 'escape');
  return calls[calls.length - 1] as [string, () => void, { enabled: boolean }];
};

describe('SettingsPanel (All Options)', () => {
  beforeEach(() => mockUseKeyboardShortcut.mockClear());

  it('closes on Escape while open', () => {
    const store = renderPanel(true);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    const [, onEscape, options] = lastEscapeShortcut();
    expect(options.enabled).toBe(true);
    onEscape();

    expect(store.getActions()).toEqual(
      expect.arrayContaining([expect.objectContaining({ type: 'SET_SETTINGS_PANEL', payload: false })]),
    );
  });

  it('does not listen for Escape while closed', () => {
    renderPanel(false);
    expect(lastEscapeShortcut()[2].enabled).toBe(false);
  });
});
