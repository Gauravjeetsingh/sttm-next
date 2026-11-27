import { ViewerShortcuts, ViewerShortcutHanders } from '../Shortcuts';

const mockDispatch = jest.fn();
jest.mock('../features/store', () => ({
  __esModule: true,
  default: {
    getState: () => ({ fullScreenMode: false }),
    dispatch: (action: unknown) => mockDispatch(action),
  },
}));

const mockToggleFullScreen = jest.fn();
jest.mock('../util', () => ({
  selectItemInArray: jest.fn(),
  toggleFullScreenMode: (on: boolean) => mockToggleFullScreen(on),
}));

const keydown = (init: KeyboardEventInit) => new KeyboardEvent('keydown', { key: 'F', shiftKey: true, ...init });

describe('full screen shortcut', () => {
  beforeEach(() => jest.clearAllMocks());

  it('is Shift+F, leaving Cmd/Ctrl+F to the browser’s Find', () => {
    expect(ViewerShortcuts.toggleFullScreenMode).toEqual(['shift+f']);
  });

  it('enters full screen on Shift+F', () => {
    ViewerShortcutHanders.toggleFullScreenMode(keydown({}));
    expect(mockDispatch).toHaveBeenCalledWith({ type: 'SET_FULLSCREEN_MODE', payload: true });
    expect(mockToggleFullScreen).toHaveBeenCalledWith(true);
  });

  it.each([{ metaKey: true }, { ctrlKey: true }, { altKey: true }])(
    'ignores the key with a browser modifier held (%o)',
    (modifier) => {
      ViewerShortcutHanders.toggleFullScreenMode(keydown(modifier));
      expect(mockDispatch).not.toHaveBeenCalled();
      expect(mockToggleFullScreen).not.toHaveBeenCalled();
    },
  );
});
