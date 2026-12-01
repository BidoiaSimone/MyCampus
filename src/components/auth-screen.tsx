import { Typography } from 'panelui-native/components/typography';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/theme';

type AuthScreenProps = {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  /** Sotto il modulo: un link all'altra schermata (es. "Hai già un account?"). */
  footer?: ReactNode;
};

/** Impaginazione comune di accesso, registrazione e conferma email. */
export function AuthScreen({ title, subtitle, children, footer }: AuthScreenProps) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.lg }]}>
      <View className="gap-2">
        <Typography type="h2" accessibilityRole="header">
          {title}
        </Typography>
        {subtitle ? (
          <Typography type="lead" className="text-muted-foreground">
            {subtitle}
          </Typography>
        ) : null}
      </View>

      <View className="gap-4">{children}</View>

      {footer ? <View className="mt-auto items-center pt-4">{footer}</View> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    gap: Spacing.xl,
  },
});
