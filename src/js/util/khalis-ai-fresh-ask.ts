// A question submitted from a composer outside the chat — the home page, the
// search page — is a new chat, even when it repeats one already in the thread.
// The composer only navigates to /shabad?type=9&q=…, and the shabad page
// starts the turn from the URL; but the same URL is what a reload of an
// existing chat carries, and a reload must not re-ask (see the seed effect in
// pages/Shabad). The composer therefore leaves this one-shot marker for the
// page to consume: present, the question is started afresh; absent, the page
// falls back to telling a reload apart by the thread's first question.
//
// sessionStorage rather than a URL param, so the marker is gone the moment it
// is read — a reload, the back button, or a shared link never carry it.

const FRESH_ASK_KEY = 'khalis-ai:fresh-ask';

/** Marks `question` as freshly asked, ahead of navigating to the shabad page. */
export function markFreshAsk(question: string): void {
  try {
    window.sessionStorage.setItem(FRESH_ASK_KEY, question);
  } catch {
    // Storage unavailable (private mode / quota): the page falls back to its
    // reload guard, which only misfires on a repeated first question.
  }
}

/**
 * Whether `question` was just asked afresh, consuming the marker either way —
 * a stale marker for some other question must not linger and fire later.
 */
export function consumeFreshAsk(question: string): boolean {
  try {
    const marked = window.sessionStorage.getItem(FRESH_ASK_KEY);
    if (marked === null) return false;
    window.sessionStorage.removeItem(FRESH_ASK_KEY);
    return marked === question;
  } catch {
    return false;
  }
}
