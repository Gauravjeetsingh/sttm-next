# Dead Code Cleanup

## Dead Components (zero imports)

| File | Replaced By |
|------|------------|
| `src/js/components/Autocomplete.js` | `SearchAutocomplete.tsx` |
| `src/js/components/Banner.js` | `Banner/Banner.tsx` |
| `src/js/components/checkboxes.tsx` | `Checkboxes/Checkboxes.tsx` |
| `src/js/components/Icons/Index.js` | Never used (`IndexIcon`) |
| `src/js/components/SideSearch.tsx` | `SearchSidePanel.tsx` |
| `src/js/components/RedirectExternal.tsx` | Never used |
| `src/js/components/SehajPaathLink.tsx` | Never used |
| `src/js/components/Waveform/Waveform.tsx` + `index.ts` | Never used |
| `src/js/components/Menu/UserLoginMenu.tsx` | Never used |

## Dead Utilities

| File | Reason |
|------|--------|
| `src/js/util/embed.ts` | Not in `util/index.ts` exports, never imported |
| `src/js/util/dom/make-selection.ts` | In export chain but `makeSelection()` never called |

## Build Artifacts in Git (12+ MB)

| File | Notes |
|------|-------|
| `public/assets/js/app.js` (~2.2 MB) | Old webpack bundle |
| `public/assets/js/vendor.js` (~10 MB) | Old webpack vendor bundle |

These are served by the old Express server (`server/template.js`). Remove once `npm start` switches to `next start`.

## Status

- [ ] Delete dead components
- [ ] Delete dead utilities
- [ ] Remove `make-selection.ts` export from `util/dom/index.ts`
- [ ] Remove webpack bundles from git (after Express server retirement)
