// Generate (or verify) .env.example from the env schema — the single source of
// truth. The sample is never hand-maintained, so it can't drift from what the
// code validates.
//
//   npm run env:example            → write .env.example
//   npm run env:example -- --check → exit non-zero if the committed file is stale
//                                    (used in CI so the sample stays in sync)
//
// Executed with Node's native TS support (Node >=22.18 runs .mts directly).
import process from 'node:process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { schema } from '../src/config/env.schema.mts';
import { renderEnvExample } from '../src/config/env-kit.mts';

const target = fileURLToPath(new URL('../.env.example', import.meta.url));
const content = renderEnvExample(schema, { title: 'sttm-next' });

if (process.argv.includes('--check')) {
  let current = '';
  try {
    current = readFileSync(target, 'utf8');
  } catch {
    /* missing → treated as stale below */
  }
  if (current !== content) {
    console.error('✖ .env.example is out of date. Run `npm run env:example` and commit the result.');
    process.exit(1);
  }
  console.log('✓ .env.example is up to date.');
} else {
  writeFileSync(target, content);
  console.log(`Wrote ${target}`);
}
