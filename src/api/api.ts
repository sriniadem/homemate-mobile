import { env } from '@/config/env';
import { useSessionStore } from '@/store/session-store';

import { createApiClient } from './client';

/** The app-wide API client: current session token, sign-out on 401. */
export const api = createApiClient({
  baseUrl: env.apiUrl,
  getAccessToken: () => useSessionStore.getState().currentToken(),
  onUnauthenticated: () => {
    void useSessionStore.getState().signOut();
  },
});
