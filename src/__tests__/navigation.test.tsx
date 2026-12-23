import * as SecureStore from 'expo-secure-store';
import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { useSessionStore } from '@/store/session-store';
import { fakeAccessToken } from '@/test-utils/tokens';

// Rendering the real route tree is slow on a cold Jest run.
jest.setTimeout(30_000);
const WAIT = { timeout: 10_000 };

const resetKeystore = (SecureStore as unknown as { __reset: () => void }).__reset;

beforeEach(() => {
  resetKeystore();
  useSessionStore.setState({ status: 'loading', accessToken: null, subject: null, expiresAt: null });
});

describe('app navigation (real routes in src/app)', () => {
  it('shows the welcome screen when signed out', async () => {
    await renderRouter('./src/app');
    expect(await screen.findByText('Your home. Your AI. Your peace of mind.', {}, WAIT)).toBeVisible();
    expect(screen).toHavePathname('/welcome');
  });

  it('blocks deep links into the app when signed out', async () => {
    await renderRouter('./src/app', { initialUrl: '/expenses' });
    expect(await screen.findByText('Get started', {}, WAIT)).toBeVisible();
    expect(screen.queryByText('Monthly and yearly totals, spending by category and your home expense history.')).toBeNull();
  });

  it('opens the tabs for a stored session and returns to welcome on sign-out', async () => {
    await SecureStore.setItemAsync('homemate.session.v1', fakeAccessToken());
    await renderRouter('./src/app');
    expect(await screen.findByRole('button', { name: 'Sign out' }, WAIT)).toBeVisible();
    expect(screen).toHavePathname('/');

    await userEvent.setup().press(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByText('Get started', {}, WAIT)).toBeVisible();
    expect(useSessionStore.getState().status).toBe('signedOut');
  });

  it('signs in with a development token', async () => {
    await renderRouter('./src/app', { initialUrl: '/sign-in' });
    await userEvent.setup().paste(await screen.findByLabelText('Access token', {}, WAIT), fakeAccessToken({ sub: 'dev-user-1' }));
    await userEvent.setup().press(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('button', { name: 'Sign out' }, WAIT)).toBeVisible();
    expect(useSessionStore.getState().subject).toBe('dev-user-1');
  });

  it('shows validation errors for an ID token', async () => {
    await renderRouter('./src/app', { initialUrl: '/sign-in' });
    await userEvent.setup().paste(await screen.findByLabelText('Access token', {}, WAIT), fakeAccessToken({ token_use: 'id' }));
    await userEvent.setup().press(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Use an access token, not an ID token.', {}, WAIT)).toBeVisible();
    expect(useSessionStore.getState().status).toBe('signedOut');
  });
});
