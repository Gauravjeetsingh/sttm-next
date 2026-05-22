import React from 'react';
import { render, fireEvent, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import ShabadAudioPlayer, { __resetSharedAudioForTests } from '../ShabadAudioPlayer';

jest.mock('@sikhi-ui/core', () => ({
  Box: ({ children, className, tabIndex, onKeyDown }: any) => (
    <div
      data-testid="box"
      className={className}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  ),
  Icon: ({ name }: any) => <span data-testid="icon" data-name={name} />,
  PrimaryButton: ({ children, onClick, 'aria-label': ariaLabel, className }: any) => (
    <button
      data-testid="primary-btn"
      aria-label={ariaLabel}
      className={className}
      onClick={onClick}
    >
      {children}
    </button>
  ),
  // Expose a scrub handle so tests can drive onChange/onChangeStart/onChangeEnd
  // without simulating pointer-down on a hidden input.
  ProgressBar: ({ value, onChange, onChangeStart, onChangeEnd, 'aria-label': ariaLabel }: any) => (
    <div data-testid="progress-bar" aria-label={ariaLabel}>
      <button
        data-testid="scrub-start"
        onClick={() => onChangeStart?.(value)}
      />
      <button
        data-testid="scrub-change"
        onClick={() => onChange?.(value + 1)}
      />
      <button
        data-testid="scrub-end"
        onClick={() => onChangeEnd?.(42)}
      />
    </div>
  ),
}));

jest.mock('@/util/analytics', () => ({
  clickEvent: jest.fn(),
  ACTIONS: {
    AUDIO_PLAY_TOGGLED: 'audio_play_toggled',
    AUDIO_SKIP: 'audio_skip',
    AUDIO_SEEKED: 'audio_seeked',
    AUDIO_KEYBOARD_SHORTCUT: 'audio_keyboard_shortcut',
  },
}));

const { clickEvent } = jest.requireMock('@/util/analytics');

const findByLabel = (label: string) =>
  screen
    .getAllByTestId('primary-btn')
    .find((b) => b.getAttribute('aria-label') === label)!;

// jsdom doesn't implement HTMLMediaElement.play/pause; stub them so calls
// don't blow up, and let us flip the paused getter per-test.
const mockAudio = (overrides: Partial<HTMLAudioElement> = {}) => {
  const play = jest.fn().mockResolvedValue(undefined);
  const pause = jest.fn();
  Object.defineProperty(HTMLMediaElement.prototype, 'play', {
    configurable: true,
    value: play,
  });
  Object.defineProperty(HTMLMediaElement.prototype, 'pause', {
    configurable: true,
    value: pause,
  });
  Object.defineProperty(HTMLMediaElement.prototype, 'paused', {
    configurable: true,
    get: () => overrides.paused ?? true,
  });
  Object.defineProperty(HTMLMediaElement.prototype, 'duration', {
    configurable: true,
    get: () => overrides.duration ?? 120,
  });
  return { play, pause };
};

describe('ShabadAudioPlayer', () => {
  beforeEach(() => {
    clickEvent.mockClear();
    __resetSharedAudioForTests();
  });

  it('renders the title, footer, and the three transport buttons', () => {
    mockAudio();
    render(
      <ShabadAudioPlayer
        src="https://example.com/a.mp3"
        title="Japji Sahib"
        footerText="Bhai Sahib Singh"
      />,
    );
    expect(screen.getByText('Japji Sahib')).toBeInTheDocument();
    expect(screen.getByText('Bhai Sahib Singh')).toBeInTheDocument();
    expect(findByLabel('Skip back 10 seconds')).toBeInTheDocument();
    expect(findByLabel('Skip forward 10 seconds')).toBeInTheDocument();
    expect(findByLabel('Play')).toBeInTheDocument();
  });

  it('emits AUDIO_PLAY_TOGGLED with play when audio is paused and the play button is clicked', () => {
    const { play } = mockAudio({ paused: true });
    render(<ShabadAudioPlayer src="x.mp3" title="x" />);
    fireEvent.click(findByLabel('Play'));
    expect(play).toHaveBeenCalled();
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'audio_play_toggled',
      label: 'play',
    });
  });

  it('emits AUDIO_PLAY_TOGGLED with pause when audio is playing and the play button is clicked', () => {
    const { pause } = mockAudio({ paused: false });
    render(<ShabadAudioPlayer src="x.mp3" title="x" />);
    // With the singleton audio reporting paused=false, the play button
    // mounts in its Pause state.
    fireEvent.click(findByLabel('Pause'));
    expect(pause).toHaveBeenCalled();
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'audio_play_toggled',
      label: 'pause',
    });
  });

  it('emits AUDIO_SKIP with back when the skip-back button is clicked', () => {
    mockAudio();
    render(<ShabadAudioPlayer src="x.mp3" title="x" />);
    fireEvent.click(findByLabel('Skip back 10 seconds'));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'audio_skip',
      label: 'back',
    });
  });

  it('emits AUDIO_SKIP with forward when the skip-forward button is clicked', () => {
    mockAudio();
    render(<ShabadAudioPlayer src="x.mp3" title="x" />);
    fireEvent.click(findByLabel('Skip forward 10 seconds'));
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'audio_skip',
      label: 'forward',
    });
  });

  it('emits AUDIO_SEEKED with the rounded value at the end of a scrub', () => {
    mockAudio();
    render(<ShabadAudioPlayer src="x.mp3" title="x" />);
    act(() => {
      fireEvent.click(screen.getByTestId('scrub-start'));
    });
    act(() => {
      fireEvent.click(screen.getByTestId('scrub-end'));
    });
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'audio_seeked',
      label: '42',
    });
  });

  it('emits AUDIO_KEYBOARD_SHORTCUT with space and triggers play on the spacebar', () => {
    const { play } = mockAudio({ paused: true });
    render(<ShabadAudioPlayer src="x.mp3" title="x" />);
    fireEvent.keyDown(screen.getByTestId('box'), { key: ' ', code: 'Space' });
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'audio_keyboard_shortcut',
      label: 'space',
    });
    expect(play).toHaveBeenCalled();
  });

  it('emits AUDIO_KEYBOARD_SHORTCUT with arrow-left on the left arrow', () => {
    mockAudio();
    render(<ShabadAudioPlayer src="x.mp3" title="x" />);
    fireEvent.keyDown(screen.getByTestId('box'), { key: 'ArrowLeft' });
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'audio_keyboard_shortcut',
      label: 'arrow-left',
    });
  });

  it('emits AUDIO_KEYBOARD_SHORTCUT with arrow-right on the right arrow', () => {
    mockAudio();
    render(<ShabadAudioPlayer src="x.mp3" title="x" />);
    fireEvent.keyDown(screen.getByTestId('box'), { key: 'ArrowRight' });
    expect(clickEvent).toHaveBeenCalledWith({
      action: 'audio_keyboard_shortcut',
      label: 'arrow-right',
    });
  });

  it('ignores other keys (no analytics, no skip)', () => {
    mockAudio();
    render(<ShabadAudioPlayer src="x.mp3" title="x" />);
    fireEvent.keyDown(screen.getByTestId('box'), { key: 'a' });
    expect(clickEvent).not.toHaveBeenCalled();
  });
});
