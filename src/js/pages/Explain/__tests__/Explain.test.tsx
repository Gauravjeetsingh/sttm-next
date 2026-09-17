import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@khalisfoundation/sikhi-ui', () => ({
  PrimaryButton: ({ children, onClick }: any) => <button onClick={onClick}>{children}</button>,
  Icon: ({ name }: any) => <span data-testid={`icon-${name}`} />,
  Skeleton: () => <div data-testid="skeleton" />,
}));
jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  pageView: jest.fn(),
  ACTIONS: { EXPLAIN_BACK_TO_SHABAD_CLICKED: 'explain_back_to_shabad_clicked' },
}));

const mockFetchExplanation = jest.fn();
const mockLoadExplainVerses = jest.fn();
jest.mock('@/util/explain-api', () => ({
  // The cache normalises through the real shaper; only the requests are mocked.
  toShabadExplanation: jest.requireActual('@/util/explain-api').toShabadExplanation,
  fetchShabadExplanation: (...args: unknown[]) => mockFetchExplanation(...args),
  loadExplainVerses: (...args: unknown[]) => mockLoadExplainVerses(...args),
  ShabadNotFoundError: class ShabadNotFoundError extends Error {},
}));

import { ShabadNotFoundError } from '@/util/explain-api';
import { cacheExplanation, readCachedExplanation } from '@/util/explain-cache';
import Explain from '../index';
import { EXPLANATION } from '@/util/test-fixtures/explain';

const VERSES = [{ gurmukhi: 'ਸਤਿਗੁਰ', puu_ss: 'ਅਰਥ', translation: 'English' }];
const TOKEN_KEY = '__khalis_auth_token__';

describe('Explain page', () => {
  beforeEach(() => {
    window.localStorage.clear();
    // Explaining is for signed-in users; the signed-out case clears this.
    window.localStorage.setItem(TOKEN_KEY, 'test-token');
    mockPush.mockClear();
    mockFetchExplanation.mockReset().mockResolvedValue(EXPLANATION);
    mockLoadExplainVerses.mockReset().mockResolvedValue(VERSES);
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
});
