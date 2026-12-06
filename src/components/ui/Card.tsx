import { StyleSheet, View, type ViewProps } from 'react-native';

import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export interface CardProps extends ViewProps {
  variant?: 'default' | 'tinted' | 'ink' | 'primary' | 'success' | 'outline';
  padded?: boolean;
}

export function Card({ variant = 'default', padded = true, style, ...rest }: CardProps) {
  const { colors, dark } = useTheme();
  const background = {
    default: colors.surface,
    tinted: colors.surfaceAlt,
    ink: colors.ink,
    primary: colors.primarySoft,
    success: colors.successSoft,
    outline: 'transparent',
  }[variant];

  return (
    <View
      {...rest}
      style={[
        styles.card,
        padded && styles.padded,
        { backgroundColor: background },
        variant === 'default' && !dark && [styles.shadow, { shadowColor: colors.shadow }],
        (variant === 'outline' || (variant === 'default' && dark)) && {
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderCurve: 'continuous',
  },
  padded: {
    padding: spacing.lg,
  },
  shadow: {
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
});
