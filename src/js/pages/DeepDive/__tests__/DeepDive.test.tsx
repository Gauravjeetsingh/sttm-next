import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@khalisfoundation/sikhi-ui', () => ({
  UnicodeText: ({ children }: any) => <>{children}</>,
  PrimaryButton: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
}));
jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  pageView: jest.fn(),
  ACTIONS: {
    DEEP_DIVE_BACK_TO_SHABAD_CLICKED: 'deep_dive_back_to_shabad_clicked',
    DEEP_DIVE_RELATED_SHABAD_CLICKED: 'deep_dive_related_shabad_clicked',
  },
}));

const mockFetchDeepDive = jest.fn();
jest.mock('@/util/deep-dive-api', () => ({
  ...jest.requireActual('@/util/deep-dive-api'),
  fetchDeepDive: (...args: unknown[]) => mockFetchDeepDive(...args),
}));
const mockLoadGurmukhi = jest.fn();
jest.mock('@/util/deep-dive-gurmukhi', () => ({
  loadGurmukhi: (...args: unknown[]) => mockLoadGurmukhi(...args),
}));
const mockLoadSelectedLines = jest.fn();
jest.mock('@/util/deep-dive-selection', () => ({
  loadSelectedLines: (...args: unknown[]) => mockLoadSelectedLines(...args),
}));

import { DeepDiveError } from '@/util/deep-dive-api';
import { toDeepDiveURL } from '@/util/deep-dive-handoff';
import DeepDive from '../index';
import { DEEP_DIVE } from '@/util/test-fixtures/deep-dive';

