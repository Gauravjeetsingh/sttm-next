import { useQuery, useMutation, useQueryClient } from 'react-query';
import { LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN } from '@/constants';
import { showToast } from '@/util';
import { khalisUserStore } from '@/util/api/khalis-user-store';
import type { components } from '@/util/api/khalis-user-store';

type FavoriteShabad = components['schemas']['FavoriteShabad'];

function getToken() {
  return window.localStorage.getItem(LOCAL_STORAGE_KEY_FOR_SESSION_TOKEN);
}

const queryKey = () => ['favourite-shabads', getToken()];

function useFavouriteShabads(): FavoriteShabad[] {
  const { data } = useQuery({
    queryKey: queryKey(),
    queryFn: async () => {
      const { data: rows, error, response } = await khalisUserStore.GET('/favorite-shabads');
      if (response.status === 401) {
        throw new Error('Please re-authenticate.');
      }
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error, 'ERROR OBJECT..');
        return [];
      }
      return rows ?? [];
    },
  });

  return data ?? [];
}

interface CreateInput {
  shabadId: number;
  verseId?: number;
  // `comment` isn't in the OpenAPI `CreateFavoriteShabadDto` schema yet —
  // sent best-effort. When the server schema adds it, regenerate types
  // and the cast at the POST call below can drop.
  comment?: string;
}

function useCreateFavouriteShabad() {
  const queryClient = useQueryClient();
  return useMutation(
    async (input: CreateInput) => {
      const { data, error } = await khalisUserStore.POST('/favorite-shabads', {
        body: input as CreateInput & { shabadId: number },
      });
      if (error) throw error;
      return data;
    },
    {
      onMutate: (newShabad: CreateInput) => {
        const oldShabads = (queryClient.getQueryData(queryKey()) as FavoriteShabad[]) || [];
        if (oldShabads.length > 0) {
          queryClient.setQueryData(queryKey(), (current: FavoriteShabad[] | undefined) => [
            ...(current || []),
            // Optimistic placeholder; the next invalidation replaces it with the real row.
            { id: -1, userId: '', createdAt: new Date().toISOString(), verseId: null, ...newShabad } as FavoriteShabad,
          ]);
        }
        return { oldShabads };
      },
      onSuccess: () => {
        showToast('Shabad added to your favourites.', 2500, 'success');
      },
      onError: (err: any, _variables, recover) => {
        if (typeof recover === 'function') (recover as () => void)();
        const message =
          err?.statusCode === 409
            ? 'This shabad is already in your favourites.'
            : "Couldn't save favourite. Please try again.";
        showToast(message, 4000, 'error');
      },
      onSettled: () => {
        queryClient.invalidateQueries('favourite-shabads');
      },
    },
  );
}

function useRemoveFavouriteShabad() {
  const queryClient = useQueryClient();
  return useMutation(
    async (shabadId: number | string) => {
      const { error } = await khalisUserStore.DELETE('/favorite-shabads/{shabadId}', {
        params: { path: { shabadId: Number(shabadId) } },
      });
      if (error) throw error;
    },
    {
      onMutate: (shabadId: number | string) => {
        const oldShabads = (queryClient.getQueryData(queryKey()) as FavoriteShabad[]) || [];
        if (oldShabads.length > 0) {
          queryClient.setQueryData(queryKey(), (current: FavoriteShabad[] | undefined) =>
            (current || []).filter((s) => s.shabadId !== Number(shabadId)),
          );
        }
        return { oldShabads };
      },
      onSuccess: () => {
        showToast('Shabad removed from your favourites.', 2500, 'success');
      },
      onError: (err: any, _variables, recover) => {
        if (typeof recover === 'function') (recover as () => void)();
        const message =
          err?.statusCode === 404
            ? 'That shabad is no longer in your favourites.'
            : "Couldn't remove favourite. Please try again.";
        showToast(message, 4000, 'error');
      },
      onSettled: () => {
        queryClient.invalidateQueries(queryKey());
      },
    },
  );
}

export function useFavourite(shabadId?: number) {
  const favourites = useFavouriteShabads();
  const isFavourite =
    shabadId != null ? favourites.some((s) => s.shabadId === shabadId) : false;
  const addFavourite = useCreateFavouriteShabad();
  const removeFavourite = useRemoveFavouriteShabad();

  return { favourites, isFavourite, addFavourite, removeFavourite };
}
