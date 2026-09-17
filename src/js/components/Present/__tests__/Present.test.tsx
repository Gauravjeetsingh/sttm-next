import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

let mockVersesPerPage = 0;
jest.mock('@/features/store/hooks', () => ({
  useAppSelector: (selector: (state: Record<string, unknown>) => unknown) =>
    selector({
      presentVersesPerPage: mockVersesPerPage,
      centerAlignGurbani: false,
      translationLanguages: [],
      transliterationLanguages: [],
      steekLanguages: [],
      englishTranslationLanguages: [],
      hindiTranslationLanguages: [],
      sgBaaniLength: null,
    }),
}));

const mockDispatch = jest.fn();
jest.mock('react-redux', () => ({ useDispatch: () => mockDispatch }));

jest.mock('next/navigation', () => ({
  usePathname: () => '/shabad',
  useSearchParams: () => new URLSearchParams('id=123'),
}));

jest.mock('@khalisfoundation/sikhi-ui', () => ({
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
  PrimaryButton: ({ children, className, onClick, disabled, 'aria-label': ariaLabel }: any) => (
    <button type="button" className={className} onClick={onClick} disabled={disabled} aria-label={ariaLabel}>
      {children}
    </button>
  ),
  // Renders the popup content inline so the panels it holds are assertable.
  Tooltip: ({ children, content }: any) => <>{children}{content}</>,
  cn: (...args: unknown[]) => args.filter(Boolean).join(' '),
}));

// Baani reports back exactly which verses the stage was handed.
jest.mock('@/components/Baani', () => {
  const Baani = ({ gurbani, centerAlignGurbani }: any) => (
    <div data-testid="baani" data-center-align={String(centerAlignGurbani)}>
      {gurbani.map((v: any) => v.verseId).join(',')}
    </div>
  );
  return Baani;
});
jest.mock('@/components/ShabadSettings', () => ({
  Meanings: () => <div />,
  Display: () => <div data-testid="display" />,
  PresenterView: () => <div data-testid="presenter-view" />,
}));

// Length of the shabad under test — most cases want the default 5 verses, but
// proving the page-size cap needs a shabad longer than the cap itself.
let mockVerseCount = 5;
const mockGoToPrevious = jest.fn();
const mockGoToNext = jest.fn();
jest.mock('@/hooks', () => ({
  useShabadContext: () => ({
    shabadData: {
      type: 1,
      gurbani: Array.from({ length: mockVerseCount }, (_, i) => ({ verseId: i + 1 })),
    },
  }),
  useShabadNavigation: () => ({
    hasPrevious: true,
    hasNext: true,
    goToPrevious: mockGoToPrevious,
    goToNext: mockGoToNext,
  }),
}));

jest.mock('@/features/actions', () => ({
  toggleSettingsPanel: jest.fn(() => ({ type: 'TOGGLE_SETTINGS_PANEL' })),
  setFullScreenMode: jest.fn(() => ({ type: 'SET_FULLSCREEN_MODE' })),
  setPresentVersesPerPage: jest.fn((n: number) => ({ type: 'SET_PRESENT_VERSES_PER_PAGE', payload: n })),
}));
jest.mock('@/util', () => ({ toggleFullScreenMode: jest.fn() }));

import { Present } from '../Present';

const shownVerses = () => screen.getByTestId('baani').textContent;
const prev = () => screen.getByLabelText('Previous verses');
const next = () => screen.getByLabelText('Next verses');

