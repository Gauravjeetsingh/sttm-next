import { sendTurnFeedback, KhalisAiFeedbackRateLimitError } from '../khalis-ai-api';

const TRACE = '6f1c2c1e-4b7a-4a44-9b0d-6a4b3c2d1e0f';

const response = (status: number, body: unknown = {}, headers: Record<string, string> = {}) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
    json: () => Promise.resolve(body),
  }) as unknown as Response;

describe('sendTurnFeedback', () => {
  const fetchMock = jest.fn();
  // What the feedback route answers; the session handshake (csrf, then
  // sessions) is served here too, the first time, as the module establishes
  // it on demand.
  let feedbackResponse: Response;
  const feedbackCalls = () =>
    fetchMock.mock.calls.filter(([url]) => url === '/api/khalis-ai/feedback');

  beforeEach(() => {
    fetchMock.mockReset().mockImplementation((url: string) => {
      if (url.endsWith('/sessions/csrf')) return Promise.resolve(response(200, { csrfToken: 'csrf-0' }));
      if (url.endsWith('/sessions')) return Promise.resolve(response(200, { csrfToken: 'csrf-1' }));
      return Promise.resolve(feedbackResponse);
    });
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it('posts the vote against the trace with the session CSRF, dropping what is unset', async () => {
    feedbackResponse = response(202, { feedbackId: 'fb-1' });
    await expect(sendTurnFeedback(TRACE, { rating: 'up' })).resolves.toBe('fb-1');
    const [, init] = feedbackCalls()[0];
    expect(init.method).toBe('POST');
    expect(init.headers['x-csrf-token']).toBe('csrf-1');
    expect(JSON.parse(init.body)).toEqual({ auditTraceId: TRACE, rating: 'up' });
  });

  it('trims the comment and caps it at the contract length', async () => {
    feedbackResponse = response(202, { feedbackId: 'fb-2' });
    await sendTurnFeedback(TRACE, {
      rating: 'down',
      reason: 'other',
      comment: `  ${'x'.repeat(600)}  `,
    });
    const body = JSON.parse(feedbackCalls()[0][1].body);
    expect(body).toMatchObject({ auditTraceId: TRACE, rating: 'down', reason: 'other' });
    expect(body.comment).toHaveLength(500);
    // A blank comment is left out rather than sent empty.
    await sendTurnFeedback(TRACE, { rating: 'down', comment: '   ' });
    expect(JSON.parse(feedbackCalls()[1][1].body)).toEqual({ auditTraceId: TRACE, rating: 'down' });
  });

  it('turns the feedback rate limit into a typed error carrying Retry-After', async () => {
    feedbackResponse = response(429, {}, { 'retry-after': '17' });
    await expect(sendTurnFeedback(TRACE, { rating: 'up' })).rejects.toMatchObject({
      name: 'KhalisAiFeedbackRateLimitError',
      retryAfterSeconds: 17,
    });
    feedbackResponse = response(500);
    await expect(sendTurnFeedback(TRACE, { rating: 'up' })).rejects.not.toBeInstanceOf(
      KhalisAiFeedbackRateLimitError,
    );
  });
});
