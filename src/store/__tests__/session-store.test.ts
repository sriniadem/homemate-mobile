import * as SecureStore from 'expo-secure-store';

import { fakeAccessToken } from '@/test-utils/tokens';

import { useSessionStore } from '../session-store';

const KEY = 'homemate.session.v1';
const resetKeystore = (SecureStore as unknown as { __reset: () => void }).__reset;

beforeEach(() => {
  resetKeystore();
  useSessionStore.setState({ status: 'loading', accessToken: null, subject: null, expiresAt: null });
});

describe('session store', () => {
  it('starts signed out when nothing is stored', async () => {
    await useSessionStore.getState().restore();
    expect(useSessionStore.getState().status).toBe('signedOut');
  });

  it('signs in, persists only in the keystore, and restores', async () => {
    const token = fakeAccessToken({ sub: 'owner-1' });
    await useSessionStore.getState().signIn(token);
    expect(await SecureStore.getItemAsync(KEY)).toBe(token);

    useSessionStore.setState({ status: 'loading', accessToken: null, subject: null, expiresAt: null });
    await useSessionStore.getState().restore();
    expect(useSessionStore.getState()).toMatchObject({ status: 'signedIn', subject: 'owner-1', accessToken: token });
  });

  it('discards an expired stored session', async () => {
    await SecureStore.setItemAsync(KEY, fakeAccessToken({ exp: 1 }));
    await useSessionStore.getState().restore();
    expect(useSessionStore.getState().status).toBe('signedOut');
    expect(await SecureStore.getItemAsync(KEY)).toBeNull();
  });

  it('refuses ID tokens and malformed tokens', async () => {
    await expect(useSessionStore.getState().signIn(fakeAccessToken({ token_use: 'id' }))).rejects.toThrow();
    await expect(useSessionStore.getState().signIn('garbage')).rejects.toThrow();
    expect(await SecureStore.getItemAsync(KEY)).toBeNull();
  });

  it('signs out and deletes the stored token', async () => {
    await useSessionStore.getState().signIn(fakeAccessToken());
    await useSessionStore.getState().signOut();
    expect(useSessionStore.getState()).toMatchObject({ status: 'signedOut', accessToken: null });
    expect(await SecureStore.getItemAsync(KEY)).toBeNull();
  });

  it('stops handing out a token once it expires', async () => {
    await useSessionStore.getState().signIn(fakeAccessToken());
    expect(useSessionStore.getState().currentToken()).not.toBeNull();
    useSessionStore.setState({ expiresAt: 1 });
    expect(useSessionStore.getState().currentToken()).toBeNull();
    expect(useSessionStore.getState().status).toBe('signedOut');
  });
});
