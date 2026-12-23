import { create } from 'zustand';

import { isExpired, readAccessTokenClaims } from '@/features/auth/token-claims';
import { deleteSecure, readSecure, writeSecure } from '@/utils/secure-storage';

const SESSION_KEY = 'homemate.session.v1';

export type SessionStatus = 'loading' | 'signedOut' | 'signedIn';

interface SessionState {
  status: SessionStatus;
  accessToken: string | null;
  subject: string | null;
  expiresAt: number | null;
  /** Loads a stored session at app start; expired or malformed sessions are discarded. */
  restore: () => Promise<void>;
  /** Stores a verified-shape access token (Cognito tokens in Step 8/10; dev tokens until then). */
  signIn: (accessToken: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** The current token, or null (and sign-out) when it has expired. */
  currentToken: () => string | null;
}

const signedOut = { status: 'signedOut' as const, accessToken: null, subject: null, expiresAt: null };

export const useSessionStore = create<SessionState>()((set, get) => ({
  status: 'loading',
  accessToken: null,
  subject: null,
  expiresAt: null,

  restore: async () => {
    let stored: string | null = null;
    try {
      stored = await readSecure(SESSION_KEY);
    } catch {
      stored = null;
    }
    const claims = stored ? readAccessTokenClaims(stored) : null;
    if (!stored || !claims || isExpired(claims)) {
      if (stored) {
        await deleteSecure(SESSION_KEY).catch(() => undefined);
      }
      set(signedOut);
      return;
    }
    set({ status: 'signedIn', accessToken: stored, subject: claims.sub, expiresAt: claims.exp });
  },

  signIn: async (accessToken) => {
    const claims = readAccessTokenClaims(accessToken);
    if (!claims || claims.tokenUse !== 'access' || isExpired(claims)) {
      throw new Error('The access token is not valid.');
    }
    await writeSecure(SESSION_KEY, accessToken);
    set({ status: 'signedIn', accessToken, subject: claims.sub, expiresAt: claims.exp });
  },

  signOut: async () => {
    set(signedOut);
    await deleteSecure(SESSION_KEY).catch(() => undefined);
  },

  currentToken: () => {
    const { accessToken, expiresAt } = get();
    if (!accessToken || expiresAt === null) {
      return null;
    }
    if (isExpired({ exp: expiresAt })) {
      void get().signOut();
      return null;
    }
    return accessToken;
  },
}));
