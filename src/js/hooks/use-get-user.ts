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
    queryFn: () =>
      apiClient(`${process.env.SP_API}/user`, {
        token: window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN),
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