describe('DeepDive page', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    mockPush.mockClear();
    mockFetchDeepDive.mockReset().mockResolvedValue(DEEP_DIVE);
    mockLoadGurmukhi.mockReset().mockResolvedValue(new Map([[16224, 'ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥']]));
    mockLoadSelectedLines
      .mockReset()
      .mockResolvedValue([{ verseId: 16224, text: 'I am a sinner, but still you are the forgiver.' }]);
  });

  it('asks for the selected verses, then the Gurmukhi of every Shabad shown, and titles the page with the first selected line', async () => {
    render(<DeepDive verseIds={[16224]} />);
    expect(screen.getByRole('status')).toHaveTextContent('Reading the line');
    // The graph is up from the start, with the selection in the middle and
    // empty cards around it; a plain label stands in as the title until a
    // line is known — never the id.
    const selected = screen.getByRole('article', { name: 'Selected lines' });
    expect(selected).not.toHaveTextContent('16224');
    expect(selected.querySelector('.deep-dive-graph__skeleton')).not.toBeNull();
    expect(document.querySelectorAll('.deep-dive-graph__card--placeholder').length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Selected line');
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveTextContent('16224');
    expect(document.title).toBe('Explore Gurbani - SikhiToTheMax');
    expect(mockLoadSelectedLines).toHaveBeenCalledWith([16224], expect.anything());
    const title = await screen.findByRole('heading', { level: 1, name: 'ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥' });
    expect(title).toHaveAttribute('lang', 'pa');
    expect(document.title).toBe('Explore Gurbani: ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥ - SikhiToTheMax');
    expect(mockFetchDeepDive).toHaveBeenCalledWith([16224], expect.anything());
    // The selected Shabad and each related one.
    expect(mockLoadGurmukhi).toHaveBeenCalledWith([1393, 2872, 4305], expect.anything());
    expect(screen.getByText(/what this line teaches, based on Prof\. Sahib Singh/)).toBeInTheDocument();
    expect(screen.queryByText(/16224/)).not.toBeInTheDocument();
    expect(document.querySelectorAll('.deep-dive-graph__card--placeholder')).toHaveLength(0);
    expect(screen.getAllByRole('button', { name: 'Read full Shabad' })).toHaveLength(2);
  });

  it('shows the selected line, then its Gurmukhi from the hinted Shabad, before the dive answers', async () => {
    // A dive that never answers within the test.
    mockFetchDeepDive.mockReturnValue(new Promise(() => {}));
    mockLoadGurmukhi.mockResolvedValue(new Map([[16224, 'ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥']]));
    render(<DeepDive verseIds={[16224]} shabadHint={1393} />);
    const selected = screen.getByRole('article', { name: 'Selected lines' });
    expect(await within(selected).findByText('I am a sinner, but still you are the forgiver.')).toBeInTheDocument();
    expect(await within(selected).findByText('ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥')).toBeInTheDocument();
    expect(mockLoadGurmukhi).toHaveBeenCalledWith([1393], expect.anything());
    expect(await screen.findByRole('heading', { level: 1, name: 'ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥' })).toBeInTheDocument();
    // Still generating: empty cards, no links yet.
    expect(document.querySelectorAll('.deep-dive-graph__card--placeholder').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: 'Read full Shabad' })).not.toBeInTheDocument();
  });

  it('shows the handed-over lines — Gurmukhi and translation — on first render, fetching nothing for them', () => {
    mockFetchDeepDive.mockReturnValue(new Promise(() => {}));
    toDeepDiveURL([
      {
        verseId: 16224,
        shabadId: 1393,
        verse: { unicode: 'ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥' },
        translation: { ai: { ss: 'I am a sinner, but still you are the forgiver.' } },
      },
    ]);
    render(<DeepDive verseIds={[16224]} shabadHint={1393} />);
    const selected = screen.getByRole('article', { name: 'Selected lines' });
    expect(within(selected).getByText('ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥')).toBeInTheDocument();
    expect(within(selected).getByText('I am a sinner, but still you are the forgiver.')).toBeInTheDocument();
    expect(selected).toHaveTextContent('Selected');
    expect(selected).not.toHaveTextContent('1393');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥');
    // Already in hand, so the page can also go back before the dive answers.
    expect(screen.getAllByRole('button', { name: 'Back to Shabad' }).length).toBeGreaterThan(0);
    expect(mockLoadSelectedLines).not.toHaveBeenCalled();
    expect(mockLoadGurmukhi).not.toHaveBeenCalled();
  });

  it('ignores a stash for other verses and fetches as usual', async () => {
    toDeepDiveURL([{ verseId: 999, shabadId: 5, verse: { unicode: 'ਹੋਰ' }, translation: { ai: { ss: 'Other' } } }]);
    render(<DeepDive verseIds={[16224]} />);
    expect(screen.queryByText('ਹੋਰ')).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { level: 1, name: 'ਹਉ ਪਾਪੀ ਤੂੰ ਬਖਸਣਹਾਰੁ ॥' })).toBeInTheDocument();
    expect(mockLoadSelectedLines).toHaveBeenCalledWith([16224], expect.anything());
  });

  it('does not fetch Gurmukhi ahead of the dive without a Shabad hint', async () => {
    mockFetchDeepDive.mockReturnValue(new Promise(() => {}));
    render(<DeepDive verseIds={[16224]} />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'I am a sinner, but still you are the forgiver.' }),
    ).toBeInTheDocument();
    expect(mockLoadGurmukhi).not.toHaveBeenCalled();
  });

  it('titles the page with the translation when banidb had no Gurmukhi', async () => {
    mockLoadGurmukhi.mockResolvedValue(new Map());
    render(<DeepDive verseIds={[16224]} />);
    const title = await screen.findByRole('heading', { level: 1, name: 'I am a sinner, but still you are the forgiver.' });
    expect(title).not.toHaveAttribute('lang');
  });

  it('sends every selected verse and words the page for several', async () => {
    mockFetchDeepDive.mockResolvedValue({
      ...DEEP_DIVE,
      selectedVerses: [
        { ...DEEP_DIVE.selectedVerses[0], verseId: 16223, ordinal: 2, text: 'The central line of the Shabad.' },
        DEEP_DIVE.selectedVerses[0],
      ],
    });
    render(<DeepDive verseIds={[16223, 16224]} />);
    expect(screen.getByRole('status')).toHaveTextContent('Reading the lines');
    expect(await screen.findByRole('heading', { level: 1, name: 'The central line of the Shabad.' })).toBeInTheDocument();
    expect(mockLoadGurmukhi).toHaveBeenCalled();
    expect(mockFetchDeepDive).toHaveBeenCalledWith([16223, 16224], expect.anything());
    expect(screen.getByText(/what these lines teach, based on/)).toBeInTheDocument();
  });

  it('goes back to the Shabad with the first selected verse highlighted', async () => {
    render(<DeepDive verseIds={[16224]} />);
    const [back] = await screen.findAllByRole('button', { name: 'Back to Shabad' });
    fireEvent.click(back);
    expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('id=1393'));
    expect(mockPush).toHaveBeenCalledWith(expect.stringContaining('highlight=16224'));
  });

  it('says so when the corpus has no such verse', async () => {
    mockFetchDeepDive.mockRejectedValue(
      new DeepDiveError('A requested verse is not in the Corpus (404)', 404, 'VERSE_NOT_FOUND'),
    );
    render(<DeepDive verseIds={[999]} />);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('This line was not found');
    expect(alert).not.toHaveTextContent('999');
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it('offers a retry when the provider is unavailable', async () => {
    mockFetchDeepDive.mockRejectedValueOnce(
      new DeepDiveError('The deep dive service is unavailable (503)', 503, 'PROVIDER_UNAVAILABLE', true),
    );
    render(<DeepDive verseIds={[16224]} />);
    expect(await screen.findByRole('alert')).toHaveTextContent("couldn't be prepared");
    expect(screen.getByRole('alert')).toHaveTextContent('The deep dive service is unavailable (503)');
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { level: 1, name: /ਹਉ ਪਾਪੀ/ })).toBeInTheDocument();
    await waitFor(() => expect(mockFetchDeepDive).toHaveBeenCalledTimes(2));
  });

  it('does not offer a retry for a rejected request, such as verses from two Shabads', async () => {
    mockFetchDeepDive.mockRejectedValue(
      new DeepDiveError('The selected verses are not all from one Shabad (400)', 400, 'INVALID_REQUEST'),
    );
    render(<DeepDive verseIds={[16224, 100]} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('not all from one Shabad');
    expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
  });

  it('offers a retry when the proxy or network fails', async () => {
    mockFetchDeepDive.mockRejectedValueOnce(new Error('Failed to fetch'));
    render(<DeepDive verseIds={[16224]} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
