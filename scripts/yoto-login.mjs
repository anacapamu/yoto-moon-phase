// Prints an ACCESS_TOKEN and REFRESH_TOKEN.
// Usage: YOTO_CLIENT_ID=... npm run yoto:login

import { API_BASE, fail, postLoginForm, requireEnv } from './lib/yoto.js';

const clientId = requireEnv('YOTO_CLIENT_ID');

// Step 1: device code
const codeRes = await postLoginForm('/oauth/device/code', {
  client_id: clientId,
  scope: 'profile offline_access openid',
  audience: API_BASE,
});
if (!codeRes.ok) fail('Device code failed:', await codeRes.text());
const code = await codeRes.json();
console.log('Visit:', code.verification_uri, 'and enter code:', code.user_code);

// Step 2: poll until the login is confirmed in the browser
let token;
while (!token) {
  const res = await postLoginForm('/oauth/token', {
    grant_type: 'urn:ietf:params:oauth:grant-type:device_code',
    device_code: code.device_code,
    client_id: clientId,
    audience: API_BASE,
  });
  const body = await res.json();
  if (res.ok) {
    token = body;
  } else if (body.error === 'authorization_pending') {
    await new Promise((resolve) => setTimeout(resolve, (code.interval || 5) * 1000));
  } else {
    fail('Token poll failed:', body);
  }
}

console.log('\nACCESS_TOKEN=', token.access_token);
console.log('REFRESH_TOKEN=', token.refresh_token);
