import {
  DEFAULT_SEARCH_TYPE,
  DEFAULT_SEARCH_SOURCE,
  DEFAULT_SEARCH_WRITER,
  DEFAULT_SEARCH_RAAG,
} from '../../constants';

import { unicode } from 'anvaad-js';
import { objectToQueryParams } from '../misc';
import { ROUTES } from '@/routes';
interface IToSearchURLArguments {
  query: string;
  type?: number;
  source?: string;
  writer?: string;
  raag?: string;
  offset?: string | number;
  isGurmukhi?: boolean;
  autoDetectGurmukhi?: boolean;
}

export const toSearchURL = ({
  query: q,
  type = DEFAULT_SEARCH_TYPE,
  source = DEFAULT_SEARCH_SOURCE,
  writer = DEFAULT_SEARCH_WRITER,
  raag = DEFAULT_SEARCH_RAAG,
  offset = '',
  autoDetectGurmukhi,
}: IToSearchURLArguments) => {
  const params: Record<string, string | number> = {
    // Normalize to the ASCII (Gurbani font) encoding: the search page reads
    // `q` straight off the URL and forwards it to the API.
    q: unicode(q, true),
    type,
    source,
    writer,
    raag,
    offset,
  };

  // Add autoDetectGurmukhi parameter if it's defined and true
  if (autoDetectGurmukhi) {
    params.autoDetectGurmukhi = 'true';
  }

  return `${ROUTES.SEARCH}?${objectToQueryParams(params)}`;
};
