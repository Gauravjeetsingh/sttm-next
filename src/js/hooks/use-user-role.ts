import { useQuery } from 'react-query';

import { useGetUser } from './use-get-user';
import { fetchUserRole } from '@/util/api/user-role';
import type { IUser } from '@/types/user';

// Swaps every user onto the older gurbanichatbot backend regardless of role —
// a global kill switch for the new AI (see use-khalis-ai-turn.ts).
export const USE_LEGACY_CHATBOT = process.env.USE_LEGACY_CHATBOT === 'true';

/**
 * Single source of truth for which backend answers a question: the new Khalis
 * AI is invite only, so only logged-in whitelisted testers get it. Everyone
 * else — logged out, or logged in without the role — gets the legacy chat.
 *
 * Shared by the turn router and the notice that tells the reader which AI they
 * are talking to, so the two can never disagree.
 */
export function servesNewAi(isLoggedIn: boolean, isTester: boolean): boolean {
  return !USE_LEGACY_CHATBOT && isLoggedIn && isTester;
}

/**
 * Whether the current user is a whitelisted Khalis AI tester. Drives routing:
 * logged-in testers get the new AI, everyone else the legacy AI. `resolved` is
 * true once we know the answer (immediately for logged-out users; after the
 * /roles fetch for logged-in ones) — before then, callers should default to the
 * legacy AI.
 */
export function useUserRole(): { isTester: boolean; resolved: boolean } {
  const { user } = useGetUser<IUser>();
  const email = user?.email;

  const { data, isFetched } = useQuery({
    queryKey: ['khalis-ai-user-role', email],
    queryFn: () => fetchUserRole(email as string),
    enabled: !!email,
    staleTime: 5 * 60 * 1000,
  });

  return {
    isTester: data === 'tester',
    resolved: !email || isFetched,
  };
}
