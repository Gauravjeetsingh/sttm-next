import { isValidSyncCode, syncCodeHasDigits, SYNC_CODE_EXAMPLE } from '../sync-code';

describe('sync-code', () => {
  it('accepts six letters with or without the dash, any case', () => {
    expect(isValidSyncCode('ABCDEF')).toBe(true);
    expect(isValidSyncCode('ABC-DEF')).toBe(true);
    expect(isValidSyncCode('kme-mxy')).toBe(true);
    expect(isValidSyncCode(SYNC_CODE_EXAMPLE)).toBe(true);
  });

  it('rejects codes with digits, the wrong length or a misplaced dash', () => {
    expect(isValidSyncCode('ABC123')).toBe(false);
    expect(isValidSyncCode('AB1DEF')).toBe(false);
    expect(isValidSyncCode('ABCDE')).toBe(false);
    expect(isValidSyncCode('ABCDEFG')).toBe(false);
    expect(isValidSyncCode('AB-CDEF')).toBe(false);
    expect(isValidSyncCode('')).toBe(false);
  });

  it('spots a digit anywhere in the code', () => {
    expect(syncCodeHasDigits('A1')).toBe(true);
    expect(syncCodeHasDigits('ABCDE9')).toBe(true);
    expect(syncCodeHasDigits('ABC')).toBe(false);
    expect(syncCodeHasDigits('')).toBe(false);
  });
});
