import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureMockStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import SettingsPanel from '../SettingsPanel';

// The library Dialog closes on Escape by calling its onClose (sikhi-ui 1.39.0,
// tested there). Here, check the panel hands it an onClose that closes the panel.
let mockDialogOnClose: (() => void) | undefined;

jest.mock('@khalisfoundation/sikhi-ui', () => {
  const Stub = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
  return {
    Dialog: ({ isOpen, onClose, children }: { isOpen: boolean; onClose?: () => void; children?: React.ReactNode }) => {
      mockDialogOnClose = onClose;
      return isOpen ? <div role="dialog">{children}</div> : null;
    },
    BottomSheet: Stub,
    PrimaryButton: ({ children }: { children?: React.ReactNode }) => <button>{children}</button>,
    CloseButton: () => <button>Close</button>,
    Icon: () => <span />,
    Divider: () => <hr />,
    SectionNav: () => <nav />,
    SectionNavToggle: () => <button />,
    ScrollRow: Stub,
    useIsMobile: () => false,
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

describe('SettingsPanel (All Options)', () => {
  beforeEach(() => {
    mockDialogOnClose = undefined;
  });

  it("closes when the library Dialog asks it to (Escape or an overlay click)", () => {
    const store = renderPanel(true);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(mockDialogOnClose).toEqual(expect.any(Function));

    mockDialogOnClose?.();

    expect(store.getActions()).toEqual(
      expect.arrayContaining([expect.objectContaining({ type: 'SET_SETTINGS_PANEL', payload: false })]),
    );
  });

  it('renders no dialog while closed', () => {
    renderPanel(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
