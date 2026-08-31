import React from 'react';
import { Provider } from 'react-redux';
import { render } from '@testing-library/react'
import '@testing-library/jest-dom';
import { mockStore } from '../__mocks__';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  PrimaryButton: ({ children, onClick, ...rest }: React.PropsWithChildren<{
    onClick?: () => void;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    variant?: string;
    mode?: string;
    size?: string;
    shape?: string;
  }> & React.HTMLAttributes<HTMLButtonElement>) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { variant, mode, size, shape, leftIcon, rightIcon, ...domRest } = rest;
    return (
      <button onClick={onClick} {...domRest}>
        {leftIcon}
        {children}
        {rightIcon}
      </button>
    );
  },
  Icon: ({ name, size }: { name?: string; size?: string }) => <span data-icon={name} data-size={size} />,
  Divider: () => <hr />,
  Dialog: ({ children, isOpen, headerLeft, headerRight }: { children?: React.ReactNode; isOpen?: boolean; headerLeft?: React.ReactNode; headerRight?: React.ReactNode }) =>
    isOpen ? (
      <div>
        {headerLeft}
        {headerRight}
        {children}
      </div>
    ) : null,
}));

import MultipleShabadsDisplay from "../MultipleShabadsDisplay";

describe('Multiple Shabads Display', () => {
  let store;

  beforeEach(() => {
    store = mockStore({
      multipleShabads: [],
      showMultiViewPanel: true
    });

    store.dispatch = jest.fn();

    global.scrollTo = jest.fn()

    render(
      <Provider store={store}>
        <MultipleShabadsDisplay />
      </Provider>
    );
  });

  it('should render successfully', () => {
  });
  /*
  it('should be visible with given state from Redux store', () => {
    expect(screen.getByTestId('multi-view')).toBeVisible();
  });

  it('should be render shabads after redux dispatch', () => {
    store.dispatch(setMultipleShabads(mockShabad))
    expect(store.dispatch).toHaveBeenCalledTimes(1);
  });
    */
})