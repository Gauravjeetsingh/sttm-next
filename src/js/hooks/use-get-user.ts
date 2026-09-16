import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';
import { apiClient } from '@/util/api-client';
import { getQueryParams } from '@/util';
import { useQuery } from 'react-query';

export const useGetUser = <D>() => {
  const { token } = getQueryParams();
  const userToken =
    window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN) || token;

  const { data: user, isLoading } = useQuery<D>({
    queryKey: 'favourite-shabads',
    // Authenticate with the same token `enabled` gates on. On an SSO return the
    // token first arrives as a `?token=` query param; Layout.processAuth writes
    // it to localStorage in componentDidMount, but this query can fire first —
    // reading only localStorage would then send an unauthenticated /user call,
    // 401, and (below) wipe the token, so login-driven sync never runs. Prefer
    // localStorage, fall back to the query-param token.
    queryFn: () =>
      apiClient(`${process.env.SP_API}/user`, {
        token: userToken,
      }),
    onError: (e: unknown) => {
      // eslint-disable-next-line no-console
      console.log('Error: ' + (e instanceof Error ? e.message : String(e)));
      localStorage.removeItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);
    },
    enabled: !!userToken,
  });

  return { user, isLoading };
};
