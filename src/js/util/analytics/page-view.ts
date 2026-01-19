export const pageView = (page: string) =>
  requestAnimationFrame(() => {
    if (typeof window !== 'undefined' && (window as any).ga) {
      (window as any).ga('send', {
        hitType: 'pageview',
        page,
      });
    }
  });
