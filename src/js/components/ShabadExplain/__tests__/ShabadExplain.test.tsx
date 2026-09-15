import React from 'react';
import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';

import { ShabadExplain } from '../ShabadExplain';

const EXPLANATION = {
  summary: 'What this Shabad is about.',
  verses: [
    { gurmukhi: 'ਸਤਿਗੁਰ', explanation: 'What this line means.' },
    { gurmukhi: 'ਨਾਨਕ', explanation: 'What the second line means.' },
  ],
  key_takeaways: ['Takeaway one'],
  daily_routine: ['Routine one'],
};

describe('ShabadExplain', () => {
  it('renders every section of the explanation', () => {
    render(<ShabadExplain explanation={EXPLANATION} />);
    expect(screen.getByText('What this Shabad is about.')).toBeInTheDocument();
    expect(screen.getByText('What this line means.')).toBeInTheDocument();
    expect(screen.getByText('What the second line means.')).toBeInTheDocument();
    expect(screen.getByText('Takeaway one')).toBeInTheDocument();
    expect(screen.getByText('Routine one')).toBeInTheDocument();
  });

  it('lists every section and verse in the table of contents, linked to its anchor', () => {
    render(<ShabadExplain explanation={EXPLANATION} />);
    const contents = screen.getByRole('navigation', { name: 'Contents' });
    expect(within(contents).getByRole('link', { name: 'Summary' })).toHaveAttribute(
      'href',
      '#summary',
    );
    expect(within(contents).getByRole('link', { name: 'Verse by verse' })).toHaveAttribute(
      'href',
      '#verse-by-verse',
    );
    expect(within(contents).getByRole('link', { name: 'ਸਤਿਗੁਰ' })).toHaveAttribute(
      'href',
      '#verse-1',
    );
    expect(within(contents).getByRole('link', { name: 'ਨਾਨਕ' })).toHaveAttribute(
      'href',
      '#verse-2',
    );
    expect(within(contents).getByRole('link', { name: 'Key takeaways' })).toHaveAttribute(
      'href',
      '#key-takeaways',
    );
    expect(
      within(contents).getByRole('link', { name: 'Bringing it into daily life' }),
    ).toHaveAttribute('href', '#daily-life');

    // Each anchor lands on a real section.
    expect(document.getElementById('summary')).toBeInTheDocument();
    expect(document.getElementById('verse-by-verse')).toBeInTheDocument();
    expect(document.getElementById('verse-2')).toHaveTextContent('ਨਾਨਕ');
    expect(document.getElementById('key-takeaways')).toBeInTheDocument();
    expect(document.getElementById('daily-life')).toBeInTheDocument();
  });

  it('omits sections the response left empty, from the body and the contents', () => {
    render(
      <ShabadExplain
        explanation={{ summary: '', verses: [], key_takeaways: ['Only this'], daily_routine: [] }}
      />,
    );
    expect(screen.queryByText('Summary')).not.toBeInTheDocument();
    expect(screen.queryByText('Verse by verse')).not.toBeInTheDocument();
    expect(screen.queryByText('Bringing it into daily life')).not.toBeInTheDocument();
    const contents = screen.getByRole('navigation', { name: 'Contents' });
    expect(within(contents).getAllByRole('link')).toHaveLength(1);
  });

  it('renders no contents when there is nothing to list', () => {
    render(
      <ShabadExplain
        explanation={{ summary: '', verses: [], key_takeaways: [], daily_routine: [] }}
      />,
    );
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
