import { useQuery } from 'react-query';

import { useGetUser } from './use-get-user';
import { fetchUserRole } from '@/util/api/user-role';
import type { IUser } from '@/types/user';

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
