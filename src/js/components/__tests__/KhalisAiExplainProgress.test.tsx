import React from 'react';
import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { KhalisAiExplainProgress } from '../KhalisAiExplainProgress';
import { EXPLAIN_PHASES } from '@/util/explain-progress';

describe('KhalisAiExplainProgress', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('shows the dots beside the first phase as soon as the wait starts', () => {
    const { container } = render(<KhalisAiExplainProgress />);
    expect(screen.getByRole('status')).toHaveTextContent(EXPLAIN_PHASES[0].label);
    expect(container.querySelectorAll('.khalis-ai-thinking__dot')).toHaveLength(3);
    // Dressed as a running turn, and with nothing to open.
    expect(container.firstChild).toHaveClass('khalis-ai-thinking--running');
    expect(container.querySelector('details')).not.toBeInTheDocument();
  });

  it('moves through the phases as the wait goes on, and holds on the last', () => {
    render(<KhalisAiExplainProgress />);
    const status = screen.getByRole('status');
    EXPLAIN_PHASES.slice(1).forEach((phase, index) => {
      const previous = EXPLAIN_PHASES[index];
      act(() => jest.advanceTimersByTime(phase.afterMs - previous.afterMs));
      expect(status).toHaveTextContent(phase.label);
    });
    act(() => jest.advanceTimersByTime(60_000));
    expect(status).toHaveTextContent(EXPLAIN_PHASES[EXPLAIN_PHASES.length - 1].label);
  });

  it('starts its clock over when remounted, as a retry does', () => {
    const { unmount } = render(<KhalisAiExplainProgress />);
    act(() => jest.advanceTimersByTime(EXPLAIN_PHASES[1].afterMs));
    expect(screen.getByRole('status')).toHaveTextContent(EXPLAIN_PHASES[1].label);
    unmount();
    render(<KhalisAiExplainProgress />);
    expect(screen.getByRole('status')).toHaveTextContent(EXPLAIN_PHASES[0].label);
  });
});
