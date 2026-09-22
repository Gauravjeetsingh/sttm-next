// Cross-site "which design" preference, shared between the old site
// (sikhitothemax.org) and this one (next.sikhitothemax.org) via a cookie scoped
// to the shared parent domain. `sttm_design=new` means the user explicitly
// opted into the new design, so the old site auto-redirects them here on future
// visits. localStorage can't be shared across the two origins — this must be a
// cookie.
//
// Opting in is an explicit action and only the OLD site sets the cookie (on its
// new-design link click). This side never sets it — merely landing on the new
// site must not opt a user in, or "Go back to previous design" (which clears
// the cookie) could never stick. So here we only ever CLEAR it. See #151.

const COOKIE = 'sttm_design';

// Scope to `.sikhitothemax.org` so both hosts see it. On any other host
// (localhost, previews) omit the domain so the cookie still sets for local
// testing without erroring on a mismatched domain.
const domainAttr = (): string => {
  if (typeof window === 'undefined') return '';
  return window.location.hostname.endsWith('sikhitothemax.org')
    ? '; domain=.sikhitothemax.org'
    : '';
};

/** Forget the preference — used by "Go back to previous design" so the old site
 *  stops auto-redirecting to the new one. Expires the cookie on both the
 *  domain-scoped and host-only variants to be sure it's gone. */
export const forgetNewDesign = (): void => {
  if (typeof document === 'undefined') return;
  const base = `${COOKIE}=; path=/; max-age=0; samesite=lax`;
  const domain = domainAttr();
  // Delete the domain-scoped cookie (what we set) and any host-only variant.
  if (domain) document.cookie = `${base}${domain}`;
  document.cookie = base;
};
