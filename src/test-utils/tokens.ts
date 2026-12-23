/** base64url of a UTF-8 string, without Node's Buffer (keeps Node types out of the app's type environment). */
export function base64Url(text: string): string {
  const binary = encodeURIComponent(text).replace(/%([0-9A-F]{2})/g, (_, hex: string) =>
    String.fromCharCode(Number.parseInt(hex, 16)),
  );
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Builds an unsigned token with the given claims. The app never verifies signatures; the API does. */
export function fakeAccessToken(claims: Record<string, unknown> = {}): string {
  const payload = {
    sub: 'test-user',
    token_use: 'access',
    exp: Math.floor(Date.now() / 1000) + 3600,
    ...claims,
  };
  return `${base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${base64Url(JSON.stringify(payload))}.c2lnbmF0dXJl`;
}
