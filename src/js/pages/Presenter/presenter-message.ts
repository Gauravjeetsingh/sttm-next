import type {
  PresenterAnnouncement,
  PresenterLine,
  PresenterSlideSettings,
} from '@khalisfoundation/sikhi-ui';
import type { DesktopTheme } from './presenter-defaults';

// An embedded /presenter?embed=1 shows what the page embedding it posts:
// it posts READY once it listens, and the parent then posts the slide.

export const PRESENTER_READY = 'sttm-presenter-ready';
export const PRESENTER_SLIDE = 'sttm-presenter-slide';

export interface PresenterSlideMessage {
  type: typeof PRESENTER_SLIDE;
  line: PresenterLine | null;
  announcement: PresenterAnnouncement | null;
  settings?: PresenterSlideSettings;
  /** The desktop's theme colours; without them the page takes the site's theme. */
  theme?: DesktopTheme;
}

const isOwnMessage = (event: MessageEvent, type: string) =>
  event.origin === window.location.origin &&
  (event.data as { type?: unknown } | null)?.type === type;

export const isPresenterReady = (event: MessageEvent) => isOwnMessage(event, PRESENTER_READY);

export const isPresenterSlide = (
  event: MessageEvent,
): event is MessageEvent<PresenterSlideMessage> => isOwnMessage(event, PRESENTER_SLIDE);
