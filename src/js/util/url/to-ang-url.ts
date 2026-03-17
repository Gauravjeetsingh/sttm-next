import { objectToQueryParams } from "../misc";
import { ROUTES } from '@/routes';

interface IToAngURLArguments {
  ang: number,
  source: string,
  highlight?: string | number
}

export const toAngURL = ({ ang, source, highlight }: IToAngURLArguments) =>
  `${ROUTES.ANG}?${objectToQueryParams({
    ang,
    source,
    highlight,
  })}`;
