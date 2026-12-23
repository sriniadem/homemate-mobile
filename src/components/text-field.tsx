import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { fonts, layout, radii, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

import { AppText } from './app-text';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
}

/** Labelled input; the error is shown as text (never colour alone) and announced to screen readers. */
export function TextField({ label, error, ...input }: TextFieldProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.container}>
      <AppText variant="secondary">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={error}
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          { color: colors.text, backgroundColor: colors.surface, borderColor: error ? colors.error : colors.border },
        ]}
        {...input}
      />
      {error ? (
        <AppText variant="caption" tone="error" accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  input: {
    minHeight: layout.minTouchTarget,
    borderWidth: 1,
    borderRadius: radii.control,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
});
