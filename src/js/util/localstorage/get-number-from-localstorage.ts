export const getNumberFromLocalStorage = (key: string, defaultValue: number): number => {
  if (typeof window === 'undefined') return defaultValue;

  const value = localStorage.getItem(key);
  if (value === null) return defaultValue;
  return parseFloat(value);
};
