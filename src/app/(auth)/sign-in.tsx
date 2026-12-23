import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';

import { AppText } from '@/components/app-text';
import { EmptyState } from '@/components/empty-state';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { devSignInEnabled } from '@/config/env';
import { devTokenSchema, type DevTokenForm } from '@/features/auth/dev-token-schema';
import { useSessionStore } from '@/store/session-store';

export default function SignInScreen() {
  return devSignInEnabled ? <DevSignIn /> : <ManagedSignInPending />;
}

/** Cognito authorization code + PKCE (architecture section 7) replaces this in Step 8/10. */
function ManagedSignInPending() {
  return (
    <Screen edges={['bottom']} centered>
      <EmptyState
        title="Sign-in is not available yet"
        message="Secure sign-in with your HomeMate account arrives with the next release."
      />
    </Screen>
  );
}

/**
 * Development builds only: paste a token from the local development issuer
 * (`node scripts/mint-dev-token.mjs` in homemate-backend). Never shipped in release builds (see devSignInEnabled).
 */
function DevSignIn() {
  const signIn = useSessionStore((state) => state.signIn);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DevTokenForm>({ resolver: zodResolver(devTokenSchema), defaultValues: { token: '' } });

  const onSubmit = handleSubmit(async ({ token }) => {
    setSubmitError(null);
    try {
      await signIn(token);
      // The protected-route guard in the root layout switches to the app.
    } catch {
      setSubmitError('Could not store the session on this device. Try again.');
    }
  });

  return (
    <Screen edges={['bottom']}>
      <AppText variant="heading">Development sign-in</AppText>
      <AppText variant="secondary" tone="secondary">
        Paste an access token from the local development issuer. In homemate-backend run: node
        scripts/mint-dev-token.mjs
      </AppText>
      <Controller
        control={control}
        name="token"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Access token"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            secureTextEntry
            error={errors.token?.message}
          />
        )}
      />
      {submitError ? (
        <AppText variant="secondary" tone="error" accessibilityRole="alert">
          {submitError}
        </AppText>
      ) : null}
      <PrimaryButton label="Sign in" onPress={onSubmit} loading={isSubmitting} />
    </Screen>
  );
}
