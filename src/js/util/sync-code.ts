/**
 * Sangat Sync and Bani Controller codes are six letters, shown as `ABC-DEF`
 * (the Bani Controller PIN asked for after the code is the numeric one).
 */
export const SYNC_CODE_EXAMPLE = 'ABC-DEF';

/** True when the code has a digit in it, which a sync code never does. */
export const syncCodeHasDigits = (code: string): boolean => /\d/.test(code);

/** True for a complete code: `ABCDEF` or `ABC-DEF`, any case. */
export const isValidSyncCode = (code: string): boolean => /^[a-z]{3}-?[a-z]{3}$/i.test(code);
