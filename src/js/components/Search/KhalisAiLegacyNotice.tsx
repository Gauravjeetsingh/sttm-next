import React from 'react';

import { useGetUser } from '@/hooks/use-get-user';
import { useUserRole, servesNewAi } from '@/hooks/use-user-role';
import type { IUser } from '@/types/user';

// Tells the reader which AI is actually answering them. Shown whenever the
// legacy backend is serving — i.e. they're logged out, or logged in without the
// invite-only tester role (see servesNewAi, the same predicate the turn router
// uses). Hidden for testers, and while a logged-in user's role is still in
// flight, so it never flashes before we know which backend they'll get.
export const KhalisAiLegacyNotice: React.FC = () => {
  const { user } = useGetUser<IUser>();
  const { isTester, resolved } = useUserRole();

  if (!resolved || servesNewAi(!!user, isTester)) return null;

  return (
    <p className="khalis-ai-chat__legacy-notice" role="status">
      The newer Khalis AI is invite only — this is the legacy AI chat.
    </p>
  );
};
