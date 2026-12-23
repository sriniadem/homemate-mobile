import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { spacing } from '@/theme/tokens';

const BENEFITS = [
  'Keep appliances, warranties and documents in one place',
  'Turn inspection reports into a maintenance plan',
  'Ask questions about your home and get answers with sources',
];

export default function WelcomeScreen() {
  return (
    <Screen centered>
      <View style={styles.hero}>
        <AppText variant="title" tone="primary">
          HomeMate
        </AppText>
        <AppText variant="section">Your home. Your AI. Your peace of mind.</AppText>
      </View>
      <View style={styles.benefits}>
        {BENEFITS.map((benefit) => (
          <AppText key={benefit} variant="body" tone="secondary">
            {`• ${benefit}`}
          </AppText>
        ))}
      </View>
      <View style={styles.actions}>
        <PrimaryButton label="Get started" onPress={() => router.push('/sign-in')} />
        <PrimaryButton label="Sign in" variant="secondary" onPress={() => router.push('/sign-in')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.sm },
  benefits: { gap: spacing.sm, marginVertical: spacing.xxl },
  actions: { gap: spacing.md },
});
