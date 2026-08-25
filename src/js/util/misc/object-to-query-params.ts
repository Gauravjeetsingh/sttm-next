export const objectToQueryParams = (object: Record<string, unknown>) =>
  Object.entries(object)
    .filter(([, value]) => [undefined, NaN, null, ''].every(n => n !== value))
    .map(
      ([key, value]) =>
        `${key}=${encodeURIComponent(value as string | number | boolean)}`
    )
    .join('&');
