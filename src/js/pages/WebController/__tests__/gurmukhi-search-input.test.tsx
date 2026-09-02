import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import GurmukhiSearchInput from '../gurmukhi-search-input';

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Icon: ({ name, className }: any) => (
    <span data-testid="icon" data-name={name} className={className} />
  ),
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- destructured to omit these props from ...rest so they are not spread onto the DOM button.
  PrimaryButton: ({ children, onClick, className, variant: _v, mode: _m, size: _s, ...rest }: any) => (
    <button data-testid="primary-btn" className={className} onClick={onClick} {...rest}>
      {children}
    </button>
  ),
  PrimaryInput: ({ value, onChange, placeholder, className, shape, rightActions }: any) => (
    <div data-testid="primary-input" className={className} data-shape={shape}>
      <input
        data-testid="primary-input__field"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      {rightActions}
    </div>
  ),
  GurmukhiKeyboard: ({ active, value, onKeyClick, onClose, className }: any) => (
    <div
      data-testid="gurmukhi-keyboard"
      data-active={active ? 'true' : 'false'}
      className={className}
    >
      <button data-testid="keyboard-key" onClick={() => onKeyClick(`${value}A`)}>
        A
      </button>
      <button data-testid="keyboard-close" onClick={onClose}>
        close
      </button>
    </div>
  ),
}));

describe('GurmukhiSearchInput', () => {
  it('renders with placeholder and current value', () => {
    render(<GurmukhiSearchInput value="abc" onChange={() => {}} placeholder="Search…" />);
    const field = screen.getByTestId('primary-input__field') as HTMLInputElement;
    expect(field.placeholder).toBe('Search…');
    expect(field.value).toBe('abc');
  });

  it('calls onChange when the user types', () => {
    const onChange = jest.fn();
    render(<GurmukhiSearchInput value="" onChange={onChange} />);
    fireEvent.change(screen.getByTestId('primary-input__field'), {
      target: { value: 'jap' },
    });
    expect(onChange).toHaveBeenCalledWith('jap');
  });

  it('keyboard is hidden by default and shown after toggling', () => {
    render(<GurmukhiSearchInput value="" onChange={() => {}} />);
    const keyboard = screen.getByTestId('gurmukhi-keyboard');
    expect(keyboard).toHaveAttribute('data-active', 'false');
    fireEvent.click(screen.getByLabelText('Toggle Gurmukhi keyboard'));
    expect(keyboard).toHaveAttribute('data-active', 'true');
    fireEvent.click(screen.getByLabelText('Toggle Gurmukhi keyboard'));
    expect(keyboard).toHaveAttribute('data-active', 'false');
  });

  it('keyboard key clicks call onChange with appended value', () => {
    const onChange = jest.fn();
    render(<GurmukhiSearchInput value="X" onChange={onChange} />);
    fireEvent.click(screen.getByTestId('keyboard-key'));
    expect(onChange).toHaveBeenCalledWith('XA');
  });

  it('keyboard close handler hides the keyboard', () => {
    render(<GurmukhiSearchInput value="" onChange={() => {}} />);
    fireEvent.click(screen.getByLabelText('Toggle Gurmukhi keyboard'));
    expect(screen.getByTestId('gurmukhi-keyboard')).toHaveAttribute('data-active', 'true');
    fireEvent.click(screen.getByTestId('keyboard-close'));
    expect(screen.getByTestId('gurmukhi-keyboard')).toHaveAttribute('data-active', 'false');
  });

  it('passes className to the wrapper and inputClassName to the input', () => {
    const { container } = render(
      <GurmukhiSearchInput
        value=""
        onChange={() => {}}
        className="my-wrap"
        inputClassName="my-input"
      />
    );
    expect(container.firstChild).toHaveClass('gurmukhi-search-input');
    expect(container.firstChild).toHaveClass('my-wrap');
    expect(screen.getByTestId('primary-input')).toHaveClass('my-input');
  });

  it('forwards the shape prop to the PrimaryInput', () => {
    render(<GurmukhiSearchInput value="" onChange={() => {}} shape="rounded-lg" />);
    expect(screen.getByTestId('primary-input')).toHaveAttribute('data-shape', 'rounded-lg');
  });
});
