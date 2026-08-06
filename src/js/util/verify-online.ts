// `navigator.onLine` is unreliable — notably Chrome can report `false` while the
// user is actually connected, which leaves the app stuck on the offline screen
// (the `online` event only fires on a real transition, so a false initial value
// never self-corrects). Confirm connectivity by probing the banidb API `/health`
// endpoint the app actually depends on and trusting the real response, not mere
// request completion — a captive portal or same-origin fallback can't fake a 2xx
// from the backend. Returns false only on a genuine failure (network / timeout /
// non-ok status).
//
// Uses AbortController + setTimeout (universally supported) rather than
// AbortSignal.timeout — the latter has browser gaps and would fail *closed*
// (report offline) where missing, which defeats the purpose of this check.
const apiBase = process.env.API_URL || 'https://api.banidb.com/v2/';
const HEALTH_URL = `${apiBase}health`;

export async function verifyOnline(timeoutMs = 5000): Promise<boolean> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return true;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${HEALTH_URL}?_=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
