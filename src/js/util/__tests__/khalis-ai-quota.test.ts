import {
  consumeQuota,
  peekTokenQuota,
  type Identity,
} from '../khalis-ai-quota';

const quotaBody = {
  allowed: true,
  limit: 1,
  remaining: 1,
  resetsAt: new Date().toISOString(),
};

describe('khalis-ai-quota', () => {
  let fetchMock: jest.Mock;

  beforeEach(() => {
    fetchMock = jest
      .fn()
      .mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => quotaBody,
      });
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  const identity = (authHeader: string | null): Identity => ({
    authHeader,
    deviceId: 'device-1',
    ipHash: 'ip-1',
    newDeviceId: null,
  });

  // A token left in the browser after the session ended is rejected by the
  // store; it must still be able to count the caller as anonymous, so the
  // device identity goes along with the token.
  it('sends the device identity along with a token', async () => {
    await peekTokenQuota(identity('Bearer stale-token'));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain('deviceId=device-1');
    expect(url).toContain('ipHash=ip-1');
    expect(init.headers.authorization).toBe('Bearer stale-token');
    expect(init.headers).toHaveProperty('x-internal-secret');
  });

  it('sends the device identity when consuming with a token', async () => {
    await consumeQuota(identity('Bearer stale-token'));
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init.body)).toEqual({
      deviceId: 'device-1',
      ipHash: 'ip-1',
    });
    expect(init.headers.authorization).toBe('Bearer stale-token');
  });

  it('sends no token for an anonymous caller', async () => {
    await peekTokenQuota(identity(null));
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toContain('deviceId=device-1');
    expect(init.headers).not.toHaveProperty('authorization');
  });
});
