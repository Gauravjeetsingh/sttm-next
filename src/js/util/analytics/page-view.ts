// page_view is now handled by the GaPageView component (see app/layout.tsx),
// which fires on the initial load and every SPA route change. This is kept as a
// no-op so the existing callers don't need to change and we don't double-count
// page_views. The manual calls can be removed in a follow-up.
export const pageView = (page: string): void => {
  void page;
};
