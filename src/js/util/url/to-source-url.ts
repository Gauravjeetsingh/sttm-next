import { ROUTES } from '@/routes';
import { toAngURL } from './to-ang-url';

// Index page of each source that has one (/index/<slug>), keyed by BaniDB
// source id.
const SOURCE_INDEX_SLUGS: Record<string, string> = {
  G: 'sri-guru-granth-sahib',
  D: 'sri-dasam-granth-sahib',
  B: 'bhai-gurdas-vaaran',
  N: 'bhai-nand-lal-vaaran',
  A: 'amrit-keertan',
};

/**
 * Where a source's name links to: its index page, or its first ang for
 * sources without an index.
 */
export const toSourceURL = (source: string) => {
  const slug = SOURCE_INDEX_SLUGS[source];
  return slug ? `${ROUTES.BANI_INDEX}/${slug}` : toAngURL({ ang: 1, source });
};
