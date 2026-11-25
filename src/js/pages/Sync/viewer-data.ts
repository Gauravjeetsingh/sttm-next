import { SYNC_TYPES } from '../../constants';

type SyncData = Record<string, unknown>;

const SHOWN_TYPES: unknown[] = Object.values(SYNC_TYPES);
const CONTROLLER_HOST = 'sttm-web';

/**
 * What a Sangat Sync viewer should show after `message`, given what it shows
 * now, or null when the message changes nothing for a viewer.
 *
 * Everyone on a session gets every message. The desktop names what it
 * presents by `id` and `highlight`. A Bani Controller's requests name it by
 * `shabadId` / `baniId` / `ceremonyId` and `verseId`, and the desktop doesn't
 * always repeat them, so they are read here too. PIN checks, settings and
 * text slides are not for viewers.
 */
export const viewerData = (shown: SyncData, message: SyncData): SyncData | null => {
  const { type } = message;
  if (!SHOWN_TYPES.includes(type)) return null;
  if (message.host !== CONTROLLER_HOST) return message.id == null ? null : message;

  const id = message[`${type}Id`];
  if (id == null) return null;
  const requested = { type, id, highlight: message.verseId };
  // A controller doesn't say which bani length the desktop uses, so what is
  // already known about the item on screen is kept.
  return shown.type === type && shown.id === id ? { ...shown, ...requested } : requested;
};
