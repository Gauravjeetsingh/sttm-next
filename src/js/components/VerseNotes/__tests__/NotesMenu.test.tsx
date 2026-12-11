import React from 'react';
import { createStore } from 'redux';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from 'react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

import reducer from '@/features/reducers';
import {
  LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN,
  LOCAL_STORAGE_KEY_FOR_SHOW_NOTES,
  LOCAL_STORAGE_KEY_FOR_SHOW_OWN_NOTES,
} from '@/constants';
import { NotesMenu } from '../NotesMenu';

jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  ACTIONS: new Proxy({}, { get: (_, key) => String(key) }),
}));

const setup = (shabadId: number | null = 1) => {
  const store = createStore(reducer, { showNotes: true, showOwnNotes: true, hiddenNoteSharers: [] });
  render(
    <Provider store={store}>
      <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
        <NotesMenu shabadId={shabadId} />
        <p>Elsewhere on the page</p>
      </QueryClientProvider>
    </Provider>,
  );
  return store;
};

describe('NotesMenu (the notes button beside Favourite)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN, 'test-token');
  });

  it('opens a popover that turns notes off and on, and remembers it', async () => {
    const user = userEvent.setup();
    const store = setup();

    const button = screen.getByRole('button', { name: 'Notes' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');

    const popover = screen.getByRole('dialog', { name: 'Notes' });
    const toggle = within(popover).getByRole('switch', { name: 'Show notes' });
    expect(toggle).toBeChecked();

    await user.click(toggle);
    expect(toggle).not.toBeChecked();
    expect(store.getState().showNotes).toBe(false);
    await waitFor(() =>
      expect(window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SHOW_NOTES)).toBe('false'),
    );

    await user.click(toggle);
    expect(store.getState().showNotes).toBe(true);
  });

  it('under "Show notes", turns the reader’s own notes and each sharer’s on and off', async () => {
    const user = userEvent.setup();
    const store = setup();
    await user.click(screen.getByRole('button', { name: 'Notes' }));
    const whose = screen.getByRole('group', { name: 'Whose notes' });

    const own = within(whose).getByRole('switch', { name: 'Your notes' });
    const harpreet = await within(whose).findByRole('switch', { name: 'Harpreet Kaur' });
    const jaspal = within(whose).getByRole('switch', { name: 'Jaspal Singh' });
    expect([own, harpreet, jaspal].map((t) => (t as HTMLInputElement).checked)).toEqual([
      true,
      true,
      true,
    ]);

    await user.click(own);
    expect(own).not.toBeChecked();
    expect(store.getState().showOwnNotes).toBe(false);
    await waitFor(() =>
      expect(window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SHOW_OWN_NOTES)).toBe('false'),
    );

    await user.click(jaspal);
    expect(jaspal).not.toBeChecked();
    expect(harpreet).toBeChecked();
    expect(store.getState().hiddenNoteSharers).toEqual(['jaspal.singh@example.com']);

    // With all notes off, there's nothing to choose between.
    await user.click(screen.getByRole('switch', { name: 'Show notes' }));
    expect(screen.queryByRole('group', { name: 'Whose notes' })).not.toBeInTheDocument();
  });

  it('closes on Escape, returning focus to the button, and on a click elsewhere', async () => {
    const user = userEvent.setup();
    setup();
    const button = screen.getByRole('button', { name: 'Notes' });

    await user.click(button);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Notes' })).not.toBeInTheDocument();
    expect(button).toHaveFocus();

    await user.click(button);
    await user.click(screen.getByText('Elsewhere on the page'));
    expect(screen.queryByRole('dialog', { name: 'Notes' })).not.toBeInTheDocument();
  });

  it('shares the reader’s notes on this shabad with an email, and stops sharing', async () => {
    const user = userEvent.setup();
    setup(1);

    await user.click(screen.getByRole('button', { name: 'Notes' }));
    const share = screen.getByRole('button', { name: 'Share my notes on this shabad' });
    expect(share).toHaveTextContent(/^Share$/);
    await user.click(share);
    // The popover gives way to the share dialog.
    expect(screen.queryByRole('dialog', { name: 'Notes' })).not.toBeInTheDocument();

    const dialog = await screen.findByRole('dialog', { name: 'Share your notes on this shabad' });
    expect(await within(dialog).findByText(/haven’t shared them yet/)).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Email address'), 'not-an-email');
    await user.click(within(dialog).getByRole('button', { name: 'Share' }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Enter a valid email address.');

    const field = within(dialog).getByLabelText('Email address');
    await user.clear(field);
    await user.type(field, 'Simran@Example.com');
    await user.click(within(dialog).getByRole('button', { name: 'Share' }));
    expect(await within(dialog).findByText('simran@example.com')).toBeInTheDocument();
    expect(field).toHaveValue('');

    await user.click(
      within(dialog).getByRole('button', { name: 'Stop sharing with simran@example.com' }),
    );
    await waitFor(() =>
      expect(within(dialog).queryByText('simran@example.com')).not.toBeInTheDocument(),
    );
  });

  it('offers no sharing where the page isn’t a single shabad', async () => {
    const user = userEvent.setup();
    setup(null);
    await user.click(screen.getByRole('button', { name: 'Notes' }));
    expect(within(screen.getByRole('dialog', { name: 'Notes' })).getByRole('switch', { name: 'Show notes' })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Share my notes on this shabad' }),
    ).not.toBeInTheDocument();
  });
});
