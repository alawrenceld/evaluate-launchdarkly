// Minimal LaunchDarkly REST API v2 client (fallback path — prefer MCP/skills for control-plane writes).
// Docs: https://launchdarkly.com/docs/api
const BASE = process.env.LD_API_BASE || 'https://app.launchdarkly.com';

export async function ld(method, path, body, { apiVersion } = {}) {
  const token = process.env.LD_API_TOKEN;
  if (!token) throw new Error('LD_API_TOKEN is not set. See docs/01-account-setup.md');
  const headers = { Authorization: token, 'Content-Type': 'application/json' };
  if (apiVersion) headers['LD-API-Version'] = apiVersion; // e.g. 'beta'
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json;
  try { json = text ? JSON.parse(text) : null; } catch { json = { raw: text }; }
  if (!res.ok) {
    const err = new Error(`LD API ${method} ${path} -> ${res.status}: ${text.slice(0, 500)}`);
    err.status = res.status;
    err.body = json;
    throw err;
  }
  return json;
}

export const get = (path, opts) => ld('GET', path, undefined, opts);
export const post = (path, body, opts) => ld('POST', path, body, opts);
export const patch = (path, body, opts) => ld('PATCH', path, body, opts);
export const del = (path, opts) => ld('DELETE', path, undefined, opts);

// Semantic patch (used by flag workflows like guarded rollouts). Pass instructions array.
export async function semanticPatch(path, environmentKey, instructions, comment) {
  const token = process.env.LD_API_TOKEN;
  const res = await fetch(`${BASE}${path}`, {
    method: 'PATCH',
    headers: {
      Authorization: token,
      'Content-Type': 'application/json; domain-model=launchdarkly.semanticpatch',
    },
    body: JSON.stringify({ environmentKey, instructions, comment }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`LD semantic patch ${path} -> ${res.status}: ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : null;
}
