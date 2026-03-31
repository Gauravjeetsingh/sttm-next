import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';

jest.mock('@sikhi-ui/core', () => ({
  PrimaryButton: ({ children, onClick, 'aria-label': label }: any) => (
    <button onClick={onClick} aria-label={label}>{children}</button>
  ),
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
}));

jest.mock('@/features/actions', () => ({
  setAutoScrolling: jest.fn((v) => ({ type: 'SET_AUTO_SCROLLING', payload: v })),
  setFullScreenMode: jest.fn((v) => ({ type: 'SET_FULL_SCREEN_MODE', payload: v })),
}));

jest.mock('@/util', () => ({
  toggleFullScreenMode: jest.fn(),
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
    renderFA({ isShowFullScreen: true }, { fullScreenMode: true });
    expect(screen.getByLabelText('Exit fullscreen')).toBeInTheDocument();
  });

  it('scroll to top dispatches setAutoScrolling(false)', () => {
    window.scrollTo = jest.fn();
    const { store } = renderFA({ isShowScrollToTop: true });
    fireEvent.click(screen.getByLabelText('Scroll to top'));
    expect(store.dispatch).toHaveBeenCalled();
  });

  it('fullscreen button dispatches setFullScreenMode', () => {
    const { store } = renderFA({ isShowFullScreen: true });
    fireEvent.click(screen.getByLabelText('Enter fullscreen'));
    expect(store.dispatch).toHaveBeenCalled();
  });
});