describe('Present — verses on screen', () => {
  beforeEach(() => {
    mockVersesPerPage = 0;
    mockVerseCount = 5;
    mockDispatch.mockClear();
    mockGoToPrevious.mockClear();
    mockGoToNext.mockClear();
  });

  it('shows the whole shabad by default, with no paging arrows', () => {
    render(<Present />);
    expect(shownVerses()).toBe('1,2,3,4,5');
    expect(screen.queryByLabelText('Next verses')).not.toBeInTheDocument();
    // The whole shabad is on screen, so its end is the end of the reading.
    expect(screen.getByLabelText('Next Shabad')).toBeInTheDocument();
  });

  it('drops the next/previous Shabad links while the shabad is paged', () => {
    mockVersesPerPage = 2;
    render(<Present />);
    expect(screen.queryByLabelText('Next Shabad')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Previous Shabad')).not.toBeInTheDocument();
  });

  it('shows only the chosen number of verses, with arrows to read on', () => {
    mockVersesPerPage = 2;
    render(<Present />);
    expect(shownVerses()).toBe('1,2');
    expect(next()).toBeEnabled();
  });

  it('pages forward and back through the whole shabad', () => {
    mockVersesPerPage = 2;
    render(<Present />);
    fireEvent.click(next());
    expect(shownVerses()).toBe('3,4');
    fireEvent.click(next());
    expect(shownVerses()).toBe('5'); // last page is short — 5 verses, 2 at a time
    fireEvent.click(prev());
    expect(shownVerses()).toBe('3,4');
  });

  it('has no page to go back to on the first page, none forward on the last', () => {
    mockVersesPerPage = 2;
    render(<Present />);
    expect(prev()).toBeDisabled();
    fireEvent.click(next());
    fireEvent.click(next());
    expect(next()).toBeDisabled();
  });

  it('centres a page of verses on the screen, centring the text with it', () => {
    mockVersesPerPage = 1;
    const { container } = render(<Present />);
    expect(shownVerses()).toBe('1');
    expect(container.querySelector('.present-overlay__stage--paged')).toBeInTheDocument();
    expect(screen.getByTestId('baani')).toHaveAttribute('data-center-align', 'true');
  });

  it('leaves the reading-view alignment alone when the whole shabad is shown', () => {
    render(<Present />);
    expect(screen.getByTestId('baani')).toHaveAttribute('data-center-align', 'false');
  });

  it('keeps the whole shabad on screen when the setting exceeds its length', () => {
    mockVersesPerPage = 8; // longer than this 5-verse shabad
    render(<Present />);
    expect(shownVerses()).toBe('1,2,3,4,5');
    expect(screen.queryByLabelText('Next verses')).not.toBeInTheDocument();
  });

  // A value stored before the ceiling came down (the panel used to allow 50)
  // must not out-page what the panel would let you ask for now.
  it('caps a stored count above the ceiling at five verses a page', () => {
    mockVersesPerPage = 20;
    mockVerseCount = 12;
    render(<Present />);
    expect(shownVerses()).toBe('1,2,3,4,5');
    expect(next()).toBeEnabled();
  });

  it('arrow keys step through the pages of a paged shabad', () => {
    mockVersesPerPage = 2;
    render(<Present />);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(shownVerses()).toBe('3,4');
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(shownVerses()).toBe('1,2');
  });

  it('arrow keys stop at either end of a paged shabad', () => {
    mockVersesPerPage = 2;
    render(<Present />);
    fireEvent.keyDown(window, { key: 'ArrowLeft' }); // already on the first page
    expect(mockGoToPrevious).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    fireEvent.keyDown(window, { key: 'ArrowRight' }); // now on the last page
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(mockGoToNext).not.toHaveBeenCalled();
    expect(shownVerses()).toBe('5');
  });

  it('arrow keys move between shabads when the whole shabad is on screen', () => {
    render(<Present />);
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(mockGoToNext).toHaveBeenCalled();
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    expect(mockGoToPrevious).toHaveBeenCalled();
  });

  it('spreads a single verse down the full height of the stage', () => {
    mockVersesPerPage = 1;
    const { container } = render(<Present />);
    expect(container.querySelector('.present-overlay__stage--spread')).toBeInTheDocument();
  });

  it('spreads a pair of verses apart', () => {
    mockVersesPerPage = 2;
    const { container } = render(<Present />);
    expect(container.querySelector('.present-overlay__stage--spread')).toBeInTheDocument();
  });

  it('leaves three or more verses as a centred stack', () => {
    mockVersesPerPage = 3;
    const { container } = render(<Present />);
    expect(container.querySelector('.present-overlay__stage--paged')).toBeInTheDocument();
    expect(container.querySelector('.present-overlay__stage--spread')).not.toBeInTheDocument();
  });

  // The last page of a shabad is often shorter than the page size — 5 verses
  // 3 at a time leaves 2 — so the spread follows what is actually on screen.
  it('spreads a short last page even when the page size is larger', () => {
    mockVersesPerPage = 3;
    const { container } = render(<Present />);
    expect(container.querySelector('.present-overlay__stage--spread')).not.toBeInTheDocument();
    fireEvent.click(next());
    expect(shownVerses()).toBe('4,5');
    expect(container.querySelector('.present-overlay__stage--spread')).toBeInTheDocument();
  });

  it('never spreads the whole shabad, which scrolls instead', () => {
    const { container } = render(<Present />);
    expect(container.querySelector('.present-overlay__stage--spread')).not.toBeInTheDocument();
  });

  it('offers the verses-on-screen controls through their own Presenter View panel', () => {
    render(<Present />);
    expect(screen.getByRole('button', { name: /Presenter View/ })).toBeInTheDocument();
    expect(screen.getByTestId('presenter-view')).toBeInTheDocument();
  });

  it('keeps the presenter controls out of the Display panel', () => {
    render(<Present />);
    expect(screen.getByTestId('display')).toBeEmptyDOMElement();
  });

  // The overlay sits over the page, so the page's own scrollbar has to go
  // while it's up — otherwise two show side by side, one scrolling nothing.
  it('locks the page behind it against scrolling for as long as it is open', () => {
    const { unmount } = render(<Present />);
    expect(document.body).toHaveClass('present-open');
    unmount();
    expect(document.body).not.toHaveClass('present-open');
  });

  it('leaves the page alone when there is nothing to present', () => {
    mockVerseCount = 0;
    const { container } = render(<Present />);
    expect(container).toBeEmptyDOMElement();
    expect(document.body).not.toHaveClass('present-open');
  });
});
