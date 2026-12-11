import React from 'react';
import { createStore } from 'redux';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from 'react-query';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
// The real list, so notes are checked where the app really puts them: in the
// verse's own block, after its translation.
import { GurbaniVerseList, type GurbaniVerse } from '@khalisfoundation/sikhi-ui';

import reducer from '@/features/reducers';
import { toggleNoteSharer, toggleOwnNotes } from '@/features/actions';
import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';
import { MOCK_STORAGE_KEY } from '@/util/verse-notes-api/mock';
import { useVerseNotesFooter } from '../use-verse-notes-footer';

jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  ACTIONS: new Proxy({}, { get: (_, key) => String(key) }),
}));

// Verse 10 is one the mock's made-up readers have a note on (every fifth
// verse id); verse 11 isn't.
const verses = [
  {
    verseId: 10,
    shabadId: 1,
    verse: { gurmukhi: 'siq nwmu', unicode: 'ਸਤਿ ਨਾਮੁ' },
    larivaar: { gurmukhi: 'siqnwmu', unicode: 'ਸਤਿਨਾਮੁ' },
    translation: { en: { bdb: 'True is the Name.' } },
    transliteration: { english: 'sat naam' },
  },
  {
    verseId: 11,
    shabadId: 1,
    verse: { gurmukhi: 'krqw purKu', unicode: 'ਕਰਤਾ ਪੁਰਖੁ' },
    larivaar: { gurmukhi: 'krqwpurKu', unicode: 'ਕਰਤਾਪੁਰਖੁ' },
    translation: { en: { bdb: 'The Creator, all-pervading.' } },
    transliteration: { english: 'karataa purakh' },
  },
] as unknown as GurbaniVerse[];

const Harness: React.FC<{ enabled?: boolean; allowAdd?: boolean }> = ({
  enabled = true,
  allowAdd = true,
}) => {
  const { renderVerseFooter } = useVerseNotesFooter({
    verses: verses as { verseId: number; shabadId: number }[],
    enabled,
    allowAdd,
  });
  return (
    <div className="verse-notes-enabled">
      <GurbaniVerseList
        verses={verses}
        unicode
        englishTranslationSources={['BaniDB']}
        renderVerseFooter={renderVerseFooter}
      />
    </div>
  );
};

const setup = (props: { enabled?: boolean; allowAdd?: boolean } = {}) => {
  const store = createStore(reducer, { showOwnNotes: true, hiddenNoteSharers: [] });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const utils = render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <Harness {...props} />
      </QueryClientProvider>
    </Provider>,
  );
  return { ...utils, store };
};

// The block the list renders for one verse, found from its translation.
const verseBlock = (translation: string) =>
  screen.getByText(translation).closest('.sui-mixed-view-baani-wrapper') as HTMLElement;

