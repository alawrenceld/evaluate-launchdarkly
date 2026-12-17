// Loads the repository root's .env into process.env, wherever the process was
// started from. Import this instead of 'dotenv/config': dotenv reads .env from
// the current working directory, which broke documented invocations like
// `cd apps/support-agent && node agent.mjs` (.env lives at the repo root).
// Values already present in the environment win. No dependencies.
import { readFileSync } from 'node:fs';

const ROOT = new URL('../../', import.meta.url);

try {
  const text = readFileSync(new URL('.env', ROOT), 'utf8');
  for (const line of text.split('\n')) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m) continue;
    let value = m[2];
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(m[1] in process.env)) process.env[m[1]] = value;
  }
} catch {
  // No .env yet (pre-setup). Scripts report missing variables themselves.
}
