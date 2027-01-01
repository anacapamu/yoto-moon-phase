export const API_BASE = 'https://api.yotoplay.com';
export const LOGIN_BASE = 'https://login.yotoplay.com';

export function fail(...message) {
  console.error(...message);
  process.exit(1);
}

export const optionalEnv = (name) => process.env[name]?.trim() || undefined;

export function requireEnv(name, hint) {
  return optionalEnv(name) ?? fail(`Missing ${name}${hint ? ` (${hint})` : ''}`);
}

export const requireAccessToken = () =>
  requireEnv('YOTO_ACCESS_TOKEN', 'the ACCESS_TOKEN printed by npm run yoto:login');

// Call the Yoto API and return the parsed response, or exit with the error.
export async function yotoApi(path, { token, action, headers, ...options }) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, ...headers },
  });
  const body = await res.text();
  if (!res.ok) fail(`${action} failed:`, res.status, res.statusText, `\n${body}`);
  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

export const postLoginForm = (path, fields) =>
  fetch(`${LOGIN_BASE}${path}`, { method: 'POST', body: new URLSearchParams(fields) });
