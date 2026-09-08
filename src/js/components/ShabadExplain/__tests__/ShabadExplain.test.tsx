import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

import { ShabadExplain } from '../ShabadExplain';

const EXPLANATION = {
  summary: 'What this Shabad is about.',
  verses: [{ gurmukhi: 'ਸਤਿਗੁਰ', explanation: 'What this line means.' }],
  key_takeaways: ['Takeaway one'],
  daily_routine: ['Routine one'],
};

describe('ShabadExplain', () => {
  it('renders every section of the explanation', () => {
    render(<ShabadExplain explanation={EXPLANATION} />);
    expect(screen.getByText('What this Shabad is about.')).toBeInTheDocument();
    expect(screen.getByText('ਸਤਿਗੁਰ')).toBeInTheDocument();
    expect(screen.getByText('What this line means.')).toBeInTheDocument();
    expect(screen.getByText('Takeaway one')).toBeInTheDocument();
    expect(screen.getByText('Routine one')).toBeInTheDocument();
  });

  it('omits sections the response left empty', () => {
    render(
      <ShabadExplain
        explanation={{ summary: '', verses: [], key_takeaways: [], daily_routine: [] }}
      />,
    );
    expect(screen.queryByText('Summary')).not.toBeInTheDocument();
    expect(screen.queryByText('Verse by verse')).not.toBeInTheDocument();
    expect(screen.queryByText('Key takeaways')).not.toBeInTheDocument();
  });
});
