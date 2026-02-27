/* global describe, it, expect, jest */
import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import GurmukhiKeyboard from '../GurmukhiKeyboard';

describe('<GurmukhiKeyboard />', () => {
  it('renders correctly', () => {
    const { container } = render(
      <GurmukhiKeyboard active value={'mere'} onKeyClick={jest.fn()} />
    );

    expect(container).toMatchSnapshot();
  });
  it('triggers onKeyClick', () => {
    const onKeyClick = jest.fn();

    const { container } = render(
      <GurmukhiKeyboard active onKeyClick={onKeyClick} value={'mere'} />
    );

    // Click the 'A' key button — it uses data-value attribute
    const aButton = container.querySelector('button[data-value="A"]');
    fireEvent.click(aButton);

    expect(onKeyClick).toHaveBeenCalledWith('mereA');

    // Click backspace
    fireEvent.click(container.querySelector('[title="Backspace"]'));

    expect(onKeyClick).toHaveBeenCalledWith('mer');
  });
});
