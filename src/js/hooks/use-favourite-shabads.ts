import { useQuery, useMutation, useQueryClient } from 'react-query';
import { apiClient } from '@/util/api-client';
import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';

function getToken() {
  return window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);
}

function useFavouriteShabads() {
  const { data: favouriteShabads } = useQuery({
    queryKey: ['favourite-shabads', getToken()],
    queryFn: () => {
      return apiClient(`${process.env.SP_API}/favourite-shabads`, {
        token: getToken(),
      }).then((data) => {
        return data?.favouriteShabads;
      });
    },
  });

  return favouriteShabads ?? [];
}

function useCreateFavouriteShabad() {
  const queryClient = useQueryClient();
  return useMutation(
    (data: any) => {
      return apiClient(`${process.env.SP_API}/favourite-shabads`, {
        token: getToken(),
        data,
      });
    },
    {
      onMutate: (newShabad: any) => {
        const oldShabads =
          queryClient.getQueryData(['favourite-shabads', getToken()]) || [];
        if ((oldShabads as any[]).length > 0) {
          queryClient.setQueryData(
            ['favourite-shabads', getToken()],
            (currentShabads: any) => [...(currentShabads || []), newShabad]
          );
        }

        return { oldShabads };
      },
      onError: (err, variables, recover) =>
        typeof recover === 'function' ? recover() : null,
      onSettled: () => {
        queryClient.invalidateQueries('favourite-shabads');
      },
    }
  );
}

function useRemoveFavouriteShabad() {
  const queryClient = useQueryClient();
  return useMutation(
    (shabadId: number | string) =>
      apiClient(`${process.env.SP_API}/favourite-shabads/${shabadId}`, {
        token: getToken(),
        method: 'DELETE',
      }),
    {
      onMutate: (shabadId: number | string) => {
        const oldShabads =
          queryClient.getQueryData(['favourite-shabads', getToken()]) || [];

        if ((oldShabads as any[]).length > 0) {
          queryClient.setQueryData(
            ['favourite-shabads', getToken()],
            (currentShabads: any) =>
              (currentShabads || []).filter(
                (shabad: any) => shabad.shabad_id !== Number(shabadId)
              )
          );
        }

        return { oldShabads };
      },
      onError: (_err, _variables, recover) =>
        typeof recover === 'function' ? recover() : null,
      onSettled: () => {
        queryClient.invalidateQueries(['favourite-shabads', getToken()]);
      },
    }
  );
}

export function useFavourite(shabadId?: number) {
  const favourites = useFavouriteShabads();
  const favouriteIds = favourites.map((shabad: any) => shabad.shabad_id);
  const isFavourite =
    shabadId != null
      ? !!favouriteIds.find((id: number) => id === shabadId)
      : false;
  const addFavourite = useCreateFavouriteShabad();
  const removeFavourite = useRemoveFavouriteShabad();

  return { favourites, isFavourite, addFavourite, removeFavourite };
}
