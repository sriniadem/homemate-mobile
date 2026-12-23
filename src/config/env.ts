import { z } from 'zod';

/**
 * Build-time configuration. EXPO_PUBLIC_* values are inlined into the app bundle and are readable by anyone who
 * has the app, so they must never contain secrets. Each variable is referenced with dot notation so Expo can
 * inline it.
 */
const EnvSchema = z.object({
  apiUrl: z.url({ error: 'EXPO_PUBLIC_API_URL must be an absolute URL, e.g. http://localhost:8080' }),
  /**
   * dev: paste a token from the local development issuer (development builds only).
   * cognito: Cognito authorization code + PKCE (wired in Step 8/10).
   */
  authMode: z.enum(['dev', 'cognito']),
});

export type Env = z.infer<typeof EnvSchema>;

export function parseEnv(raw: { apiUrl?: string; authMode?: string }): Env {
  const result = EnvSchema.safeParse({
    apiUrl: raw.apiUrl?.replace(/\/+$/, ''),
    authMode: raw.authMode ?? 'cognito',
  });
  if (!result.success) {
    throw new Error(`Invalid app configuration: ${result.error.issues.map((i) => i.message).join('; ')}`);
  }
  return result.data;
}

export const env: Env = parseEnv({
  apiUrl: process.env.EXPO_PUBLIC_API_URL,
  authMode: process.env.EXPO_PUBLIC_AUTH_MODE,
});

/** The development sign-in is never available in release builds, whatever the configuration says. */
export const devSignInEnabled = __DEV__ && env.authMode === 'dev';
