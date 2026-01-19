export const getBooleanFromLocalStorage = (key: string, defaultValue: any = null): boolean | any => {
  if (typeof window === 'undefined') return defaultValue;

  const value = localStorage.getItem(key);
  if (value === null) return defaultValue;
  return value === 'true';
};
