import { renderHook } from '@testing-library/react';

// Control the library scroll hook so we can drive the `hidden` flag directly.
jest.mock('@khalisfoundation/sikhi-ui', () => ({
  useHideOnScroll: jest.fn(() => ({ hidden: false })),
}));

import { useHideOnScroll } from '@khalisfoundation/sikhi-ui';
import { useImmersiveReading } from '../use-immersive-reading';

const mockedUseHideOnScroll = useHideOnScroll as jest.MockedFunction<
  typeof useHideOnScroll
>;

const hasClass = (name: string) => document.body.classList.contains(name);

describe('useImmersiveReading', () => {
  beforeEach(() => {
    mockedUseHideOnScroll.mockReturnValue({ hidden: false });
    document.body.className = '';
  });

  it('adds the immersive-reading class when enabled', () => {
    renderHook(() => useImmersiveReading(true));
    expect(hasClass('immersive-reading')).toBe(true);
  });

  it('does not add the immersive-reading class when disabled', () => {
    renderHook(() => useImmersiveReading(false));
    expect(hasClass('immersive-reading')).toBe(false);
  });

  it('adds immersive-chrome-hidden when enabled and the scroll hook reports hidden', () => {
    mockedUseHideOnScroll.mockReturnValue({ hidden: true });
    renderHook(() => useImmersiveReading(true));
    expect(hasClass('immersive-reading')).toBe(true);
    expect(hasClass('immersive-chrome-hidden')).toBe(true);
  });

  it('never adds immersive-chrome-hidden while disabled, even if hidden is true', () => {
    mockedUseHideOnScroll.mockReturnValue({ hidden: true });
    renderHook(() => useImmersiveReading(false));
    expect(hasClass('immersive-chrome-hidden')).toBe(false);
  });

  it('passes the enabled flag through to useHideOnScroll', () => {
    renderHook(() => useImmersiveReading(true));
    expect(mockedUseHideOnScroll).toHaveBeenCalledWith({ enabled: true });
  });

  it('removes both classes when toggled from enabled to disabled', () => {
    mockedUseHideOnScroll.mockReturnValue({ hidden: true });
    const { rerender } = renderHook(
      ({ enabled }) => useImmersiveReading(enabled),
      { initialProps: { enabled: true } }
    );
    expect(hasClass('immersive-reading')).toBe(true);
    expect(hasClass('immersive-chrome-hidden')).toBe(true);

    rerender({ enabled: false });
    expect(hasClass('immersive-reading')).toBe(false);
    expect(hasClass('immersive-chrome-hidden')).toBe(false);
  });

  it('cleans up both classes on unmount', () => {
    mockedUseHideOnScroll.mockReturnValue({ hidden: true });
    const { unmount } = renderHook(() => useImmersiveReading(true));
    expect(hasClass('immersive-reading')).toBe(true);

    unmount();
    expect(hasClass('immersive-reading')).toBe(false);
    expect(hasClass('immersive-chrome-hidden')).toBe(false);
  });
});
