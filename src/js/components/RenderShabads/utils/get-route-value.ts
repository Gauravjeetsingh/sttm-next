import { routes } from '../constants';
import { ROUTES } from '@/routes';

export const getRouteValue = (pathname: string) => {
  if (pathname.includes(ROUTES.SUNDAR_GUTKA)) {
    return routes.sundarGutka;
  } else if (pathname.includes(ROUTES.AMRIT_KEERTAN)) {
    return routes.amritKeertan;
  }

  return -1;
}