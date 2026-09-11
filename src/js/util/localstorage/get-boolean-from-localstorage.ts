export const getBooleanFromLocalStorage = (key: string, defaultValue: boolean = false): boolean => {
  if (typeof window === 'undefined') return defaultValue;

  const value = localStorage.getItem(key);
  if (value === null) return defaultValue;
  return value === 'true';
};
