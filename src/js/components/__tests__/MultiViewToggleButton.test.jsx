import React from 'react';
import { Provider } from 'react-redux';
import { render, fireEvent } from '@testing-library/react';
import { mockStore } from '../__mocks__';

import MultiViewButton from '../MultiViewButton'
import { setMultiViewPanel } from "@/features/actions";

describe('<MultiViewToggleButton />', () => {
  let store;

  beforeEach(() => {
    store = mockStore({
      showMultiViewPanel: false,
      showPinSettings: false,
    });

    store.dispatch = jest.fn();
  });

  it('should dispatch an action on button click', () => {
    const { getByRole } = render(
      <Provider store={store}>
        <MultiViewButton />
      </Provider>
    );

    fireEvent.click(getByRole('button'));

    expect(store.dispatch).toHaveBeenCalledTimes(1);
    expect(store.dispatch).toHaveBeenCalledWith(
      setMultiViewPanel(true)
    );
  });
})
