import { consumeQuota, peekQuota, hashIp } from '../khalis-ai-quota';

// Defaults: user 5/day, anon 1/device/day, 10/IP/day.
describe('khalis-ai-quota consumeQuota', () => {
  it('allows a logged-out device exactly once per day', () => {
    const id = { deviceId: 'dev-anon-1', ipHash: 'ip-anon-1' };
    const first = consumeQuota(id);
    expect(first.allowed).toBe(true);
    expect(first.limit).toBe(1);
    expect(first.remaining).toBe(0);

    const second = consumeQuota(id);
    expect(second.allowed).toBe(false);
    expect(second.remaining).toBe(0);
  });

  it('allows a logged-in user five times per day, then blocks', () => {
    const id = { userId: 'user-42', deviceId: 'dev-u', ipHash: 'ip-u' };
    const remaining: number[] = [];
    for (let i = 0; i < 5; i += 1) {
      const r = consumeQuota(id);
      expect(r.allowed).toBe(true);
      expect(r.limit).toBe(5);
      remaining.push(r.remaining);
    }
    expect(remaining).toEqual([4, 3, 2, 1, 0]);

    const sixth = consumeQuota(id);
    expect(sixth.allowed).toBe(false);
  });

  it('logging out after asking while logged in grants no fresh anonymous question', () => {
    const deviceId = 'dev-logout';
    const ipHash = 'ip-logout';
    // Ask once while logged in.
    const asUser = consumeQuota({ userId: 'user-logout', deviceId, ipHash });
    expect(asUser.allowed).toBe(true);
    expect(asUser.limit).toBe(5);
    // Log out (same device) — the device's anonymous allowance is already spent.
    expect(consumeQuota({ deviceId, ipHash }).allowed).toBe(false);
  });

  it('caps anonymous questions per IP across devices', () => {
    const ipHash = 'ip-shared';
    // 10 distinct devices on the same IP each get their 1 (device fresh), but
    // the IP ceiling (10) allows only 10 total.
    for (let d = 0; d < 10; d += 1) {
      const r = consumeQuota({ deviceId: `shared-dev-${d}`, ipHash });
      expect(r.allowed).toBe(true);
    }
    const eleventh = consumeQuota({ deviceId: 'shared-dev-10', ipHash });
    expect(eleventh.allowed).toBe(false); // blocked by the IP cap
  });

  it('peekQuota reports remaining without consuming', () => {
    const id = { deviceId: 'dev-peek', ipHash: 'ip-peek' };
    expect(peekQuota(id).remaining).toBe(1); // anon starts with 1
    expect(peekQuota(id).remaining).toBe(1); // peeking again does not decrement
    consumeQuota(id);
    expect(peekQuota(id).remaining).toBe(0); // reflects the consume
    expect(peekQuota(id).allowed).toBe(false);
  });

  it('hashes IPs deterministically and non-reversibly', () => {
    const a = hashIp('203.0.113.7');
    const b = hashIp('203.0.113.7');
    const c = hashIp('203.0.113.8');
    expect(a).toBe(b);
    expect(a).not.toBe(c);
    expect(a).not.toContain('203.0.113.7');
  });
});
