import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { layout, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/use-theme';

interface ScreenProps extends PropsWithChildren {
  /** Safe-area edges to pad; tab screens omit 'bottom' because the tab bar handles it. */
  edges?: Edge[];
  centered?: boolean;
}

/** Screen container: safe areas, 20 dp horizontal padding, keyboard avoidance and scrolling. */
export function Screen({ children, edges = ['top', 'bottom'], centered = false }: ScreenProps) {
  const { colors } = useTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.flex, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, centered && styles.centered]}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: layout.screenPadding, paddingVertical: spacing.xxl, gap: spacing.lg },
  centered: { justifyContent: 'center' },
});
