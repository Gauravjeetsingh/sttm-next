// `navigator.onLine` is unreliable — notably Chrome can report `false` while the
// user is actually connected, which leaves the app stuck on the offline screen
// (the `online` event only fires on a real transition, so a false initial value
// never self-corrects). This confirms connectivity with a real same-origin
// request: any response means we're reachable; only a network error / timeout
// means genuinely offline.
//
// Uses AbortController + setTimeout (universally supported) rather than
// AbortSignal.timeout — the latter has browser gaps and would fail *closed*
// (report offline) where missing, which defeats the purpose of this check.
export async function verifyOnline(timeoutMs = 5000): Promise<boolean> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return true;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetch(`/favicon.ico?_=${Date.now()}`, {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    });
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
