import React from 'react';
import { createStore } from 'redux';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from 'react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import reducer from '@/features/reducers';
import {
  LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN,
  LOCAL_STORAGE_KEY_FOR_HIDDEN_NOTE_SHARERS,
} from '@/constants';
import { verseNotesApi } from '@/util/verse-notes-api';
import { SharedNotesSetting } from '../SharedNotesSetting';

const mockApiClient = jest.fn();
jest.mock('@/util/api-client', () => ({
  apiClient: (...args: unknown[]) => mockApiClient(...args),
}));

const setup = () => {
  const store = createStore(reducer, { hiddenNoteSharers: [] });
  render(
    <Provider store={store}>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <SharedNotesSetting />
      </QueryClientProvider>
    </Provider>,
  );
  return store;
};

describe('SharedNotesSetting (Meanings)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN, 'test-token');
    mockApiClient.mockReset();
    mockApiClient.mockResolvedValue({ email: 'reader@example.com' });
  });
  afterEach(() => jest.restoreAllMocks());

  it('lists each person who shares notes, and unticks and reticks one', async () => {
    const user = userEvent.setup();
    const store = setup();

    const harpreet = await screen.findByRole('checkbox', { name: 'Harpreet Kaur' });
    const jaspal = screen.getByRole('checkbox', { name: 'Jaspal Singh' });
    expect(screen.getByText('Show notes from')).toBeInTheDocument();
    expect(harpreet).toBeChecked();
    expect(jaspal).toBeChecked();

    await user.click(harpreet);
    expect(harpreet).not.toBeChecked();
    expect(jaspal).toBeChecked();
    expect(store.getState().hiddenNoteSharers).toEqual(['harpreet.kaur@example.com']);
    // Remembered for the next visit (written on the next animation frame).
    await waitFor(() =>
      expect(
        JSON.parse(window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_HIDDEN_NOTE_SHARERS) ?? 'null'),
      ).toEqual(['harpreet.kaur@example.com']),
    );

    await user.click(harpreet);
    expect(harpreet).toBeChecked();
    expect(store.getState().hiddenNoteSharers).toEqual([]);
  });

  it('stays hidden while nobody shares notes with the reader', async () => {
    jest.spyOn(verseNotesApi, 'fetchSharers').mockResolvedValue([]);
    setup();
    // Let the user and sharers lookups settle.
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText('Shared notes')).not.toBeInTheDocument();
  });
});
