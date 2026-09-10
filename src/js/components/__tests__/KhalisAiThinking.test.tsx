import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { KhalisAiThinking } from '../KhalisAiThinking';
import type { ThinkingStep } from '@/util/ai-thinking';

const step = (over: Partial<ThinkingStep> = {}): ThinkingStep => ({
  detail: null,
  durationMs: null,
  emittedAt: '2026-09-09T10:00:00.000Z',
  label: 'Searching Gurbani',
  stage: 'searching',
  ...over,
});

describe('KhalisAiThinking', () => {
  it('renders nothing before the first progress event', () => {
    const { container } = render(<KhalisAiThinking steps={[]} />);
    expect(container).toBeEmptyDOMElement();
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
    expect(screen.getByText('Searching Gurbani')).toBeInTheDocument();
    expect(screen.getByText('1.5s')).toBeInTheDocument();
    expect(screen.getByText('6 Shabads considered')).toBeInTheDocument();
    expect(screen.getByText('Read as a pastoral question')).toBeInTheDocument();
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
          step({ stage: 'validating', label: 'Checking the answer' }),
          step({ stage: 'validating', label: 'Checking the answer (retry 2)' }),
        ]}
      />,
    );
    expect(screen.getByText('Checking the answer')).toBeInTheDocument();
    expect(screen.getByText('Checking the answer (retry 2)')).toBeInTheDocument();
  });
});
