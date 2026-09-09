// Zero-dependency environment validation + `.env.example` generation.
//
// Framework-agnostic and dependency-free, so it can be copied verbatim into any
// project (Next.js, NestJS, plain Node). Each project defines its own schema
// (see env.schema.mts) and a thin CLI wrapper that loads the env files, then
// calls validateEnv() / renderEnvExample().
//
// Run the scripts with Node's native TS support:
//   node --experimental-strip-types scripts/validate-env.mts

export type EnvType = 'string' | 'url' | 'bool' | 'int' | 'port' | 'enum';

export interface EnvSpec {
  type: EnvType;
  desc?: string;
  example?: string;
  /** Allowed values for type 'enum'. */
  choices?: string[];
  /** Value used in EVERY environment when unset → the var is optional. */
  default?: string | number | boolean;
  /** Value used ONLY when mode !== 'production' → the var is REQUIRED in production. */
  devDefault?: string;
  /** Like devDefault, but instead of hard-failing in production it is used and a
   *  WARNING is emitted (for hardening secrets that must not silently take prod down). */
  insecureDevDefault?: string;
  /** true → never print the value in .env.example (blank instead). */
  secret?: boolean;
  /** true → inline into the client bundle via next.config's `env` (see inlineEnv).
   *  Ignored for secrets — they must never reach the browser. */
  inline?: boolean;
}

export type EnvSchema = Record<string, EnvSpec>;

export type EnvValue = string | number | boolean;

export interface EnvProblem {
  key: string;
  message: string;
}

export interface ValidateResult {
  env: Record<string, EnvValue>;
  errors: EnvProblem[];
  warnings: EnvProblem[];
  isProd: boolean;
}

const BOOL_TRUE = new Set(['true', '1', 't', 'yes', 'y', 'on']);
const BOOL_FALSE = new Set(['false', '0', 'f', 'no', 'n', 'off']);

// Parse/validate a present raw string against a type.
export function parseValue(
  type: EnvType,
  raw: string,
  choices?: string[],
): { value: EnvValue } | { error: string } {
  const v = String(raw).trim();
  switch (type) {
    case 'string':
      return { value: v };
    case 'url':
      try {
        // eslint-disable-next-line no-new
        new URL(v);
        return { value: v };
      } catch {
        return { error: `must be a valid URL (got "${v}")` };
      }
    case 'bool': {
      const l = v.toLowerCase();
      if (BOOL_TRUE.has(l)) return { value: true };
      if (BOOL_FALSE.has(l)) return { value: false };
      return { error: `must be a boolean (true/false), got "${v}"` };
    }
    case 'int':
    case 'port': {
      if (!/^-?\d+$/.test(v)) return { error: `must be an integer, got "${v}"` };
      const n = Number(v);
      if (type === 'port' && (n < 1 || n > 65535))
        return { error: `must be a port 1–65535, got "${v}"` };
      return { value: n };
    }
    case 'enum':
      if (!choices || !choices.includes(v))
        return { error: `must be one of: ${(choices ?? []).join(', ')} (got "${v}")` };
      return { value: v };
    default:
      return { error: `unknown spec type "${type as string}"` };
  }
}

// Validate rawEnv against schema. Collects ALL problems (never throws) so a
// caller can print the full list at once.
export function validateEnv(
  schema: EnvSchema,
  rawEnv: Record<string, string | undefined>,
  opts: { mode?: string } = {},
): ValidateResult {
  const resolvedMode = opts.mode ?? rawEnv.NODE_ENV ?? 'development';
  const isProd = resolvedMode === 'production';
  const env: Record<string, EnvValue> = {};
  const errors: EnvProblem[] = [];
  const warnings: EnvProblem[] = [];

  for (const [key, spec] of Object.entries(schema)) {
    const rawPresent = rawEnv[key] !== undefined && rawEnv[key] !== '';
    let raw = rawEnv[key] as string | undefined;

    if (!rawPresent) {
      if (spec.default !== undefined) {
        env[key] = spec.default; // trusted, already typed
        continue;
      }
      if (spec.insecureDevDefault !== undefined) {
        if (isProd)
          warnings.push({
            key,
            message: 'not set — using an insecure fallback. Set a real value in production.',
          });
        raw = spec.insecureDevDefault;
      } else if (spec.devDefault !== undefined) {
        if (isProd) {
          errors.push({ key, message: 'required in production but not set' });
          continue;
        }
        raw = spec.devDefault;
      } else {
        errors.push({ key, message: 'required but not set' });
        continue;
      }
    }

    const result = parseValue(spec.type, raw as string, spec.choices);
    if ('error' in result) errors.push({ key, message: result.error });
    else env[key] = result.value;
  }

  return { env, errors, warnings, isProd };
}

// Short required/optional marker shown at the end of each comment line.
function marker(spec: EnvSpec): string {
  if (spec.default !== undefined) return 'optional';
  if (spec.insecureDevDefault !== undefined) return 'recommended in prod';
  if (spec.devDefault !== undefined) return 'required in prod';
  return 'required';
}