describe('verse notes under the verses', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN, 'test-token');
  });

  it('adds a note under the verse it was written on', async () => {
    const user = userEvent.setup();
    setup();

    const second = verseBlock('The Creator, all-pervading.');
    await user.click(within(second).getByRole('button', { name: 'Add a note on this verse' }));
    await user.type(within(second).getByRole('textbox'), 'Waheguru is the doer of all.');
    await user.click(within(second).getByRole('button', { name: 'Save' }));

    const note = await within(second).findByRole('article', { name: 'Your note' });
    expect(note).toHaveTextContent('Waheguru is the doer of all.');
    // Not on the other verse, and below this verse's translation.
    expect(
      within(verseBlock('True is the Name.')).queryByText('Waheguru is the doer of all.'),
    ).not.toBeInTheDocument();
    const translation = within(second).getByText('The Creator, all-pervading.');
    expect(
      translation.compareDocumentPosition(note) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    // The add button goes once the verse has the reader's note.
    expect(
      within(second).queryByRole('button', { name: 'Add a note on this verse' }),
    ).not.toBeInTheDocument();
  });

  it('keeps the note after a reload', async () => {
    const user = userEvent.setup();
    const first = setup();
    const block = verseBlock('True is the Name.');
    await user.click(within(block).getByRole('button', { name: 'Add a note on this verse' }));
    await user.type(within(block).getByRole('textbox'), 'Remember this.');
    await user.click(within(block).getByRole('button', { name: 'Save' }));
    await within(block).findByText('Remember this.');
    // Saved against its shabad, which is what sharing goes by.
    expect(JSON.parse(window.localStorage.getItem(MOCK_STORAGE_KEY) ?? '{}').notes).toEqual([
      expect.objectContaining({ verseId: 10, shabadId: 1, text: 'Remember this.' }),
    ]);
    first.unmount();

    setup();
    expect(await within(verseBlock('True is the Name.')).findByText('Remember this.')).toBeInTheDocument();
  });

  it('edits and deletes the reader’s note', async () => {
    window.localStorage.setItem(
      MOCK_STORAGE_KEY,
      JSON.stringify({
        notes: [
          {
            id: 'n1',
            verseId: 11,
            shabadId: 1,
            text: 'First thought.',
            author: { email: 'me@example.com', name: 'You' },
            createdAt: '2026-12-01T00:00:00.000Z',
            updatedAt: '2026-12-01T00:00:00.000Z',
          },
        ],
        shares: [],
      }),
    );
    const user = userEvent.setup();
    setup();
    const block = verseBlock('The Creator, all-pervading.');
    await within(block).findByText('First thought.');

    await user.click(within(block).getByRole('button', { name: 'Edit note' }));
    const field = within(block).getByRole('textbox');
    expect(field).toHaveValue('First thought.');
    await user.clear(field);
    await user.type(field, 'Second thought.');
    await user.click(within(block).getByRole('button', { name: 'Save' }));
    expect(await within(block).findByText('Second thought.')).toBeInTheDocument();
    expect(within(block).queryByText('First thought.')).not.toBeInTheDocument();

    await user.click(within(block).getByRole('button', { name: 'Delete note' }));
    await user.click(within(block).getByRole('button', { name: 'Delete' }));
    await waitFor(() =>
      expect(within(block).queryByText('Second thought.')).not.toBeInTheDocument(),
    );
    expect(
      within(block).getByRole('button', { name: 'Add a note on this verse' }),
    ).toBeInTheDocument();
  });

  it('cancels an edit with Escape, leaving nothing saved', async () => {
    const user = userEvent.setup();
    setup();
    const block = verseBlock('True is the Name.');
    await user.click(within(block).getByRole('button', { name: 'Add a note on this verse' }));
    await user.type(within(block).getByRole('textbox'), 'Not this.{Escape}');
    expect(within(block).queryByRole('textbox')).not.toBeInTheDocument();
    expect(within(block).queryByText('Not this.')).not.toBeInTheDocument();
  });

  it('shows notes shared with the reader, labelled with who wrote them, until that person is unticked', async () => {
    const { store } = setup();
    const block = verseBlock('True is the Name.');
    const shared = await within(block).findByRole('article', {
      name: 'Note shared by Harpreet Kaur',
    });
    expect(shared).toHaveTextContent('Shared by Harpreet Kaur');
    // Someone else's note can't be changed.
    expect(within(shared).queryByRole('button', { name: 'Edit note' })).not.toBeInTheDocument();

    act(() => {
      store.dispatch(toggleNoteSharer('harpreet.kaur@example.com'));
    });
    expect(within(block).queryByRole('article', { name: /shared by/i })).not.toBeInTheDocument();
    // Only Harpreet's notes go: Jaspal's (verse 5 and others) aren't on this page.
    act(() => {
      store.dispatch(toggleNoteSharer('harpreet.kaur@example.com'));
    });
    expect(
      await within(block).findByRole('article', { name: 'Note shared by Harpreet Kaur' }),
    ).toBeInTheDocument();
  });

  it('hides the reader’s own notes, and adding one, when they turn their notes off', async () => {
    window.localStorage.setItem(
      MOCK_STORAGE_KEY,
      JSON.stringify({
        notes: [
          {
            id: 'n1',
            verseId: 11,
            shabadId: 1,
            text: 'My own thought.',
            author: { email: 'me@example.com', name: 'You' },
            createdAt: '2026-12-01T00:00:00.000Z',
            updatedAt: '2026-12-01T00:00:00.000Z',
          },
        ],
        shares: [],
      }),
    );
    const { store } = setup();
    await screen.findByText('My own thought.');

    act(() => {
      store.dispatch(toggleOwnNotes());
    });
    expect(screen.queryByText('My own thought.')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Add a note on this verse' }),
    ).not.toBeInTheDocument();
    // Notes others share still show.
    expect(screen.getByText('Shared by Harpreet Kaur')).toBeInTheDocument();
  });

  it('starts no notes in paragraph mode, but still shows the existing ones', async () => {
    setup({ allowAdd: false });
    expect(
      screen.queryByRole('button', { name: 'Add a note on this verse' }),
    ).not.toBeInTheDocument();
    expect(await screen.findByText('Shared by Harpreet Kaur')).toBeInTheDocument();
  });

  it('shows nothing when notes are off (signed out, presenter, sync)', async () => {
    setup({ enabled: false });
    expect(
      screen.queryByRole('button', { name: 'Add a note on this verse' }),
    ).not.toBeInTheDocument();
    // Give a (wrongly) started fetch the chance to land.
    await new Promise((r) => setTimeout(r, 10));
    expect(screen.queryByText(/Shared by/)).not.toBeInTheDocument();
  });
});
