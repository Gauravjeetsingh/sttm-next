// Validate the environment before dev / build / start.
//
// Runs automatically via the predev / prebuild / prestart npm hooks, and can be
// run directly: `npm run env:check` (dev mode) or `npm run env:check -- --prod`.
// Prints EVERY problem at once, then exits non-zero so the server never starts
// with a broken/missing env.
//
// Executed with Node's native TS support (Node >=22.18 runs .mts directly).
import process from 'node:process';
import nextEnv from '@next/env'; // CommonJS module — default import, then destructure
import { schema } from '../src/config/env.schema.mts';
import { validateEnv, renderReport } from '../src/config/env-kit.mts';

const { loadEnvConfig } = nextEnv;

const prod = process.argv.includes('--prod') || process.env.NODE_ENV === 'production';
const mode = prod ? 'production' : 'development';

// Load .env files exactly as Next.js does (dev=true also loads .env.local).
loadEnvConfig(process.cwd(), !prod, { info: () => {}, error: () => {} });

// Show the env overview on every run (dev / build / start).
console.log(renderReport(schema, process.env, { mode }));

const { errors, warnings } = validateEnv(schema, process.env, { mode });

for (const w of warnings) {
  console.warn(`⚠  ${w.key}: ${w.message}`);
}

if (errors.length) {
  console.error(
    `\n✖ Environment validation failed (${mode}) — ${errors.length} problem${errors.length > 1 ? 's' : ''}:`,
  );
  for (const e of errors) {
    console.error(`   ✗ ${e.key}: ${e.message}`);
  }
  console.error('\nFix these in your .env (see .env.example), then re-run.\n');
  process.exit(1);
}

console.log(`✓ Environment OK (${mode}).`);
