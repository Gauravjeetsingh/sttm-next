import {
  SHORT_DOMAIN,
} from '../../constants';
import { ROUTES } from '@/routes';

import { getParameterByName } from './get-parameter-by-name';

const shortURLSource = (source: string) => {
  const urlSource = {
    'G': 'g',
    'D': 'd',
    'B': 'v',
    'S': 'gs'
  }
  return urlSource[source as keyof typeof urlSource];
}

export const shortenURL = (url: string = window.location.href) => {
  const path = window.location.pathname;
  const URL = `https://${SHORT_DOMAIN}`;

  switch (path) {
    case ROUTES.SHABAD:
      return `${URL}/s/${getParameterByName('id')}/${getParameterByName(
        'highlight'
      ) || ''}`;
    case ROUTES.ANG:
      return `${URL}/${shortURLSource(getParameterByName('source') ?? '')}/${getParameterByName('ang')}`;
    case ROUTES.HUKAMNAMA:
      return `${URL}/h`;
    default:
      return url.replace(window.location.hostname, SHORT_DOMAIN);
  }
}