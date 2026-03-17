import { objectToQueryParams } from '../misc';
import { ROUTES } from '@/routes';
interface IToShabadUrlArguments {
  shabad: {
    shabadId: string | number;
    verseId: string;
  };
  q: string;
  type?: string;
  source?: string;
  autoDetectGurmukhi?: boolean;
}

export const toShabadURL = ({
  shabad: { shabadId: id, verseId: highlight },
  q,
  type = undefined,
  source = undefined,
  autoDetectGurmukhi = false,
}: IToShabadUrlArguments): string =>
  `${ROUTES.SHABAD}?${objectToQueryParams({
    id,
    q,
    type,
    source,
    highlight,
    autoDetectGurmukhi,
  })}`;
