import React from 'react';
import { render } from '@testing-library/react';

// The Khalis AI chat as the page sees it through context; each test sets the
// thread and the hydration flag, then re-renders the page as the URL changes.
let mockConversation: Array<{ question: string; status?: string }> = [];
let mockHydrated = true;
const mockStartConversation = jest.fn();
const mockSetRephrasedTranslationLoading = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn() }),
  useSearchParams: () => new URLSearchParams(''),
}));
jest.mock('react-redux', () => ({
  useSelector: (selector: (state: unknown) => unknown) =>
    selector({ larivaarAssist: false, visraams: false }),
}));
jest.mock('@sttm/banidb', () => ({ buildApiUrl: () => '/v2/shabads/1' }));
jest.mock('../../PageLoader', () => ({ __esModule: true, default: () => null }));
jest.mock('../ShabadSkeleton', () => () => null);
jest.mock('../../../components/Banner/Banner', () => () => null);
jest.mock('../../../components/ShabadContent', () => () => null);
jest.mock('../../../components/ShabadContent/ListOfShabads', () => () => null);
jest.mock('../../../util/analytics', () => ({ pageView: jest.fn() }));
jest.mock('../../../util', () => ({
  isKeyExists: (value: object, key: string) => key in value,
  toShabadURL: () => '/shabad?id=1',
}));
jest.mock('../../../constants', () => ({ SEARCH_TYPES: { ASK_A_QUESTION: 9 } }));
jest.mock('@/hooks', () => ({
  useShabadContext: () => ({
    isRephrasedTranslationLoading: false,
    setRephrasedTranslation: jest.fn(),
    setRephrasedTranslationLoading: mockSetRephrasedTranslationLoading,
    conversation: mockConversation,
    currentTurn: mockConversation[mockConversation.length - 1] ?? null,
    conversationHydrated: mockHydrated,
    startConversation: mockStartConversation,
    askFollowUp: jest.fn(),
    resetConversation: jest.fn(),
  }),
}));

import Shabad from '../index';

const page = (q: string) => <Shabad random={false} highlight="" id="" q={q} type="9" />;

describe('Shabad page — seeding the chat from the URL question', () => {
  beforeEach(() => {
    mockConversation = [];
    mockHydrated = true;
    mockStartConversation.mockClear();
    mockSetRephrasedTranslationLoading.mockClear();
  });

  it('starts a chat for a new question once the stored thread has hydrated', () => {
    mockHydrated = false;
    const { rerender } = render(page('What is peace?'));
    expect(mockStartConversation).not.toHaveBeenCalled();
    mockHydrated = true;
    rerender(page('What is peace?'));
    expect(mockStartConversation).toHaveBeenCalledWith('What is peace?');
  });

  it('does not re-ask a restored chat when it is cleared before the URL catches up', () => {
    // A reload: the persisted thread already opens with the URL's question.
    mockConversation = [{ question: 'What is peace?' }];
    const { rerender } = render(page('What is peace?'));
    expect(mockStartConversation).not.toHaveBeenCalled();

    // Clear chat empties the thread first; the URL still carries the question.
    mockConversation = [];
    rerender(page('What is peace?'));
    expect(mockStartConversation).not.toHaveBeenCalled();

    // Then the URL update lands.
    rerender(page(''));
    expect(mockStartConversation).not.toHaveBeenCalled();
  });

  it('asks the same question again if it is asked afresh after a clear', () => {
    const { rerender } = render(page('What is peace?'));
    expect(mockStartConversation).toHaveBeenCalledTimes(1);

    mockConversation = [];
    rerender(page(''));
    rerender(page('What is peace?'));
    expect(mockStartConversation).toHaveBeenCalledTimes(2);
  });

  it('does not restart the chat as the streaming turn updates', () => {
    const { rerender } = render(page('What is peace?'));
    mockConversation = [{ question: 'What is peace?' }];
    rerender(page('What is peace?'));
    mockConversation = [{ question: 'What is peace?', status: 'answered' } as never];
    rerender(page('What is peace?'));
    expect(mockStartConversation).toHaveBeenCalledTimes(1);
  });

  it('puts the reading pane on a skeleton while a question streams, but not an explain', () => {
    mockConversation = [{ question: 'What is peace?', status: 'loading' }];
    const { rerender } = render(page('What is peace?'));
    expect(mockSetRephrasedTranslationLoading).toHaveBeenLastCalledWith(true);

    // "/explain <id>" talks about the shabad already showing; it must not
    // hide that shabad behind a skeleton until it finishes.
    mockConversation = [
      { question: 'What is peace?', status: 'answered' },
      { question: '/explain 357', status: 'loading' },
    ];
    rerender(page('What is peace?'));
    expect(mockSetRephrasedTranslationLoading).toHaveBeenLastCalledWith(false);
  });
});
