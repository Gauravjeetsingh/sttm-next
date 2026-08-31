// GA4 event transport. Events go to the dedicated GA4 property configured in
// app/layout.tsx (gtag('config', NEXT_PUBLIC_GA_ID)). Everything is a no-op
// until gtag is present (id unset / SSR / ad-blocked), so callers never guard.

type GtagFn = (command: string, ...args: unknown[]) => void;

interface IEventArguments {
  category?: string;
  action: string;
  // Callers pass boolean-ish toggles as 1/0 as well as string labels.
  label?: string | number | boolean;
}

export const CATEGORIES = {
  CLICK: 'click',
  ERROR: 'error',
};

// GA4 event names must be snake_case, start with a letter, and be <= 40 chars.
// The ACTIONS catalog mixes hyphens ('search-query') and underscores, so
// normalize here.
const toEventName = (name: string): string =>
  name.replace(/[^a-zA-Z0-9_]/g, '_').replace(/_+/g, '_').slice(0, 40);

const getGtag = (): GtagFn | undefined =>
  typeof window === 'undefined'
    ? undefined
    : (window as unknown as { gtag?: GtagFn }).gtag;

// Preferred API for new code: a named GA4 event with typed params, e.g.
//   trackEvent('shabad_shared', { source: 'reader', shabad_id: 123 })
export const trackEvent = (event: string, params: Record<string, unknown> = {}) => {
  getGtag()?.('event', toEventName(event), params);
};

// Back-compat helper (category/action/label). The existing 240+ call sites keep
// working unchanged; category/label ride along as GA4 params.
export const event = ({ category = '-', action = '-', label = '-' }: IEventArguments) =>
  trackEvent(action, { event_category: category, event_label: String(label) });

// Sets category as click
export const clickEvent = ({ action, label }: IEventArguments) =>
  event({ category: CATEGORIES.CLICK, action, label });

// Sets category as error
export const errorEvent = ({ action, label }: IEventArguments) =>
  event({ category: CATEGORIES.ERROR, action, label });
