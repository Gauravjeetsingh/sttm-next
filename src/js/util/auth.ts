import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';

// Where the SSO service sends the browser back once it has torn the session
// down. `logout=success` is what Layout's processAuth watches for.
export const LOGOUT_RETURN_PATH = '/?logout=success';

/**
 * Log out of this app *and* the SSO service.
 *
 * Dropping the local token alone only signed the user out of this browser — the
 * session at SP_API stayed alive, so the next "Login" click was silently
 * re-authenticated and the old token stayed valid until it expired on its own.
 * `/logout/all` invalidates it server-side, then redirects back to
 * `redirect_url`.
 *
 * The local token is removed *before* navigating so this browser ends up signed
 * out even if the round-trip never completes (offline, SP down, tab closed).
 */
export const logout = () => {
  const token = window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);
  window.localStorage.removeItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);

  if (!token) {
    // Nothing to tear down server-side — skip the round-trip.
    window.location.href = LOGOUT_RETURN_PATH;
    return;
  }

  const redirectUrl = `${window.location.origin}${LOGOUT_RETURN_PATH}`;
  window.location.href =
    `${process.env.SP_API}/logout/all?token=${encodeURIComponent(token)}` +
    `&redirect_url=${encodeURIComponent(redirectUrl)}`;
};