// Placeholder / default value shown after KEY=.
function sampleValue(key: string, spec: EnvSpec): string {
  if (spec.type === 'enum' && spec.choices) return `<${spec.choices.join(' | ')}>`;
  if (spec.secret) return '';
  if (spec.default !== undefined) return String(spec.default);
  if (spec.devDefault !== undefined) return String(spec.devDefault);
  return `<${key}>`;
}

// Which section a variable belongs to.
function bucket(spec: EnvSpec): 'required' | 'prodRequired' | 'recommended' | 'optional' {
  if (spec.default !== undefined) return 'optional';
  if (spec.insecureDevDefault !== undefined) return 'recommended';
  if (spec.devDefault !== undefined) return 'prodRequired';
  return 'required';
}

// A compact per-variable status report, shown at startup (dev / build / start)
// so you can see at a glance what's set vs. using a default vs. missing.
export function renderReport(
  schema: EnvSchema,
  rawEnv: Record<string, string | undefined>,
  opts: { mode?: string } = {},
): string {
  const mode = opts.mode ?? rawEnv.NODE_ENV ?? 'development';
  const needed: [string, EnvSpec][] = [];
  const optional: [string, boolean][] = [];
  for (const [key, spec] of Object.entries(schema)) {
    const set = rawEnv[key] !== undefined && rawEnv[key] !== '';
    if (bucket(spec) === 'optional') optional.push([key, set]);
    else needed.push([key, spec]);
  }

  const lines: string[] = [`Environment: ${mode}`];
  if (needed.length) {
    lines.push(`  Required / recommended (${needed.length}):`);
    for (const [key, spec] of needed) {
      const set = rawEnv[key] !== undefined && rawEnv[key] !== '';
      const icon = set ? '✓' : bucket(spec) === 'recommended' ? '⚠' : '✗';
      const note = set ? '' : bucket(spec) === 'recommended' ? '  (unset — insecure default)' : '  (MISSING)';
      lines.push(`    ${icon} ${key}${note}`);
    }
  }
  if (optional.length) {
    const overridden = optional.filter(([, s]) => s).map(([k]) => k);
    const tail = overridden.length ? ` (${overridden.join(', ')})` : '';
    lines.push(
      `  Optional (${optional.length}): ${overridden.length} overridden${tail}, ${optional.length - overridden.length} using defaults`,
    );
  }
  return lines.join('\n');
}

// Build the map of variables to inline into the client bundle (next.config `env`).
// SECURITY: only vars explicitly flagged `inline: true`, and NEVER secrets. A
// secret flagged inline is a mistake that must fail the build loudly rather than
// leak into the browser. Anything not flagged stays server-only (runtime env).
export function inlineEnv(
  schema: EnvSchema,
  rawEnv: Record<string, string | undefined>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, spec] of Object.entries(schema)) {
    if (spec.secret && spec.inline) {
      throw new Error(
        `env-kit: "${key}" is marked both secret and inline — a secret must never be inlined into the client bundle.`,
      );
    }
    if (!spec.inline) continue;
    const raw = rawEnv[key];
    out[key] =
      raw !== undefined && raw !== ''
        ? raw
        : spec.default !== undefined
          ? String(spec.default)
          : spec.devDefault !== undefined
            ? String(spec.devDefault)
            : '';
  }
  return out;
}

// Render a compact, documented `.env.example` from the schema, GROUPED into a
// required section and an optional section (each var: one comment line with the
// marker at the end, then KEY=value). Generated from the specs, so it never
// drifts from what's validated.
export function renderEnvExample(schema: EnvSchema, opts: { title?: string } = {}): string {
  const groups: Record<string, [string, EnvSpec][]> = {
    required: [],
    prodRequired: [],
    recommended: [],
    optional: [],
  };
  for (const entry of Object.entries(schema)) groups[bucket(entry[1])].push(entry);

  const sections: [string, string, [string, EnvSpec][]][] = [
    ['REQUIRED', 'the app / feature will not start without these', groups.required],
    ['REQUIRED IN PRODUCTION', 'a local default is used in dev, but they must be set in prod', groups.prodRequired],
    ['RECOMMENDED IN PRODUCTION', 'work without them, but you should set them in prod (warns if unset)', groups.recommended],
    ['OPTIONAL', 'safe defaults shown below — override only if you need to', groups.optional],
  ];

  const out: string[] = [];
  out.push(
    `# ${opts.title ? opts.title + ' — ' : ''}copy to .env and fill in. Auto-generated by \`npm run env:example\` — do not edit.`,
  );

  for (const [heading, note, entries] of sections) {
    if (entries.length === 0) continue;
    out.push('');
    out.push(`# ===== ${heading} (${entries.length}) — ${note} =====`);
    out.push('');
    for (const [key, spec] of entries) {
      const desc = (spec.desc ?? '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
        .join(' ');
      const ex = spec.example ? ` (e.g. ${spec.example})` : '';
      out.push(`# ${desc}${ex} [${marker(spec)}]`);
      out.push(`${key}=${sampleValue(key, spec)}`);
      out.push('');
    }
  }
  return out.join('\n').replace(/\n+$/, '\n');
}
