import { Minus, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, TextInput, View, type StyleProp, type ViewStyle } from 'react-native';

import { fonts, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/lib/haptics';
import { AppText } from './AppText';
import { PressableScale } from './PressableScale';

export interface NumberStepperProps {
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
  decimals?: number;
  unit?: string;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function NumberStepper({
  value,
  onChange,
  step = 1,
  min = 0,
  max = 9999,
  decimals = 0,
  unit,
  size = 'md',
  style,
  accessibilityLabel,
}: NumberStepperProps) {
  const { colors } = useTheme();
  const [draft, setDraft] = useState<string | null>(null);
  const format = (n: number) => (decimals > 0 ? n.toFixed(decimals).replace(/\.?0+$/, '') : String(Math.round(n)));
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const roundTo = (n: number) => Math.round(n * 10 ** decimals) / 10 ** decimals;

  const bump = (dir: 1 | -1) => {
    haptics.selection();
    setDraft(null);
    onChange(clamp(roundTo(value + dir * step)));
  };

  const big = size === 'lg';
  const btn = big ? 48 : 38;

  return (
    <View style={[styles.row, style]}>
      <PressableScale
        onPress={() => bump(-1)}
        haptic={false}
        accessibilityLabel={`Decrease ${accessibilityLabel ?? ''}`.trim()}
        disabled={value <= min}
        style={[styles.btn, { width: btn, height: btn, borderRadius: btn / 2, backgroundColor: colors.surfaceAlt }]}>
        <Minus size={big ? 22 : 18} color={colors.text} strokeWidth={2.5} />
      </PressableScale>

      <View style={styles.valueWrap}>
        <TextInput
          value={draft ?? format(value)}
          onChangeText={(t) => {
            const cleaned = t.replace(',', '.').replace(/[^0-9.]/g, '');
            setDraft(cleaned);
            const parsed = parseFloat(cleaned);
            if (!Number.isNaN(parsed) && parsed >= min && parsed <= max) onChange(roundTo(parsed));
          }}
          onBlur={() => {
            const parsed = parseFloat(draft ?? '');
            if (draft !== null && !Number.isNaN(parsed)) onChange(clamp(roundTo(parsed)));
            setDraft(null);
          }}
          keyboardType={decimals > 0 ? 'decimal-pad' : 'number-pad'}
          selectTextOnFocus
          accessibilityLabel={accessibilityLabel}
          style={[
            styles.input,
            { color: colors.text, fontSize: big ? 34 : 22, fontFamily: fonts.rounded },
          ]}
        />
        {unit ? (
          <AppText variant={big ? 'subheading' : 'label'} color="textMuted">
            {unit}
          </AppText>
        ) : null}
      </View>

      <PressableScale
        onPress={() => bump(1)}
        haptic={false}
        accessibilityLabel={`Increase ${accessibilityLabel ?? ''}`.trim()}
        disabled={value >= max}
        style={[styles.btn, { width: btn, height: btn, borderRadius: btn / 2, backgroundColor: colors.primarySoft }]}>
        <Plus size={big ? 22 : 18} color={colors.primary} strokeWidth={2.5} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  btn: { alignItems: 'center', justifyContent: 'center' },
  valueWrap: { flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 4 },
  input: {
    fontWeight: '800',
    textAlign: 'center',
    minWidth: 60,
    paddingVertical: 4,
    borderRadius: radius.md,
    fontVariant: ['tabular-nums'],
  },
});
