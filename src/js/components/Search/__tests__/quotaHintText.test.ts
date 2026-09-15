jest.mock('@khalisfoundation/sikhi-ui', () => ({ SearchBar: () => null, useSpeechRecognition: () => ({}) }));
jest.mock('next/navigation', () => ({ useRouter: () => ({}) }));

import { quotaHintText } from '../AskKhalisAI';

describe('quotaHintText', () => {
  it('shows the share of the budget left as a percentage (no token count)', () => {
    expect(quotaHintText({ limit: 45000, remaining: 32000, resetsAt: 0 })).toBe(
      '71% usage left',
    );
    expect(quotaHintText({ limit: 100, remaining: 70, resetsAt: 0 })).toBe(
      '70% usage left',
    );
  });

  it('bottoms out at zero rather than going negative', () => {
    expect(quotaHintText({ limit: 100, remaining: -5, resetsAt: 0 })).toBe(
      '0% usage left',
    );
  });

  it('handles a missing limit', () => {
    expect(quotaHintText({ limit: 0, remaining: 10, resetsAt: 0 })).toBe(
      '0% usage left',
    );
  });
});
