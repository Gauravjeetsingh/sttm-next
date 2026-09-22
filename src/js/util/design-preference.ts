// Cross-site "which design" preference, shared between the old site
// (sikhitothemax.org) and this one (next.sikhitothemax.org) via a cookie scoped
// to the shared parent domain. `sttm_design=new` means the user is on the new
// design, so the old site auto-redirects them here on future visits; clearing
// it (Go back to previous design) sends them back to the old site and stops the
// redirect. localStorage can't be shared across the two origins — this must be
// a cookie.

const COOKIE = 'sttm_design';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

// Scope to `.sikhitothemax.org` so both hosts see it. On any other host
// (localhost, previews) omit the domain so the cookie still sets for local
// testing without erroring on a mismatched domain.
const domainAttr = (): string => {
  if (typeof window === 'undefined') return '';
  return window.location.hostname.endsWith('sikhitothemax.org')
    ? '; domain=.sikhitothemax.org'
    : '';
};

/** Remember that the user is on the new design (so the old site redirects here
 *  next time). Safe to call on every load. */
export const rememberNewDesign = (): void => {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE}=new${domainAttr()}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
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
