import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { radii, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';

interface EmptyStateProps {
  title: string;
  message: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, message, icon, action }: EmptyStateProps) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {icon}
      <AppText variant="section">{title}</AppText>
      <AppText variant="secondary" tone="secondary" style={styles.message}>
        {message}
      </AppText>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.card,
    borderWidth: 1,
    padding: spacing.xxl,
    gap: spacing.md,
    alignItems: 'center',
  },
  message: { textAlign: 'center' },
});
