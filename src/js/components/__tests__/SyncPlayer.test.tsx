import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Box: ({ children, className }: any) => <div className={className}>{children}</div>,
  Icon: ({ name }: any) => <span data-testid="icon" data-name={name} />,
  PrimaryButton: ({ children, onClick, 'aria-label': ariaLabel }: any) => (
    <button onClick={onClick} aria-label={ariaLabel}>{children}</button>
  ),
}));

jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  ACTIONS: { SYNC_EXITED: 'sync_exited', TOP_NAV_CLICKED: 'top_nav_clicked' },
}));

import { SyncPlayer } from '../SyncPlayer';

const mockStore = configureStore([]);
const renderWithStore = (ui: React.ReactElement, state: any = {}) => {
  const store = mockStore(state);
  return { store, ...render(<Provider store={store}>{ui}</Provider>) };
};

describe('SyncPlayer', () => {
  it('renders the namespace inside the "Sangat Sync: Connected to <code>" text', () => {
    renderWithStore(<SyncPlayer namespaceString="ABC-DEF" />);
    expect(screen.getByText(/Sangat Sync/)).toBeInTheDocument();
    expect(screen.getByText('ABC-DEF')).toBeInTheDocument();
  });

  it('falls back to an em-dash when no namespace is supplied', () => {
    renderWithStore(<SyncPlayer />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('dispatches requestSyncDisconnect when the stop button is clicked', () => {
    const { store } = renderWithStore(<SyncPlayer namespaceString="ABC-DEF" />);
    fireEvent.click(screen.getByLabelText('Stop'));
    expect(store.getActions()).toContainEqual({
      type: 'sync/requestSyncDisconnect',
    });
  });

  it('invokes onStop after dispatching the disconnect request', () => {
    const onStop = jest.fn();
    renderWithStore(<SyncPlayer namespaceString="ABC-DEF" onStop={onStop} />);
    fireEvent.click(screen.getByLabelText('Stop'));
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it('dispatches setSyncPaused(true) when Pause is clicked (resumed → paused)', () => {
    const { store } = renderWithStore(
      <SyncPlayer namespaceString="ABC-DEF" />,
      { sync: { isPaused: false } },
    );
    fireEvent.click(screen.getByLabelText('Pause'));
    expect(store.getActions()).toContainEqual({
      type: 'sync/setSyncPaused',
      payload: true,
    });
  });

  it('dispatches setSyncPaused(false) when Resume is clicked (paused → resumed)', () => {
    const { store } = renderWithStore(
      <SyncPlayer namespaceString="ABC-DEF" />,
      { sync: { isPaused: true } },
    );
    fireEvent.click(screen.getByLabelText('Resume'));
    expect(store.getActions()).toContainEqual({
      type: 'sync/setSyncPaused',
      payload: false,
    });
  });
});
