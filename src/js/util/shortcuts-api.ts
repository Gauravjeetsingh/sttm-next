import { khalisUserStore } from '@/util/api/khalis-user-store';
import { ShortcutsState } from '@/features/shortcuts/shortcutsSlice';

// 404 = "no shortcuts saved yet for this user" → null, anything else
// surfaces as a thrown error so the caller's try/catch fires.
export async function fetchShortcuts(): Promise<ShortcutsState | null> {
  const { data, error, response } = await khalisUserStore.GET('/shortcuts');
  if (response.status === 404) return null;
  if (error || !data) {
    throw new Error(
      Array.isArray(error?.message) ? error.message.join(', ') : (error?.message as string) || 'fetchShortcuts failed',
    );
  }
  // OpenAPI `CustomShabadDto` is currently { shabadId, title } — missing
  // the `verseId` our local `CustomShabadData` carries (used to deep-link
  // a highlighted verse). Cast for now; if/when the server schema adds
  // verseId, the cast can drop.
  return {
    enabledIds: data.enabledIds,
    customShabads: data.customShabads as ShortcutsState['customShabads'],
    customBaanis: data.customBaanis,
  };
}

export async function saveShortcuts(config: ShortcutsState): Promise<void> {
  const { error } = await khalisUserStore.PUT('/shortcuts', { body: config });
  if (error) {
    throw new Error(
      Array.isArray(error.message) ? error.message.join(', ') : (error.message as string) || 'saveShortcuts failed',
    );
  }
}
