import React from 'react';
import { render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';

import { ShabadExplain } from '../ShabadExplain';
import { EXPLANATION, EMPTY_EXPLANATION } from '@/util/test-fixtures/explain';

describe('ShabadExplain', () => {
  it('renders every section of the explanation', () => {
    render(<ShabadExplain explanation={EXPLANATION} />);
    // The teaching's paragraphs, with their inline emphasis.
    expect(screen.getByText('What this Shabad is about.')).toBeInTheDocument();
    expect(screen.getByText('teaches').tagName).toBe('EM');
    expect(screen.getByText('Where it leads the seeker.')).toBeInTheDocument();
    // Progression.
    expect(screen.getByText("The seeker's condition")).toBeInTheDocument();
    expect(screen.getByText('What keeps the seeker there.')).toBeInTheDocument();
    // Passages: every Gurmukhi line, and a multi-paragraph explanation.
    expect(screen.getByText('ਸਤਿਗੁਰ ਦੂਜੀ')).toBeInTheDocument();
    expect(screen.getByText('What this line means.')).toBeInTheDocument();
    expect(screen.getByText('And a second paragraph.')).toBeInTheDocument();
    // Key terms.
    expect(screen.getByText('Naam')).toBeInTheDocument();
    expect(screen.getByText('What it means in this shabad.')).toBeInTheDocument();
    // Living this teaching, tagged by kind.
    expect(screen.getByText('Notice')).toBeInTheDocument();
    expect(screen.getByText('Notice one')).toBeInTheDocument();
    expect(screen.getByText('Practice')).toBeInTheDocument();
    // Other readings, with the source linked out.
    expect(screen.getByRole('link', { name: 'Bhai Vir Singh (via SriGranth.org)' })).toHaveAttribute(
      'href',
      'https://www.srigranth.org/example',
    );
    expect(screen.getByText('Substantive')).toBeInTheDocument();
    expect(screen.getByText('How Prof. Sahib Singh reads the line.')).toBeInTheDocument();
    expect(screen.getByText('What the two readings disagree about.')).toBeInTheDocument();
    // The closing thought.
    expect(screen.getByText('The whole teaching in one thought.')).toBeInTheDocument();
  });

  it('lists every section and passage in the table of contents, linked to its anchor', () => {
    render(<ShabadExplain explanation={EXPLANATION} />);
    const contents = screen.getByRole('navigation', { name: 'Contents' });
    const link = (name: string) => within(contents).getByRole('link', { name });
    expect(link('The teaching')).toHaveAttribute('href', '#teaching');
    expect(link('How the shabad unfolds')).toHaveAttribute('href', '#how-it-unfolds');
    expect(link('Passage by passage')).toHaveAttribute('href', '#passage-by-passage');
    // A passage is listed by its first line.
    expect(link('ਸਤਿਗੁਰ')).toHaveAttribute('href', '#passage-1');
    expect(link('ਨਾਨਕ')).toHaveAttribute('href', '#passage-2');
    expect(link('Key terms')).toHaveAttribute('href', '#key-terms');
    expect(link('Living this teaching')).toHaveAttribute('href', '#living-this-teaching');
    expect(link('Other readings')).toHaveAttribute('href', '#other-readings');
    expect(link('One thought to carry')).toHaveAttribute('href', '#one-thought');

    // Each anchor lands on a real section.
    for (const id of [
      'teaching',
      'how-it-unfolds',
      'passage-by-passage',
      'key-terms',
      'living-this-teaching',
      'other-readings',
      'one-thought',
    ]) {
      expect(document.getElementById(id)).toBeInTheDocument();
    }
    expect(document.getElementById('passage-2')).toHaveTextContent('ਨਾਨਕ');
  });

  it('omits sections the response left empty, from the body and the contents', () => {
    render(
      <ShabadExplain
        explanation={{
          ...EMPTY_EXPLANATION,
          key_terms: [{ term: 'Only', meaning: 'this' }],
        }}
      />,
    );
    expect(screen.queryByText('The teaching')).not.toBeInTheDocument();
    expect(screen.queryByText('How the shabad unfolds')).not.toBeInTheDocument();
    expect(screen.queryByText('Passage by passage')).not.toBeInTheDocument();
    expect(screen.queryByText('Other readings')).not.toBeInTheDocument();
    const contents = screen.getByRole('navigation', { name: 'Contents' });
    expect(within(contents).getAllByRole('link')).toHaveLength(1);
  });

  it('shows an unlinkable source as plain text rather than a bad href', () => {
    render(
      <ShabadExplain
        explanation={{
          ...EMPTY_EXPLANATION,
          other_interpretations: [{ ...EXPLANATION.other_interpretations[0], url: '' }],
        }}
      />,
    );
    expect(screen.queryByRole('link', { name: /Bhai Vir Singh/ })).not.toBeInTheDocument();
    expect(screen.getAllByText('Bhai Vir Singh (via SriGranth.org)').length).toBeGreaterThan(0);
  });

  it('renders no contents when there is nothing to list', () => {
    render(<ShabadExplain explanation={EMPTY_EXPLANATION} />);
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });
});
