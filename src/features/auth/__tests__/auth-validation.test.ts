import { base64Url, fakeAccessToken } from '@/test-utils/tokens';

import { devTokenSchema } from '../dev-token-schema';
import { isExpired, readAccessTokenClaims } from '../token-claims';

describe('readAccessTokenClaims', () => {
  it('reads sub, exp and token_use, including non-ASCII claims', () => {
    const claims = readAccessTokenClaims(fakeAccessToken({ sub: 'josé-ñ', exp: 2_000_000_000 }));
    expect(claims).toEqual({ sub: 'josé-ñ', exp: 2_000_000_000, tokenUse: 'access' });
  });

  it.each(['', 'abc', 'a.b', 'a.b.c.d', 'a.%%%.c', `x.${base64Url('not json')}.y`])(
    'rejects malformed token %p',
    (token) => {
      expect(readAccessTokenClaims(token)).toBeNull();
    },
  );

  it('rejects tokens without sub or exp', () => {
    expect(readAccessTokenClaims(fakeAccessToken({ sub: undefined }))).toBeNull();
    expect(readAccessTokenClaims(fakeAccessToken({ exp: 'soon' }))).toBeNull();
  });

  it('treats tokens within the clock skew as expired', () => {
    const now = 1_000_000_000_000;
    expect(isExpired({ exp: now / 1000 + 10 }, now)).toBe(true);
    expect(isExpired({ exp: now / 1000 + 120 }, now)).toBe(false);
  });
});

describe('devTokenSchema', () => {
  const message = (token: string) => {
    const result = devTokenSchema.safeParse({ token });
    return result.success ? null : result.error.issues[0]?.message;
  };

  it('accepts a valid access token and trims whitespace', () => {
    const token = fakeAccessToken();
    const result = devTokenSchema.safeParse({ token: `  ${token}\n` });
    expect(result.success && result.data.token).toBe(token);
  });

  it('explains what is wrong', () => {
    expect(message('')).toBe('Paste an access token.');
    expect(message('nope')).toBe('This is not a valid access token.');
    expect(message(fakeAccessToken({ token_use: 'id' }))).toBe('Use an access token, not an ID token.');
    expect(message(fakeAccessToken({ exp: 1 }))).toBe('This token has expired. Mint a new one.');
  });
});
