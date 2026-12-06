import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export interface ChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
  tone?: 'primary' | 'success' | 'ink';
  style?: StyleProp<ViewStyle>;
}

export function Chip({ label, selected, onPress, icon: Icon, tone = 'primary', style }: ChipProps) {
  const { colors } = useTheme();
  const activeBg = tone === 'success' ? colors.success : tone === 'ink' ? colors.ink : colors.primary;
  const activeFg = tone === 'ink' ? colors.onInk : '#FFFFFF';
  const fg = selected ? activeFg : colors.text;

  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? activeBg : colors.surface,
          borderColor: selected ? activeBg : colors.border,
        },
        style,
      ]}>
      <View style={styles.row}>
        {Icon ? <Icon size={14} color={fg} strokeWidth={2.4} /> : null}
        <AppText variant="label" color={fg}>
          {label}
        </AppText>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md + 2,
    height: 34,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
