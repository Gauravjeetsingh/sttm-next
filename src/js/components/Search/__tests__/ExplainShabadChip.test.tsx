import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

let mockPathname = '/shabad';
jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));

const mockExplainShabad = jest.fn();
let mockShabadData: any;
jest.mock('@/hooks', () => ({
  useShabadContext: () => ({ shabadData: mockShabadData, explainShabad: mockExplainShabad }),
}));

let mockIsSmallScreen = false;
jest.mock('@khalisfoundation/sikhi-ui', () => ({
  PrimaryButton: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
  useMediaQuery: () => mockIsSmallScreen,
}));

let mockLayout = 'split';
jest.mock('@/features/store/hooks', () => ({
  useAppSelector: (fn: any) => fn({ search: { khalisAiLayout: mockLayout } }),
}));
jest.mock('@/util/analytics', () => ({ clickEvent: jest.fn(), ACTIONS: {} }));

import { ExplainShabadChip } from '../ExplainShabadChip';

// The merged verse the reading pane produces: ai.ss carries the full translation.
const MERGED_VERSE = {
  verseId: 7,
  verse: { unicode: 'ਸਤਿਗੁਰ' },
  translation: { pu: { ss: { unicode: 'ਅਰਥ' } }, ai: { ss: 'Full English' } },
};

describe('ExplainShabadChip', () => {
  beforeEach(() => {
    mockPathname = '/shabad';
    mockLayout = 'split';
    mockIsSmallScreen = false;
    mockExplainShabad.mockClear();
    mockShabadData = { info: { shabadId: 189 }, gurbani: [MERGED_VERSE] };
  });

  it('offers the command in split view, where the Shabad is open beside the chat', () => {
    render(<ExplainShabadChip />);
    expect(screen.getByText('Explain this Shabad')).toBeInTheDocument();
    expect(screen.queryByText('Beta')).not.toBeInTheDocument();
  });

  it('hides in the full-width chat, where no Shabad is on screen', () => {
    mockLayout = 'full';
    render(<ExplainShabadChip />);
    expect(screen.queryByText('Explain this Shabad')).not.toBeInTheDocument();
  });

  it('shows on mobile whenever a shabad is open, since there is no split layout there', () => {
    mockIsSmallScreen = true;
    mockLayout = 'full';
    render(<ExplainShabadChip />);
    expect(screen.getByText('Explain this Shabad')).toBeInTheDocument();
  });

  it('still hides on mobile when no shabad has loaded', () => {
    mockIsSmallScreen = true;
    mockShabadData = null;
    render(<ExplainShabadChip />);
    expect(screen.queryByText('Explain this Shabad')).not.toBeInTheDocument();
  });

  it('posts the explain turn with the verses already on the page', () => {
    render(<ExplainShabadChip />);
    fireEvent.click(screen.getByText('Explain this Shabad'));
    expect(mockExplainShabad).toHaveBeenCalledWith(189, [
      { gurmukhi: 'ਸਤਿਗੁਰ', puu_ss: 'ਅਰਥ', translation: 'Full English' },
    ]);
  });

  it('hides before the shabad has loaded', () => {
    mockShabadData = null;
    render(<ExplainShabadChip />);
    expect(screen.queryByText('Explain this Shabad')).not.toBeInTheDocument();
  });

  it('hides on Sundar Gutka, where the id is a baniID rather than a shabad', () => {
    mockPathname = '/sundar-gutka/rehras-sahib';
    render(<ExplainShabadChip />);
    expect(screen.queryByText('Explain this Shabad')).not.toBeInTheDocument();
  });

  it('hides when no verse carries a meaning to explain from', () => {
    mockShabadData = {
      info: { shabadId: 189 },
      gurbani: [{ verseId: 7, verse: { unicode: 'ਸਤਿਗੁਰ' }, translation: {} }],
    };
    render(<ExplainShabadChip />);
    expect(screen.queryByText('Explain this Shabad')).not.toBeInTheDocument();
  });
});
