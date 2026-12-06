import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { MacroTargets, MacroTotals } from '@/lib/nutrition';

export function MacroSummary({ totals, targets }: { totals: MacroTotals; targets: MacroTargets }) {
  const { colors } = useTheme();
  const remaining = Math.round(targets.calories - totals.calories);
  const calProgress = totals.calories / targets.calories;
  const hitCalories = calProgress >= 0.95 && calProgress <= 1.05;
  const over = remaining < 0;

  return (
    <View style={styles.row}>
      <ProgressRing
        size={132}
        strokeWidth={13}
        progress={calProgress}
        color={hitCalories ? colors.success : over ? colors.warning : colors.primary}
        trackColor={colors.surfaceAlt}>
        <AppText variant="statLarge" style={styles.ringValue}>
          {Math.abs(remaining).toLocaleString()}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {over ? 'kcal over' : 'kcal left'}
        </AppText>
      </ProgressRing>

      <View style={styles.bars}>
        <AppText variant="label" color="textMuted">
          {Math.round(totals.calories).toLocaleString()} / {targets.calories.toLocaleString()} kcal
        </AppText>
        <MacroBar label="Protein" value={totals.protein} target={targets.protein} color={colors.protein} />
        <MacroBar label="Carbs" value={totals.carbs} target={targets.carbs} color={colors.carbs} />
        <MacroBar label="Fats" value={totals.fat} target={targets.fat} color={colors.fat} />
      </View>
    </View>
  );
}

export function MacroBar({
  label,
  value,
  target,
  color,
}: {
  label: string;
  value: number;
  target: number;
  color: string;
}) {
  const { colors } = useTheme();
  const progress = target > 0 ? value / target : 0;
  const hit = progress >= 0.9;
  return (
    <View style={styles.bar}>
      <View style={styles.barLabel}>
        <AppText variant="caption" weight="700">
          {label}
        </AppText>
        <AppText variant="caption" color={hit ? 'success' : 'textMuted'} weight={hit ? '700' : '500'}>
          {Math.round(value)} / {target} g
        </AppText>
      </View>
      <ProgressBar progress={progress} color={hit ? colors.success : color} height={7} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  ringValue: { fontSize: 28, lineHeight: 32 },
  bars: { flex: 1, gap: spacing.sm + 2 },
  bar: { gap: 5 },
  barLabel: { flexDirection: 'row', justifyContent: 'space-between' },
});
