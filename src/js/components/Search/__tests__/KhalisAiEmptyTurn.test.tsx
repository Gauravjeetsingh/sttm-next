import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

const mockOpenWidget = jest.fn();
const mockClickEvent = jest.fn();
const mockLogin = jest.fn();
jest.mock('@/util/freshworks', () => ({ openFreshworksWidget: () => mockOpenWidget() }));
jest.mock('@/util/auth', () => ({ loginWithSso: (...args: unknown[]) => mockLogin(...args) }));
jest.mock('@/util/analytics', () => ({
  clickEvent: (...args: unknown[]) => mockClickEvent(...args),
  ACTIONS: { ASK_REPORT_UNANSWERED: 'ask_report_unanswered' },
}));

import { KhalisAiEmptyTurn } from '../KhalisAiEmptyTurn';

describe('KhalisAiEmptyTurn', () => {
  beforeEach(() => {
    mockOpenWidget.mockClear();
    mockClickEvent.mockClear();
    mockLogin.mockClear();
  });

  it('offers the sign-in when an explain needs one', async () => {
    render(
      <KhalisAiEmptyTurn
        turn={{ status: 'error', code: 'LOGIN_REQUIRED', message: 'Sign in to use Explain this Shabad.' }}
      />,
    );
    expect(screen.getByText('Sign in to use Explain this Shabad.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sign in to continue' }));
    expect(mockLogin).toHaveBeenCalledTimes(1);
    // Not a call that could have been wrong — no "let us know".
    expect(screen.queryByRole('button', { name: 'let us know' })).not.toBeInTheDocument();
  });

  it('offers to report an off-topic call, opening the support widget', async () => {
    render(<KhalisAiEmptyTurn turn={{ status: 'refused', code: 'OUT_OF_SCOPE', message: null }} />);
    expect(screen.getByText(/did not read as one/u)).toBeInTheDocument();
    const link = screen.getByRole('button', { name: 'let us know' });
    await userEvent.click(link);
    expect(mockOpenWidget).toHaveBeenCalledTimes(1);
    expect(mockClickEvent).toHaveBeenCalledWith({
      action: 'ask_report_unanswered',
      label: 'OUT_OF_SCOPE',
    });
  });

  it('offers the same for no match', () => {
    render(<KhalisAiEmptyTurn turn={{ status: 'no_match', message: null }} />);
    expect(screen.getByRole('button', { name: 'let us know' })).toBeInTheDocument();
  });

  it('does not offer it where the reason is definite', () => {
    const { rerender } = render(
      <KhalisAiEmptyTurn turn={{ status: 'refused', code: 'UNSUPPORTED_LANGUAGE', message: null }} />,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(<KhalisAiEmptyTurn turn={{ status: 'refused', code: 'FAITH_ATTACK', message: null }} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(
      <KhalisAiEmptyTurn
        turn={{ status: 'error', code: 'PROVIDER_UNAVAILABLE', retryable: true, message: null }}
      />,
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('renders nothing for a turn that answered', () => {
    const { container } = render(<KhalisAiEmptyTurn turn={{ status: 'answered', message: null }} />);
    expect(container).toBeEmptyDOMElement();
  });
});
