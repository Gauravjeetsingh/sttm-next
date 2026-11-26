// "Go back to old version" should land on the same page in the old design
// (sikhitothemax.org), not its home page. Most routes exist there under the
// same path and query; the rest map to the nearest page the old site has, or
// fall back to its home page.

/** Old (pre-redesign) SikhiToTheMax web app. */
export const OLD_DESIGN_ORIGIN = 'https://sikhitothemax.org';

type PageLocation = Pick<Location, 'pathname' | 'search' | 'hash'>;

// Routes the old site serves with the same path and query string. A route
// matches itself and anything below it (`/sync` covers `/sync/ABC-DEF`).
const SHARED_ROUTES = [
  '/shabad',
  '/search',
  '/ang',
  '/hukamnama',
  '/sundar-gutka',
  '/amrit-keertan/shabads',
  '/sync',
  '/control',
  '/help',
  '/about',
  '/terms-of-service',
  '/review-shabad',
  '/user/favourite-shabads',
  '/random',
  '/page.asp',
];

// Index pages the old site has. Others (e.g. Bhai Gurdas Vaaran) go to /index.
const OLD_INDEX_PAGES = [
  'sri-guru-granth-sahib',
  'sri-dasam-granth-sahib',
  'bhai-nand-lal-vaaran',
  'amrit-keertan',
];

const isUnder = (pathname: string, route: string) =>
  pathname === route || pathname.startsWith(`${route}/`);

const shabadPath = (id: string | null) =>
  id && /^\d+$/.test(id) ? `/shabad?id=${id}` : '';

/**
 * The old design's path (with query and hash) for a page of this one, or ''
 * for its home page.
 */
export const toOldDesignPath = ({ pathname, search, hash }: PageLocation): string => {
  // `/index/...` is served from `/bani-index/...`; either spelling may show up.
  const path = (pathname.replace(/\/+$/, '') || '/').replace(/^\/bani-index(?=\/|$)/, '/index');

  if (SHARED_ROUTES.some((route) => isUnder(path, route))) {
    return `${path}${search}${hash}`;
  }

  if (isUnder(path, '/index')) {
    const page = path.split('/')[2];
    return page && OLD_INDEX_PAGES.includes(page) ? path : '/index';
  }

  // The old site has a single Rehat Maryada page, without a language segment.
  if (isUnder(path, '/rehat-maryadha')) return '/rehat-maryadha';

  // Khalis AI pages: show the Shabad they are about, when it's known.
  const explain = path.match(/^\/explain\/([^/]+)$/);
  if (explain) return shabadPath(explain[1]);
  if (isUnder(path, '/deep-dive')) {
    return shabadPath(new URLSearchParams(search).get('shabad'));
  }

  // Home, and pages the old site doesn't have (Pothi, presenter, …).
  return '';
};

/** Full URL of the given page in the old design. */
export const toOldDesignUrl = (location: PageLocation): string =>
  `${OLD_DESIGN_ORIGIN}${toOldDesignPath(location)}`;
