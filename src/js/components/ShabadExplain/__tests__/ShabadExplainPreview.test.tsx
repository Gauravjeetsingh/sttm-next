import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@khalisfoundation/sikhi-ui', () => ({
  PrimaryButton: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
}));
const mockClickEvent = jest.fn();
jest.mock('@/util/analytics', () => ({
  clickEvent: (...args: unknown[]) => mockClickEvent(...args),
  ACTIONS: { EXPLAIN_CONTINUE_READING_CLICKED: 'explain_continue_reading_clicked' },
}));

import { ShabadExplainPreview, explainArticleUrl } from '../ShabadExplainPreview';
import { EXPLANATION } from '@/util/test-fixtures/explain';

describe('ShabadExplainPreview', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockClickEvent.mockClear();
  });

  it('shows only the opening paragraph of the teaching, not the rest', () => {
    render(<ShabadExplainPreview shabadId={189} explanation={EXPLANATION} />);
    expect(screen.getByText('What this Shabad is about.')).toBeInTheDocument();
    expect(screen.queryByText(/What it/)).not.toBeInTheDocument();
    expect(screen.queryByText('ਸਤਿਗੁਰ')).not.toBeInTheDocument();
    expect(screen.queryByText('What this line means.')).not.toBeInTheDocument();
    expect(screen.queryByText('Notice one')).not.toBeInTheDocument();
    expect(screen.queryByText('The whole teaching in one thought.')).not.toBeInTheDocument();
  });

  it('"Continue reading" opens the article for that shabad', () => {
    render(<ShabadExplainPreview shabadId={189} explanation={EXPLANATION} />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue reading' }));
    expect(mockPush).toHaveBeenCalledWith('/explain/189');
    expect(mockClickEvent).toHaveBeenCalledWith({
      action: 'explain_continue_reading_clicked',
      label: 'shabad:189',
    });
  });

  it('falls back to the one-line thought when the teaching is blank', () => {
    render(<ShabadExplainPreview shabadId={189} explanation={{ ...EXPLANATION, teaching: '' }} />);
    expect(screen.getByText('The whole teaching in one thought.')).toBeInTheDocument();
  });

  it('builds the article url from the shabad id', () => {
    expect(explainArticleUrl(23)).toBe('/explain/23');
    expect(explainArticleUrl('23')).toBe('/explain/23');
  });
});
