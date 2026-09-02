import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Box: ({ children, className }: any) => <div data-testid="box" className={className}>{children}</div>,
  PrimaryButton: ({ children, onClick, 'aria-label': label }: any) => (
    <button onClick={onClick} aria-label={label}>{children}</button>
  ),
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
}));

import Banner from '../Banner';

describe('Banner', () => {
  it('renders message text', () => {
    render(<Banner banner={{ type: '1', message: 'Test banner message' }} />);
    expect(screen.getByText('Test banner message')).toBeInTheDocument();
  });

  it('renders glass box', () => {
    render(<Banner banner={{ type: '1', message: 'Test' }} />);
    expect(screen.getByTestId('box')).toHaveClass('banner-glass');
  });

  it('renders dismiss button', () => {
    render(<Banner banner={{ type: '1', message: 'Test' }} />);
    expect(screen.getByLabelText('Dismiss')).toBeInTheDocument();
  });

  it('calls onCrossIconClick when dismiss is clicked', () => {
    const onClose = jest.fn();
    render(<Banner banner={{ type: '1', message: 'Test' }} onCrossIconClick={onClose} />);
    fireEvent.click(screen.getByLabelText('Dismiss'));
    expect(onClose).toHaveBeenCalled();
  });

  it('renders link when label is provided', () => {
    render(<Banner banner={{ type: '1', message: 'Test', label: 'Click here', link: 'example.com' }} />);
    const link = screen.getByText('Click here');
    expect(link).toHaveAttribute('href', 'https://example.com');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('does not render link when no label', () => {
    render(<Banner banner={{ type: '1', message: 'Test' }} />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('returns null when disabled', () => {
    const { container } = render(<Banner banner={{ type: '1', message: 'Test', disabled: true }} />);
    expect(container.innerHTML).toBe('');
  });
});
