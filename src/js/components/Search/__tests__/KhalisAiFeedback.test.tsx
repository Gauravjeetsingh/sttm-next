import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockRateTurn = jest.fn();
jest.mock('@/hooks', () => ({ useShabadContext: () => ({ rateTurn: mockRateTurn }) }));
jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  ACTIONS: { ASK_ANSWER_RATED: 'ask_answer_rated' },
}));
jest.mock('@khalisfoundation/sikhi-ui', () => ({
  PrimaryButton: ({ children, ...props }: any) => <button {...props}>{children}</button>,
  cn: (...classes: unknown[]) => classes.filter(Boolean).join(' '),
}));

import { KhalisAiFeedback } from '../KhalisAiFeedback';
import { KhalisAiFeedbackRateLimitError } from '@/util/khalis-ai-api';

const turn = (overrides: Record<string, unknown> = {}) =>
  ({
    id: 'local-1',
    question: 'what is naam?',
    status: 'answered',
    answer: 'Naam is remembrance.',
    selectedShabadId: '42',
    auditTraceId: '6f1c2c1e-4b7a-4a44-9b0d-6a4b3c2d1e0f',
    feedback: null,
    ...overrides,
  }) as any;

describe('KhalisAiFeedback', () => {
  beforeEach(() => {
    mockRateTurn.mockReset().mockResolvedValue(undefined);
  });

  it('is absent for an answer with no trace to address', () => {
    const { container } = render(<KhalisAiFeedback turn={turn({ auditTraceId: null })} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('sends a thumbs up at once and thanks the reader', async () => {
    render(<KhalisAiFeedback turn={turn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Helpful' }));
    expect(mockRateTurn).toHaveBeenCalledWith('local-1', { rating: 'up' });
    expect(await screen.findByText('Thanks for the feedback')).toBeInTheDocument();
    expect(screen.queryByText('What went wrong?')).not.toBeInTheDocument();
  });

  it('sends a thumbs down, then asks why and sends the reason with a note', async () => {
    render(<KhalisAiFeedback turn={turn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Not helpful' }));
    expect(mockRateTurn).toHaveBeenCalledWith('local-1', { rating: 'down' });
    expect(await screen.findByText('What went wrong?')).toBeInTheDocument();
    // Nothing to send until a reason is picked.
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    fireEvent.click(screen.getByRole('radio', { name: 'Wrong Shabad' }));
    fireEvent.change(screen.getByLabelText('Tell us more (optional)'), {
      target: { value: '  It answered from the wrong bani.  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(mockRateTurn).toHaveBeenLastCalledWith('local-1', {
      rating: 'down',
      reason: 'wrong_shabad',
      comment: 'It answered from the wrong bani.',
    });
    expect(await screen.findByText('Thanks for the feedback')).toBeInTheDocument();
    expect(screen.queryByText('What went wrong?')).not.toBeInTheDocument();
  });

  it('shows the vote already sent, and does not resend it', () => {
    render(<KhalisAiFeedback turn={turn({ feedback: { rating: 'down' } })} />);
    const down = screen.getByRole('button', { name: 'Not helpful' });
    expect(down).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Helpful' })).toHaveAttribute('aria-pressed', 'false');
    // A restored down-vote does not reopen the form.
    expect(screen.queryByText('What went wrong?')).not.toBeInTheDocument();
    fireEvent.click(down);
    expect(mockRateTurn).not.toHaveBeenCalled();
  });

  it('says so when the backend refuses, and names the rate limit', async () => {
    mockRateTurn.mockRejectedValueOnce(new Error('500'));
    render(<KhalisAiFeedback turn={turn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Helpful' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be sent');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Helpful' })).toBeEnabled());

    mockRateTurn.mockRejectedValueOnce(new KhalisAiFeedbackRateLimitError(30));
    fireEvent.click(screen.getByRole('button', { name: 'Not helpful' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Too much feedback at once');
  });
});
