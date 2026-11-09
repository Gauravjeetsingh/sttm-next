import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@khalisfoundation/sikhi-ui', () => ({
  UnicodeText: ({ children }: any) => <>{children}</>,
  PrimaryButton: ({ children, onClick, type, disabled }: any) => (
    <button type={type} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
  Skeleton: () => <div data-testid="skeleton" />,
  cn: (...classes: unknown[]) => classes.filter(Boolean).join(' '),
}));
jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  pageView: jest.fn(),
  ACTIONS: {
    EXPLAIN_BACK_TO_SHABAD_CLICKED: 'explain_back_to_shabad_clicked',
    EXPLAIN_SUGGEST_CLICKED: 'explain_suggest_clicked',
    EXPLAIN_SUGGESTION_SUBMITTED: 'explain_suggestion_submitted',
  },
}));

const mockFetchExplanation = jest.fn();
const mockLoadExplainVerses = jest.fn();
const mockSubmitSuggestion = jest.fn();
const mockFetchSuggestion = jest.fn();
jest.mock('@/util/explain-api', () => ({
  // The cache normalises through the real shaper; only the requests are mocked.
  toShabadExplanation: jest.requireActual('@/util/explain-api').toShabadExplanation,
  fetchShabadExplanation: (...args: unknown[]) => mockFetchExplanation(...args),
  loadExplainVerses: (...args: unknown[]) => mockLoadExplainVerses(...args),
  submitExplainSuggestion: (...args: unknown[]) => mockSubmitSuggestion(...args),
  fetchExplainSuggestion: (...args: unknown[]) => mockFetchSuggestion(...args),
  ShabadNotFoundError: class ShabadNotFoundError extends Error {},
}));

import { ShabadNotFoundError } from '@/util/explain-api';
import { cacheExplanation, readCachedExplanation } from '@/util/explain-cache';
import Explain from '../index';
import { EXPLANATION } from '@/util/test-fixtures/explain';

const VERSES = [{ gurmukhi: 'ਸਤਿਗੁਰ', puu_ss: 'ਅਰਥ', translation: 'English' }];
const TOKEN_KEY = '__khalis_auth_token__';
const NOTE = 'What did this explanation miss, or get wrong?';

