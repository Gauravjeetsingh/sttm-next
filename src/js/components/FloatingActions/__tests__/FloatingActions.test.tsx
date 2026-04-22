import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

const mockToggle = jest.fn();
let mockIsFullscreen = false;

jest.mock('@sikhi-ui/core', () => ({
  PrimaryButton: ({ children, onClick, 'aria-label': label }: any) => (
    <button onClick={onClick} aria-label={label}>{children}</button>
  ),
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
  useFullscreen: () => ({ isFullscreen: mockIsFullscreen, toggle: mockToggle, enter: jest.fn(), exit: jest.fn() }),
}));

jest.mock('@/features/actions', () => ({
  setAutoScrolling: jest.fn((v) => ({ type: 'SET_AUTO_SCROLLING', payload: v })),
  setFullScreenMode: jest.fn((v) => ({ type: 'SET_FULL_SCREEN_MODE', payload: v })),
}));

import { FloatingActions } from '../FloatingActions';

const mockStore = configureStore([]);

const renderFA = (props: any = {}, state: any = {}) => {
  const store = mockStore({ fullScreenMode: false, ...state });
  store.dispatch = jest.fn(store.dispatch);
  return { ...render(
    <Provider store={store}><FloatingActions {...props} /></Provider>
  ), store };
};

describe('FloatingActions', () => {
  it('returns null when nothing to show', () => {
    const { container } = renderFA();
    expect(container.innerHTML).toBe('');
  });

  it('renders scroll to top button', () => {
    renderFA({ isShowScrollToTop: true });
    expect(screen.getByLabelText('Scroll to top')).toBeInTheDocument();
  });

  it('renders fullscreen button', () => {
    renderFA({ isShowFullScreen: true });
    expect(screen.getByLabelText('Enter fullscreen')).toBeInTheDocument();
  });

  it('shows exit fullscreen when in fullscreen mode', () => {
    mockIsFullscreen = true;
    renderFA({ isShowFullScreen: true });
    expect(screen.getByLabelText('Exit fullscreen')).toBeInTheDocument();
    mockIsFullscreen = false;
  });

  it('scroll to top dispatches setAutoScrolling(false)', () => {
    window.scrollTo = jest.fn();
    const { store } = renderFA({ isShowScrollToTop: true });
    fireEvent.click(screen.getByLabelText('Scroll to top'));
    expect(store.dispatch).toHaveBeenCalled();
  });

  it('fullscreen button calls toggle', () => {
    renderFA({ isShowFullScreen: true });
    fireEvent.click(screen.getByLabelText('Enter fullscreen'));
    expect(mockToggle).toHaveBeenCalled();
  });
});
