import { useDispatch } from 'react-redux';
import { usePathname } from 'next/navigation';

import { getShabadId } from '@/util';
import { setGurbaniVerses, setModalOpen } from '@/features/actions';
import { useShabadContext } from './use-shabad-context';
import { useFavourite } from './use-favourite-shabads';
import { useGetUser } from './use-get-user';

// Shared "add/remove favourite" behaviour for the current shabad or bani, used
// by both the Actions panel and the ShabadActions toolbar.
//
// On a sundar-gutka bani `getShabadId(info)` is actually the baniId (from
// baniInfo.baniID) — a bani has no single shabadId, so it's favourited as a
// whole bani (direct toggle). A regular shabad opens the title-verse/comment
// modal on add and deletes by shabadId on remove.
export function useShabadFavouriteAction() {
  const dispatch = useDispatch();
  const { shabadData } = useShabadContext();
  const { user } = useGetUser();

  const pathname = usePathname();
  const isSundarGutka = !!pathname?.startsWith('/sundar-gutka/');
  const info = shabadData?.info;
  const gurbani = shabadData?.gurbani ?? [];
  const currentId = info ? Number(getShabadId(info)) : undefined;
  const shabadId = isSundarGutka ? undefined : currentId;
  const baaniId = isSundarGutka ? currentId : undefined;
  const { isFavourite, addFavourite, removeFavourite, removeFavouriteBani } =
    useFavourite(shabadId, baaniId);
  const isUserFavourite = !!user && isFavourite;

  const handleFavourite = () => {
    if (isSundarGutka) {
      // Favourite the whole bani directly (no title-verse/comment modal).
      if (!baaniId) return;
      if (isUserFavourite) removeFavouriteBani.mutate(baaniId);
      else addFavourite.mutate({ baniId: baaniId });
      return;
    }
    if (!shabadId) return;
    if (isUserFavourite) {
      removeFavourite.mutate(shabadId);
    } else {
      dispatch(setGurbaniVerses(gurbani));
      dispatch(setModalOpen('addFavoriteShabad'));
    }
  };

  return { isUserFavourite, handleFavourite };
}