describe('Explain page', () => {
  beforeEach(() => {
    window.localStorage.clear();
    // Explaining is for signed-in users; the signed-out case clears this.
    window.localStorage.setItem(TOKEN_KEY, 'test-token');
    mockPush.mockClear();
    mockFetchExplanation.mockReset().mockResolvedValue(EXPLANATION);
    mockLoadExplainVerses.mockReset().mockResolvedValue(VERSES);
    mockSubmitSuggestion.mockReset().mockResolvedValue(undefined);
    mockFetchSuggestion.mockReset().mockResolvedValue(null);
  });

  it('asks a signed-out reader to sign in, even with a cached explanation', async () => {
    window.localStorage.removeItem(TOKEN_KEY);
    cacheExplanation(189, EXPLANATION);
    render(<Explain shabadId={189} />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/sign in/iu);
    expect(screen.getByRole('button', { name: 'Sign in to continue' })).toBeInTheDocument();
    expect(screen.queryByText('What this line means.')).not.toBeInTheDocument();
    expect(mockLoadExplainVerses).not.toHaveBeenCalled();
    expect(mockFetchExplanation).not.toHaveBeenCalled();
  });

  it('renders the cached explanation without refetching', async () => {
    cacheExplanation(189, EXPLANATION);
    render(<Explain shabadId={189} />);
    expect(await screen.findByText('What this line means.')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Contents' })).toBeInTheDocument();
    expect(mockLoadExplainVerses).not.toHaveBeenCalled();
    expect(mockFetchExplanation).not.toHaveBeenCalled();
  });

  it('titles the article with the first Gurmukhi line', async () => {
    cacheExplanation(189, EXPLANATION);
    render(<Explain shabadId={189} />);
    const title = await screen.findByRole('heading', { level: 1 });
    expect(title).toHaveTextContent('ਸਤਿਗੁਰ');
    expect(document.title).toBe(`${title.textContent} explained - SikhiToTheMax`);
    // Neither the id nor a claim about how the article was written.
    expect(document.body).not.toHaveTextContent('189');
    expect(document.body).not.toHaveTextContent(/AI-written|AI-generated/);
  });

  it('fetches, shows and caches the explanation when nothing is cached', async () => {
    render(<Explain shabadId={189} />);
    expect(screen.getByRole('status')).toHaveTextContent('Reading the Shabad alongside the teeka…');
    expect(await screen.findByText('What this line means.')).toBeInTheDocument();
    expect(mockLoadExplainVerses).toHaveBeenCalledWith(189, expect.anything());
    expect(mockFetchExplanation).toHaveBeenCalledWith(189, VERSES, expect.anything());
    expect(readCachedExplanation(189)).toEqual(EXPLANATION);
  });

  it('says so when the shabad does not exist', async () => {
    mockLoadExplainVerses.mockRejectedValue(new ShabadNotFoundError(999));
    render(<Explain shabadId={999} />);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('This Shabad was not found');
    expect(alert).not.toHaveTextContent('999');
    expect(mockFetchExplanation).not.toHaveBeenCalled();
  });

  it('offers a retry when the explanation fails', async () => {
    mockFetchExplanation.mockRejectedValueOnce(new Error('boom'));
    render(<Explain shabadId={189} />);
    expect(await screen.findByRole('alert')).toHaveTextContent("couldn't be prepared");
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('What this line means.')).toBeInTheDocument();
    await waitFor(() => expect(mockFetchExplanation).toHaveBeenCalledTimes(2));
  });

  it('"Back to Shabad" returns to the shabad page', async () => {
    cacheExplanation(189, EXPLANATION);
    render(<Explain shabadId={189} />);
    await screen.findByText('What this line means.');
    fireEvent.click(screen.getAllByRole('button', { name: 'Back to Shabad' })[0]);
    expect(mockPush).toHaveBeenCalledWith(expect.stringMatching(/^\/shabad\?id=189(&|$)/));
  });

  describe('Suggest improvements', () => {
    const open = async () => {
      cacheExplanation(189, EXPLANATION);
      render(<Explain shabadId={189} />);
      await screen.findByText('What this line means.');
      fireEvent.click(screen.getByRole('button', { name: 'Suggest improvements' }));
      // Once it has looked for an earlier suggestion.
      await screen.findByRole('button', { name: 'Submit' });
    };

    it('turns the article into editable fields beside the suggestion form', async () => {
      await open();
      expect(screen.getByRole('textbox', { name: 'Passage 1 explanation' })).toHaveValue(
        'What this line means.',
      );
      // Gurbani is shown but not editable.
      expect(screen.getByText('ਸਤਿਗੁਰ ਦੂਜੀ').tagName).toBe('P');
      expect(screen.getByRole('textbox', { name: 'What did this explanation miss, or get wrong?' })).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: /Reference source/u })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Suggest improvements' })).not.toBeInTheDocument();
    });

    it('keeps a field on screen after it is cleared', async () => {
      await open();
      const field = screen.getByRole('textbox', { name: 'One thought to carry' });
      fireEvent.focus(field);
      fireEvent.change(field, { target: { value: '' } });
      expect(screen.getByRole('textbox', { name: 'One thought to carry' })).toHaveValue('');
    });

    it('shows what changed once an edited field loses focus, and edits again on focus', async () => {
      await open();
      const field = screen.getByRole('textbox', { name: 'Passage 1 explanation' });
      fireEvent.focus(field);
      fireEvent.change(field, { target: { value: 'What this verse <b>truly</b> means.' } });
      // Still editing: no diff yet.
      expect(screen.getByRole('textbox', { name: 'Passage 1 explanation' })).toBeInTheDocument();

      fireEvent.blur(field);
      const diff = screen.getByRole('button', { name: 'Edit Passage 1 explanation' });
      expect(screen.queryByRole('textbox', { name: 'Passage 1 explanation' })).not.toBeInTheDocument();
      const removed = Array.from(diff.querySelectorAll('.deleted-word')).map((el) => el.textContent);
      const added = Array.from(diff.querySelectorAll('.new-word')).map((el) => el.textContent);
      expect(removed).toEqual(['line']);
      expect(added).toEqual(['verse', '<b>truly</b>']);
      // Shown as text, never parsed as markup.
      expect(diff.querySelector('b')).toBeNull();

      fireEvent.focus(diff);
      expect(screen.getByRole('textbox', { name: 'Passage 1 explanation' })).toHaveValue(
        'What this verse <b>truly</b> means.',
      );
    });

    it('shows no diff for a field changed back to what it was', async () => {
      await open();
      const field = screen.getByRole('textbox', { name: 'One thought to carry' });
      fireEvent.focus(field);
      fireEvent.change(field, { target: { value: 'Something else.' } });
      fireEvent.change(field, { target: { value: EXPLANATION.one_thought } });
      fireEvent.blur(field);
      expect(screen.getByRole('textbox', { name: 'One thought to carry' })).toBeInTheDocument();
    });

    it('marks every word struck through when a field is cleared', async () => {
      await open();
      const field = screen.getByRole('textbox', { name: 'One thought to carry' });
      fireEvent.focus(field);
      fireEvent.change(field, { target: { value: '' } });
      fireEvent.blur(field);
      const diff = screen.getByRole('button', { name: 'Edit One thought to carry' });
      expect(diff.querySelectorAll('.new-word')).toHaveLength(0);
      expect(diff.querySelectorAll('.deleted-word')).toHaveLength(6);
    });

    it('needs a note before it can be submitted', async () => {
      await open();
      expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
      fireEvent.change(screen.getByRole('textbox', { name: 'What did this explanation miss, or get wrong?' }), {
        target: { value: '   ' },
      });
      expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
    });

    it('sends the edited and original explanation with the note and source', async () => {
      await open();
      fireEvent.change(screen.getByRole('textbox', { name: 'Passage 1 explanation' }), {
        target: { value: 'A truer reading.' },
      });
      fireEvent.change(screen.getByRole('textbox', { name: 'What did this explanation miss, or get wrong?' }), {
        target: { value: 'The teeka reads it otherwise.' },
      });
      fireEvent.change(screen.getByRole('textbox', { name: /Reference source/u }), {
        target: { value: 'Faridkot Teeka' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

      expect(await screen.findByRole('status')).toHaveTextContent('sent for review');
      expect(mockSubmitSuggestion).toHaveBeenCalledWith(189, {
        original: EXPLANATION,
        suggested: {
          ...EXPLANATION,
          passages: [
            { ...EXPLANATION.passages[0], explanation: 'A truer reading.' },
            EXPLANATION.passages[1],
          ],
        },
        note: 'The teeka reads it otherwise.',
        source: 'Faridkot Teeka',
      });
      // Back to the article as served.
      expect(screen.getByText('What this line means.')).toBeInTheDocument();
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('keeps the draft and says so when sending fails', async () => {
      mockSubmitSuggestion.mockRejectedValueOnce(new Error('boom'));
      await open();
      fireEvent.change(screen.getByRole('textbox', { name: 'What did this explanation miss, or get wrong?' }), {
        target: { value: 'A note.' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Submit' }));
      expect(await screen.findByRole('alert')).toHaveTextContent("couldn't be sent");
      expect(screen.getByRole('textbox', { name: 'What did this explanation miss, or get wrong?' })).toHaveValue(
        'A note.',
      );
    });

    it('cancels straight away when nothing was changed, and asks first when it was', async () => {
      const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
      await open();
      fireEvent.change(screen.getByRole('textbox', { name: 'What did this explanation miss, or get wrong?' }), {
        target: { value: 'A note.' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(confirm).toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();

      fireEvent.change(screen.getByRole('textbox', { name: 'What did this explanation miss, or get wrong?' }), {
        target: { value: '' },
      });
      confirm.mockClear();
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(confirm).not.toHaveBeenCalled();
      expect(screen.getByRole('button', { name: 'Suggest improvements' })).toBeInTheDocument();
      confirm.mockRestore();
    });

    describe('with a suggestion sent earlier', () => {
      const suggested = {
        ...EXPLANATION,
        passages: [
          { ...EXPLANATION.passages[0], explanation: 'A truer reading.' },
          EXPLANATION.passages[1],
        ],
      };

      it('opens with it as it was left', async () => {
        mockFetchSuggestion.mockResolvedValue({
          original: EXPLANATION,
          suggested,
          note: 'The teeka reads it otherwise.',
          source: 'Faridkot Teeka',
        });
        await open();
        expect(mockFetchSuggestion).toHaveBeenCalledWith(189, expect.anything());
        // The edit shows as a diff against the served text.
        const diff = screen.getByRole('button', { name: 'Edit Passage 1 explanation' });
        expect(diff.querySelectorAll('.new-word').length).toBeGreaterThan(0);
        expect(screen.getByRole('textbox', { name: NOTE })).toHaveValue(
          'The teeka reads it otherwise.',
        );
        expect(screen.getByRole('textbox', { name: /Reference source/u })).toHaveValue(
          'Faridkot Teeka',
        );
        expect(screen.getByText(/the suggestion you sent earlier/u)).toBeInTheDocument();
      });

      it('keeps only the note and source when the explanation has changed since', async () => {
        mockFetchSuggestion.mockResolvedValue({
          original: { ...EXPLANATION, one_thought: 'An older thought.' },
          suggested,
          note: 'The teeka reads it otherwise.',
          source: '',
        });
        await open();
        expect(screen.getByRole('textbox', { name: 'Passage 1 explanation' })).toHaveValue(
          'What this line means.',
        );
        expect(screen.getByRole('textbox', { name: NOTE })).toHaveValue(
          'The teeka reads it otherwise.',
        );
        expect(screen.getByText(/the explanation has changed since/u)).toBeInTheDocument();
      });

      it('cancels without asking when it was left untouched', async () => {
        const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);
        mockFetchSuggestion.mockResolvedValue({
          original: EXPLANATION,
          suggested,
          note: 'A note.',
          source: '',
        });
        await open();
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
        expect(confirm).not.toHaveBeenCalled();
        expect(screen.getByRole('button', { name: 'Suggest improvements' })).toBeInTheDocument();
        confirm.mockRestore();
      });
    });

    it('opens a blank form when the earlier suggestion cannot be loaded', async () => {
      mockFetchSuggestion.mockRejectedValue(new Error('down'));
      await open();
      expect(screen.getByRole('textbox', { name: NOTE })).toHaveValue('');
      expect(screen.getByRole('textbox', { name: 'Passage 1 explanation' })).toHaveValue(
        'What this line means.',
      );
    });
  });
});
