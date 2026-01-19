//   Saves to localStorage in next animation frame.

export const saveToLocalStorage = (key: string, value: string) => {
  if (typeof window === 'undefined') return;
  requestAnimationFrame(() => localStorage.setItem(key, value));
};
