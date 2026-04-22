# react-router-dom Usage

38 imports remain across the codebase. Each needs to be migrated to its Next.js equivalent before the package can be removed.

## Migration Map

| react-router-dom | Next.js Equivalent | Status |
|---|---|---|
| `Link` | `next/link` | **Done** |
| `useHistory` | `useRouter` from `next/navigation` |
| `useLocation` | `usePathname` + `useSearchParams` from `next/navigation` |
| `withRouter` | `useRouter` hook (requires converting class → function component) |
| `Router` | Remove — Next.js provides routing context automatically |
| `Redirect` | `redirect()` from `next/navigation` or `next.config.js` redirects |
| `Switch` / `Route` | Next.js file-based routing (`app/` directory) |
| `RouteComponentProps` | Remove — use Next.js hook types |
| `MemoryRouter` / `StaticRouter` | Not needed in tests once migration is complete |

## Usage by API

### ~~`Link`~~ — migrated to `next/link`

### `useHistory` (9 files)

- `src/js/components/SearchAutocomplete.tsx`
- `src/js/components/ShabadContent/MultiPageBaani.js`
- `src/js/components/Modals/AskKhalisAI.tsx`
- `src/js/components/MobileNavBar.tsx`
- `src/js/pages/Ang/components/Ang.tsx`
- `src/js/components/MultipleShabadsDisplay/MultipleShabadsDisplay.tsx`
- `src/js/components/BaaniLinks/BaaniLinks.tsx`
- `src/js/components/AppSidebar.tsx`
- `src/js/components/SearchResults/AskGurbaniBotSearch.tsx`
- `src/js/pages/Home/Shortcuts.tsx`

### `useLocation` (4 files)

- `src/js/components/MobileNavBar.tsx`
- `src/js/pages/Ang/components/Ang.tsx`
- `src/js/components/AppSidebar.tsx`
- `src/js/components/SearchResults/Result.tsx`

### `withRouter` (5 files)

- `src/js/components/Meta.js`
- `src/js/components/ShabadContent/ListOfShabads.js`
- `src/js/components/ShabadContent/ShabadContent.js`
- `src/js/components/ShabadControls.js`
- `src/js/components/SehajPaathLink.js`
- `src/js/components/FootNav.js`
- `src/js/pages/Search/Layout.js`

### `Router` — bridge components (18 files)

These `Next*.tsx` wrappers provide `<Router>` context so legacy components can use `Link`, `useHistory`, etc. inside Next.js pages. They can be removed once all child components are migrated.

- `src/js/pages/Help/NextHelp.tsx`
- `src/js/pages/FavouriteShabads/NextFavouriteShabads.tsx`
- `src/js/pages/Ang/NextAng.tsx`
- `src/js/pages/AmritKeertanIndex/NextAmritKeertanIndex.tsx`
- `src/js/pages/BhaiNandLalVaaranIndex/NextBhaiNandLalVaaranIndex.tsx`
- `src/js/pages/NotFound/NextNotFound.tsx`
- `src/js/pages/BaniIndex/NextBaniIndex.tsx`
- `src/js/pages/Hukamnama/NextHukamnama.tsx`
- `src/js/pages/AmritKeertanShabads/NextAmritKeertanShabads.tsx`
- `src/js/pages/RehatMaryadha/NextRehatMaryadha.tsx`
- `src/js/pages/About/NextAbout.tsx`
- `src/js/pages/Shabad/NextShabad.tsx`
- `src/js/pages/GranthIndex/NextGranthIndex.tsx`
- `src/js/pages/TermsOfService/NextTermsOfService.tsx`
- `src/js/pages/WebController/NextWebController.tsx`
- `src/js/pages/SundarGutka/NextSundarGutka.tsx`
- `src/js/pages/Sync/NextSync.tsx`
- `src/js/pages/Home/NextHome.tsx`
- `src/js/pages/Search/NextSearch.tsx`

### `Redirect` / `Switch` / `Route` (4 files)

- `src/js/components/ShabadContent/ShabadContent.js` — `Redirect`
- `src/js/pages/Search/Layout.js` — `Redirect`
- `src/js/pages/Hukamnama/NextHukamnama.tsx` — `Switch`, `Route`
- `src/js/pages/AmritKeertanShabads/NextAmritKeertanShabads.tsx` — `Switch`, `Route`
- `src/js/pages/SundarGutka/NextSundarGutka.tsx` — `Switch`, `Route`
- `src/js/pages/SundarGutka/index.js` — `Route`

### `RouteComponentProps` (2 files)

- `src/js/components/RenderShabads/RenderShabads.tsx`
- `src/js/pages/AmritKeertanShabads/components/AmritKeertanShabads.tsx`

### Test utilities (4 files)

- `src/js/components/__tests__/Meta.test.jsx` — `MemoryRouter`
- `src/js/components/__tests__/EnhancedGurmukhiKeyboard.test.jsx` — `StaticRouter`
- `src/js/components/__tests__/GurmukhiKeyboard.test.jsx` — `StaticRouter`
- `src/js/components/__tests__/GurmukhiKeyboardToggleButton.test.jsx` — `StaticRouter`
