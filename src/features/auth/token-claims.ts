/**
 * Reads claims from an access token for display and expiry checks only. The app never trusts these claims for
 * authorization: the API verifies the signature, issuer, client and expiry on every request.
 */
export interface AccessTokenClaims {
  sub: string;
  exp: number;
  tokenUse?: string;
}

export function readAccessTokenClaims(token: string): AccessTokenClaims | null {
  const parts = token.split('.');
  const payloadPart = parts[1];
  if (parts.length !== 3 || payloadPart === undefined || parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) {
    return null;
  }
  try {
    const payload: unknown = JSON.parse(decodeBase64Url(payloadPart));
    if (typeof payload !== 'object' || payload === null) {
      return null;
    }
    const { sub, exp, token_use: tokenUse } = payload as Record<string, unknown>;
    if (typeof sub !== 'string' || typeof exp !== 'number') {
      return null;
    }
    return { sub, exp, tokenUse: typeof tokenUse === 'string' ? tokenUse : undefined };
  } catch {
    return null;
  }
}

export function isExpired(claims: Pick<AccessTokenClaims, 'exp'>, nowMs: number = Date.now(), skewSeconds = 30): boolean {
  return claims.exp - skewSeconds <= Math.floor(nowMs / 1000);
}

function decodeBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(segment.length / 4) * 4, '=');
  const binary = atob(base64);
  // UTF-8 decode without TextDecoder (not guaranteed in every React Native runtime).
  return decodeURIComponent(
    Array.from(binary, (char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`).join(''),
  );
}
