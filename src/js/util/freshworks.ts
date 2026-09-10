export const openFreshworksWidget = () => {
  const win = window as unknown as {
    FreshworksWidget?: (action: string) => void;
  };
  if (typeof window !== 'undefined' && win.FreshworksWidget) {
    win.FreshworksWidget('open');
  }
};
