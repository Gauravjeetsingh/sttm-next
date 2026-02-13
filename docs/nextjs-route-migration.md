# Next.js Route Migration

## Migrated

| Route | Next.js Page |
|-------|-------------|
| `/` | `app/page.tsx` |
| `/about` | `app/about/page.tsx` |
| `/terms-of-service` | `app/terms-of-service/page.tsx` |
| `/help` | `app/help/page.tsx` |
| `/user/favourite-shabads` | `app/user/favourite-shabads/page.tsx` |
| `/rehat-maryadha` | `app/rehat-maryadha/page.tsx` |
| `/sync` | `app/sync/page.tsx` |
| `/index/sri-guru-granth-sahib` | `app/index/sri-guru-granth-sahib/page.tsx` |
| `/index/sri-dasam-granth-sahib` | `app/index/sri-dasam-granth-sahib/page.tsx` |
| `/index/bhai-nand-lal-vaaran` | `app/index/bhai-nand-lal-vaaran/page.tsx` |
| `/index/amrit-keertan` | `app/index/amrit-keertan/page.tsx` |
| `/search` | `app/search/page.tsx` |
| `/sundar-gutka` | `app/sundar-gutka/[...subpath]/page.tsx` |
| `/hukamnama` | `app/hukamnama/page.tsx` |
| `/ang` | `app/ang/page.tsx` |
| `/control` | `app/control/page.tsx` |
| `/control/:namespaceString` | `app/control/[namespaceString]/page.tsx` |

## Not Yet Migrated

| Route | Notes |
|-------|-------|
| `/index` | Next.js treats "index" as reserved path |
| `/shabad` | Parses query params, conditional redirect |
| `/amrit-keertan/shabads/:shabadId` | Layout receives undefined location — needs investigation |

## Legacy Redirects (migrated)

| Route | Redirects To | Method |
|-------|-------------|--------|
| `/random` | `/shabad?random` | `next.config.js` redirect |
| `/search.asp` | `/` | `next.config.js` redirect |
| `/rehat.asp` | External: `khalisfoundation.org/portfolio/maryada/` | `next.config.js` redirect |
| `/tabla.asp` | External: `tabla.pro` | `next.config.js` redirect |
| `/page.asp` | Dynamic (based on query params) | `app/page.asp/page.tsx` |
