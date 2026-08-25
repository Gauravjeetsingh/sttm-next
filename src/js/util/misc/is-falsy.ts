export const isFalsy = (value: unknown) =>
  [null, 'null', '', undefined, 'undefined'].some(v => value === v);
