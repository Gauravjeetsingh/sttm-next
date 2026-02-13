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

## Not Yet Migrated

| Route | Notes |
|-------|-------|
| `/index` | Side-effect: `updateSmartAppBannerMetaTags()` |
| `/sundar-gutka` | Side-effect: `updateSmartAppBannerMetaTags()` |
| `/hukamnama` | Reads `?date` query param |
| `/search` | Parses multiple query params, conditional redirect |
| `/ang` | Parses query params, dynamic title |
| `/shabad` | Parses query params, conditional redirect |
| `/control/:namespaceString` | Dynamic route param |
| `/amrit-keertan/shabads/:shabadId` | Dynamic route param |

## Legacy Redirects (no migration needed)

| Route | Redirects To |
|-------|-------------|
| `/random` | `/shabad?random` |
| `/search.asp` | `/` |
| `/page.asp` | Dynamic (based on query params) |
| `/rehat.asp` | External: `khalisfoundation.org/portfolio/maryada/` |
| `/tabla.asp` | External: `tabla.pro` |
