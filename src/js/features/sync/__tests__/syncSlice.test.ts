import reducer, {
  setSyncNamespace,
  setSyncPaused,
  requestSyncDisconnect,
  clearSyncDisconnect,
  resetSync,
  type SyncState,
} from '../syncSlice';

const empty: SyncState = {
  namespaceString: '',
  isPaused: false,
  disconnectRequested: false,
};

describe('syncSlice', () => {
  it('returns the initial state for an unknown action', () => {
    expect(reducer(undefined, { type: '@@INIT' })).toEqual(empty);
  });

  it('setSyncNamespace stores the namespace', () => {
    const next = reducer(empty, setSyncNamespace('ABC-DEF'));
    expect(next.namespaceString).toBe('ABC-DEF');
  });

  it('requestSyncDisconnect flips the flag, clearSyncDisconnect resets it', () => {
    const requested = reducer(empty, requestSyncDisconnect());
    expect(requested.disconnectRequested).toBe(true);
    const cleared = reducer(requested, clearSyncDisconnect());
    expect(cleared.disconnectRequested).toBe(false);
  });

  it('setSyncPaused toggles the pause flag', () => {
    const paused = reducer(empty, setSyncPaused(true));
    expect(paused.isPaused).toBe(true);
    const resumed = reducer(paused, setSyncPaused(false));
    expect(resumed.isPaused).toBe(false);
  });

  it('resetSync wipes namespace, pause flag, and disconnect flag together', () => {
    const dirty: SyncState = {
      namespaceString: 'X',
      isPaused: true,
      disconnectRequested: true,
    };
    expect(reducer(dirty, resetSync())).toEqual(empty);
  });
});
