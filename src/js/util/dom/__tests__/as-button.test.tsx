import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { asButton } from '../as-button';

const Card = ({ onActivate }: { onActivate: () => void }) => (
  <div {...asButton(onActivate)} data-testid="card">
    Ang 394 <a href="/ang?ang=394">open Ang</a>
  </div>
);

describe('asButton', () => {
  it('is a focusable button', () => {
    render(<Card onActivate={jest.fn()} />);
    const card = screen.getByRole('button');
    expect(card).toHaveAttribute('tabindex', '0');
  });

  it.each(['Enter', ' '])('%p activates it', (key) => {
    const onActivate = jest.fn();
    render(<Card onActivate={onActivate} />);
    fireEvent.keyDown(screen.getByRole('button'), { key });
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it('a click activates it', () => {
    const onActivate = jest.fn();
    render(<Card onActivate={onActivate} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it('leaves keys on a link inside it to the link', () => {
    const onActivate = jest.fn();
    render(<Card onActivate={onActivate} />);
    fireEvent.keyDown(screen.getByRole('link'), { key: 'Enter' });
    expect(onActivate).not.toHaveBeenCalled();
  });
});
