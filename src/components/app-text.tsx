import { Text, type TextProps } from 'react-native';

import { typography, type TypographyVariant } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

type Tone = 'default' | 'secondary' | 'primary' | 'error' | 'onPrimary';

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  tone?: Tone;
}

/** Text in the HomeMate type scale. Scales with the system font size (dynamic type). */
export function AppText({ variant = 'body', tone = 'default', style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  const color = {
    default: colors.text,
    secondary: colors.textSecondary,
    primary: colors.primary,
    error: colors.error,
    onPrimary: colors.onPrimary,
  }[tone];
  return (
    <Text
      accessibilityRole={variant === 'title' || variant === 'heading' ? 'header' : undefined}
      style={[typography[variant], { color }, style]}
      {...rest}
    />
  );
}
