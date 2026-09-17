import React from 'react';
import { act, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { KhalisAiThinking } from '../KhalisAiThinking';
import {
  REWRITE_PHASE_AFTER_MS,
  SEARCH_QUERY_PHASE_MS,
  type ThinkingStep,
} from '@/util/ai-thinking';

const step = (over: Partial<ThinkingStep> = {}): ThinkingStep => ({
  detail: null,
  durationMs: null,
  emittedAt: '2026-09-09T10:00:00.000Z',
  label: 'Searched Gurbani',
  stage: 'searching',
  ...over,
});

describe('KhalisAiThinking', () => {
  it('renders nothing for a settled turn that streamed no progress', () => {
    const { container } = render(<KhalisAiThinking steps={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  // Before the first progress event there is no trail to open, but the turn
  // has started and should read as in progress rather than as a stall.
  it('shows the dots and a status, with nothing to open, until the first progress event', () => {
    const { container } = render(<KhalisAiThinking steps={[]} running />);
    expect(screen.getByRole('status')).toHaveTextContent('Asking Khalis AI…');
    expect(container.querySelectorAll('.khalis-ai-thinking__dot')).toHaveLength(3);
    expect(container.querySelector('details')).not.toBeInTheDocument();
  });

  // A thread persisted before the trail existed has no `thinking` field.
  it('renders nothing for a turn that carries no trail at all', () => {
    const { container } = render(<KhalisAiThinking steps={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('is collapsed by default, so the answer is not read past it', () => {
    const { container } = render(<KhalisAiThinking steps={[step()]} />);
    expect(container.querySelector('details')).not.toHaveAttribute('open');
  });

  it('is headed by the running stage until the answer lands, then as how it was reached', () => {
    const { container, rerender } = render(<KhalisAiThinking steps={[step()]} running />);
    expect(screen.getByRole('status')).toHaveTextContent('Searching Gurbani for shabads…');
    expect(container.querySelector('details')).toHaveClass('khalis-ai-thinking--running');
    expect(screen.queryByText('How this answer was reached')).not.toBeInTheDocument();
    // The count is for reading the record back; while running, the stage is
    // the whole story.
    expect(screen.queryByText('1 step')).not.toBeInTheDocument();

    rerender(<KhalisAiThinking steps={[step({ durationMs: 1200 })]} running={false} />);
    expect(screen.getByRole('status')).toHaveTextContent('How this answer was reached');
    expect(container.querySelector('details')).not.toHaveClass('khalis-ai-thinking--running');
    expect(screen.getByText('1 step')).toBeInTheDocument();
    // Dots beside a settled answer would read as something still loading.
    expect(container.querySelector('.khalis-ai-thinking__dot')).not.toBeInTheDocument();
  });

  it('counts the search through its retrieval queries, one after another', () => {
    jest.useFakeTimers();
    try {
      const searching = step({
        detail: { retrievalQueries: ['what to wear', 'dress in Sikhi', 'modest clothing'] },
      });
      render(<KhalisAiThinking steps={[searching]} running />);
      // The status row and the running step in the trail show the same phase.
      expect(screen.getAllByText('Searching Gurbani (1 of 3)…')).toHaveLength(2);

      act(() => {
        jest.advanceTimersByTime(SEARCH_QUERY_PHASE_MS);
      });
      expect(screen.getAllByText('Searching Gurbani (2 of 3)…')).toHaveLength(2);

      act(() => {
        jest.advanceTimersByTime(SEARCH_QUERY_PHASE_MS);
      });
      expect(screen.getAllByText('Searching Gurbani (3 of 3)…')).toHaveLength(2);

      // The list is exhausted, so the last query holds until the stage ends.
      act(() => {
        jest.advanceTimersByTime(SEARCH_QUERY_PHASE_MS * 5);
      });
      expect(screen.getAllByText('Searching Gurbani (3 of 3)…')).toHaveLength(2);
    } finally {
      jest.useRealTimers();
    }
  });

  it('counts the steps in singular and plural', () => {
    const { rerender } = render(<KhalisAiThinking steps={[step()]} />);
    expect(screen.getByText('1 step')).toBeInTheDocument();
    rerender(<KhalisAiThinking steps={[step(), step({ stage: 'generating' })]} />);
    expect(screen.getByText('2 steps')).toBeInTheDocument();
  });

  it('lists each pass with what it decided', () => {
    render(
      <KhalisAiThinking
        steps={[
          step({ durationMs: 1500, detail: { candidateCount: 6, intent: 'pastoral' } }),
        ]}
      />,
    );
    expect(screen.getByText('Searched Gurbani')).toBeInTheDocument();
    expect(screen.getByText('1.5s')).toBeInTheDocument();
    expect(screen.getByText('6 shabads considered')).toBeInTheDocument();
    expect(screen.getByText('Read as a pastoral question')).toBeInTheDocument();
  });

  it('titles the running step live, then records it as done once the next begins', () => {
    jest.useFakeTimers();
    try {
      const rewriting = step({ stage: 'rewriting', label: 'Understood the question' });
      const { rerender } = render(<KhalisAiThinking steps={[rewriting]} />);
      expect(screen.getByText('Understanding your question…')).toBeInTheDocument();

      act(() => {
        jest.advanceTimersByTime(REWRITE_PHASE_AFTER_MS);
      });
      expect(screen.getByText('Deciding what to search for…')).toBeInTheDocument();
      expect(screen.queryByText('Understanding your question…')).not.toBeInTheDocument();

      // Once the search starts, the rewrite step is closed and reads as a
      // record; the new step opens on its own live label.
      rerender(
        <KhalisAiThinking
          steps={[{ ...rewriting, durationMs: 4000 }, step({ stage: 'searching' })]}
        />,
      );
      expect(screen.getByText('Understood the question')).toBeInTheDocument();
      expect(screen.getByText('Searching Gurbani for shabads…')).toBeInTheDocument();
      expect(screen.queryByText('Deciding what to search for…')).not.toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });

  it('omits a duration that is still unknown rather than showing a placeholder', () => {
    const { container } = render(<KhalisAiThinking steps={[step({ durationMs: null })]} />);
    expect(container.querySelector('.khalis-ai-thinking__duration')).not.toBeInTheDocument();
  });

  // The same stage runs twice when a pass is rejected and retried.
  it('keeps repeated stages apart', () => {
    render(
      <KhalisAiThinking
        steps={[
          step({ stage: 'validating', label: 'Checked the answer', durationMs: 900 }),
          step({
            stage: 'validating',
            label: 'Checked the answer again',
            detail: { attempt: 2 },
            durationMs: 800,
          }),
        ]}
      />,
    );
    expect(screen.getByText('Checked the answer')).toBeInTheDocument();
    expect(screen.getByText('Checked the answer again')).toBeInTheDocument();
  });
});
