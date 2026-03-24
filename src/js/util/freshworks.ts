export const openFreshworksWidget = () => {
  if (typeof window !== 'undefined' && (window as any).FreshworksWidget) {
    (window as any).FreshworksWidget('open');
  }
};
