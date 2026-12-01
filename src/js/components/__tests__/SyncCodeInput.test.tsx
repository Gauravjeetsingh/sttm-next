import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

interface MockOtpProps {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  invalid: boolean;
  type: string;
  groups: number[];
  uppercase: boolean;
}

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  OtpInput: ({ value, onChange, placeholder, invalid, type, groups, uppercase }: MockOtpProps) => (
    <input
      data-testid="otp-input"
      data-placeholder={placeholder}
      data-type={type}
      data-groups={groups.join(',')}
      data-uppercase={String(!!uppercase)}
      aria-invalid={invalid || undefined}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  ),
  useIsMobile: () => false,
}));

import { SyncCodeInput } from '../SyncCodeInput';

const Harness = () => {
  const [code, setCode] = React.useState('');
  return <SyncCodeInput value={code} onChange={setCode} aria-label="Sync code" />;
};

describe('SyncCodeInput', () => {
  it('asks for a letter code with dash placeholders and an example', () => {
    render(<Harness />);
    const otp = screen.getByTestId('otp-input');
    expect(otp).toHaveAttribute('data-placeholder', '-');
    expect(otp).toHaveAttribute('data-groups', '3,3');
    expect(otp).toHaveAttribute('data-uppercase', 'true');
    expect(screen.getByText(/6 letter code/)).toBeInTheDocument();
    expect(screen.getByText('For example ABC-DEF')).toBeInTheDocument();
    expect(otp).not.toHaveAttribute('aria-invalid');
  });

  it('says the code has no numbers as soon as a digit is typed', () => {
    render(<Harness />);
    fireEvent.change(screen.getByTestId('otp-input'), { target: { value: '1' } });
    const message = screen.getByText('The code has letters only, no numbers.');
    expect(message).toHaveClass('sync-form__code-hint--error');
    expect(message).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByTestId('otp-input')).toHaveAttribute('aria-invalid', 'true');
  });

  it('goes back to the example once the digit is removed', () => {
    render(<Harness />);
    const otp = screen.getByTestId('otp-input');
    fireEvent.change(otp, { target: { value: 'AB1' } });
    fireEvent.change(otp, { target: { value: 'AB' } });
    expect(screen.queryByText('The code has letters only, no numbers.')).not.toBeInTheDocument();
    expect(screen.getByText('For example ABC-DEF')).toBeInTheDocument();
  });

  it('uppercases what is typed', () => {
    render(<Harness />);
    fireEvent.change(screen.getByTestId('otp-input'), { target: { value: 'kme' } });
    expect(screen.getByTestId('otp-input')).toHaveValue('KME');
  });
});
