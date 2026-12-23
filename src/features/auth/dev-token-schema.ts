import { z } from 'zod';

import { isExpired, readAccessTokenClaims } from './token-claims';

/**
 * Form schema for the development sign-in: a token from `node scripts/mint-dev-token.mjs` in homemate-backend.
 * Only shape, token type and expiry are checked here; the API verifies the signature.
 */
export const devTokenSchema = z.object({
  token: z
    .string()
    .trim()
    .min(1, { error: 'Paste an access token.' })
    .superRefine((value, ctx) => {
      if (value.length === 0) {
        return;
      }
      const claims = readAccessTokenClaims(value);
      if (!claims) {
        ctx.addIssue({ code: 'custom', message: 'This is not a valid access token.' });
      } else if (claims.tokenUse !== 'access') {
        ctx.addIssue({ code: 'custom', message: 'Use an access token, not an ID token.' });
      } else if (isExpired(claims)) {
        ctx.addIssue({ code: 'custom', message: 'This token has expired. Mint a new one.' });
      }
    }),
});

export type DevTokenForm = z.infer<typeof devTokenSchema>;
