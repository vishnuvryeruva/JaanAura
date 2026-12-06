import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  icon?: LucideIcon;
  iconRight?: LucideIcon;
  variant?: 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'ink';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function Button({
  label,
  onPress,
  icon: Icon,
  iconRight: IconRight,
  variant = 'primary',
  size = 'md',
  disabled,
  fullWidth,
  style,
  accessibilityLabel,
}: ButtonProps) {
  const { colors } = useTheme();
  const scheme = {
    primary: { bg: colors.primary, fg: colors.onPrimary },
    secondary: { bg: colors.primarySoft, fg: colors.primary },
    ghost: { bg: 'transparent', fg: colors.text },
    success: { bg: colors.success, fg: '#FFFFFF' },
    danger: { bg: colors.dangerSoft, fg: colors.danger },
    ink: { bg: colors.ink, fg: colors.onInk },
  }[variant];
  const dims = {
    sm: { height: 36, px: spacing.md, icon: 16, text: 'label' as const },
    md: { height: 48, px: spacing.lg, icon: 18, text: 'bodyStrong' as const },
    lg: { height: 56, px: spacing.xl, icon: 20, text: 'subheading' as const },
  }[size];

  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      haptic={variant === 'ghost' ? 'selection' : 'light'}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={[
        styles.base,
        {
          backgroundColor: scheme.bg,
          height: dims.height,
          paddingHorizontal: dims.px,
          alignSelf: fullWidth ? 'stretch' : 'auto',
        },
        variant === 'ghost' && { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
        style,
      ]}>
      <View style={styles.row}>
        {Icon ? <Icon size={dims.icon} color={scheme.fg} strokeWidth={2.4} /> : null}
        <AppText variant={dims.text} color={scheme.fg} numberOfLines={1}>
          {label}
        </AppText>
        {IconRight ? <IconRight size={dims.icon} color={scheme.fg} strokeWidth={2.4} /> : null}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
