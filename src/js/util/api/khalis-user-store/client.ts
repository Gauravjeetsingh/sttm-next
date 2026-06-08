import createClient, { Middleware } from 'openapi-fetch';
import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';
import type { paths } from './types.gen';

// Bearer token read from the same localStorage key the app uses elsewhere
// (set on SSO callback by `processAuth` in Layout.tsx).
const readToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);
};

// Inject Authorization on every request when a token is present. Endpoints
// whose `security` block is empty (like /health) simply ignore the header.
const authMiddleware: Middleware = {
  async onRequest({ request }) {
    const token = readToken();
    if (token) request.headers.set('Authorization', `Bearer ${token}`);
    return request;
  },
};

// Single shared instance. Base URL comes from the build-time env, with a
// localhost fallback so dev works without an extra setup step.
export const khalisUserStore = createClient<paths>({
  baseUrl: process.env.KHALIS_USER_STORE_API || 'http://localhost:3500',
});

khalisUserStore.use(authMiddleware);
