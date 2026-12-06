import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MAX_CONTENT_WIDTH, SCREEN_PADDING, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export interface ScreenProps {
  children: ReactNode;
  /** Rendered above the scroll view (not scrolled). */
  header?: ReactNode;
  /** Rendered below the scroll view, e.g. a sticky action bar. */
  footer?: ReactNode;
  scroll?: boolean;
  topInset?: boolean;
  bottomInset?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

export function Screen({
  children,
  header,
  footer,
  scroll = true,
  topInset = true,
  bottomInset = false,
  contentStyle,
}: ScreenProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const content = [styles.content, bottomInset && { paddingBottom: insets.bottom + spacing.xxl }, contentStyle];

  return (
    <View style={[styles.root, { backgroundColor: colors.background, paddingTop: topInset ? insets.top : 0 }]}>
      {header}
      {scroll ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={content}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, content]}>{children}</View>
      )}
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  content: {
    padding: SCREEN_PADDING,
    paddingBottom: spacing.xxxl * 2,
    gap: spacing.lg,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
  },
});
