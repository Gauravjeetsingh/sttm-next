export const getStringFromLocalStorage = (key: string, defaultValue: string = null): string => {
  if (typeof window === 'undefined') return defaultValue;

  const value = localStorage.getItem(key);
  if (value === null) return defaultValue;
  return value;
};
