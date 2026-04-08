// Auth gateway client — implements the challenge/verify flow
// against the Taostats Auth Gateway (beta-auth.taostats.io).

// In dev, requests go through the Vite proxy (see vite.config.js) which
// forwards /api/* to https://beta-auth.taostats.io. This avoids the
// Cloudflare CORS/preflight issue entirely because the browser only ever
// talks to localhost.
export const AUTH_BASE_URL = '/api';
export const CLIENT_ID = 'c663dc48-33dc-4353-9f0b-e1e4cb254d44';

export async function requestChallenge(address, scopes = []) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/challenge`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, scopes }),
  });
  if (!res.ok) throw new Error(`challenge failed: ${res.status}`);
  return res.json(); // { nonce, expires_in }
}

export async function verifySignature({ nonce, address, signature }) {
  const res = await fetch(`${AUTH_BASE_URL}/v1/auth/verify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nonce, address, signature }),
  });
  if (!res.ok) throw new Error(`verify failed: ${res.status}`);
  return res.json(); // { access_token, ... }
}
