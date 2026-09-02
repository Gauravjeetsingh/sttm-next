import { authHeader } from '@/util/khalis-ai-api';

// Resolves whether the logged-in user is a whitelisted Khalis AI tester, via the
// khalis-user-store `GET /roles/{email}` endpoint. Used to route testers to the
// new AI and everyone else to the legacy AI.
//
// NOTE: once khalis-user-store ships the /roles endpoint in its OpenAPI spec and
// the client is regenerated (`npm run gen:user-store-types`), this can move to
// the typed `khalisUserStore.GET('/roles/{email}')` call. Kept as a plain fetch
// for now so it compiles ahead of the regen; the auth token is attached the same
// way the generated client does.

const USER_STORE = (
  process.env.KHALIS_USER_STORE_API || 'http://localhost:3500'
).replace(/\/+$/, '');

export type UserRole = 'tester' | 'user';

export async function fetchUserRole(email: string): Promise<UserRole | null> {
  if (!email) return null;
  try {
    const res = await fetch(`${USER_STORE}/roles/${encodeURIComponent(email)}`, {
      headers: { 'content-type': 'application/json', ...authHeader() },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { role?: UserRole };
    return data.role ?? null;
  } catch {
    return null;
  }
}
