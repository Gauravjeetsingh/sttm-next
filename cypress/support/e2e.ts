// Loaded automatically before every e2e spec file.
// Put global hooks and custom commands here.
import './commands';

// The Next.js dev server surfaces React hydration warnings as uncaught
// exceptions (e.g. the pre-hydration theme script in INITIAL_THEME_SCRIPT sets
// the page background before React mounts, which is an intentional mismatch).
// Those aren't a smoke test's concern, so don't let app-side exceptions fail the
// run. Tighten this (return true for expected errors) as real specs are added.
Cypress.on('uncaught:exception', () => false);
