jest.mock('@khalisfoundation/sikhi-ui', () => ({ SearchBar: () => null, useSpeechRecognition: () => ({}) }));
jest.mock('next/navigation', () => ({ useRouter: () => ({}) }));

import { quotaHintText } from '../AskKhalisAI';

describe('quotaHintText', () => {
  it('shows the share left with the token count beside it', () => {
    expect(quotaHintText({ limit: 45000, remaining: 32000, resetsAt: 0 })).toBe(
      '71% usage left (32000 tokens remaining)',
    );
    expect(quotaHintText({ limit: 100, remaining: 70, resetsAt: 0 })).toBe(
      '70% usage left (70 tokens remaining)',
    );
  });

  it('bottoms out at zero rather than going negative', () => {
    expect(quotaHintText({ limit: 100, remaining: -5, resetsAt: 0 })).toBe(
      '0% usage left (0 tokens remaining)',
    );
  });

  it('handles a single token and a missing limit', () => {
    expect(quotaHintText({ limit: 100, remaining: 1, resetsAt: 0 })).toBe(
      '1% usage left (1 token remaining)',
    );
    expect(quotaHintText({ limit: 0, remaining: 10, resetsAt: 0 })).toBe(
      '0% usage left (10 tokens remaining)',
    );
  });
});
