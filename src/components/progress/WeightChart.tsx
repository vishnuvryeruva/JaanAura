import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { LineChart } from 'react-native-gifted-charts';

import { AppText } from '@/components/ui/AppText';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatShort } from '@/lib/dates';
import type { TrendPoint } from '@/lib/progress';

const Y_LABEL_WIDTH = 34;
const SECTIONS = 4;

export function WeightChart({ points, goalWeight }: { points: TrendPoint[]; goalWeight?: number }) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(0);

  const values = points.flatMap((p) => [p.weight, p.average]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = Math.max(0.5, (max - min) * 0.15);
  const offset = Math.floor(min - pad);
  const top = Math.ceil(max + pad);
  const step = Math.max(0.5, Math.ceil(((top - offset) / SECTIONS) * 2) / 2);
  const labelEvery = Math.max(1, Math.ceil(points.length / 5));

  const chartWidth = Math.max(0, width - Y_LABEL_WIDTH - spacing.md);
  const initialSpacing = 22;
  const endSpacing = 18;
  const gap = points.length > 1 ? (chartWidth - initialSpacing - endSpacing) / (points.length - 1) : chartWidth;

  const daily = points.map((p, i) => {
    const show = i % labelEvery === 0 || i === points.length - 1;
    return {
      value: p.weight,
      labelComponent: show
        ? () => (
            <View style={styles.xLabel}>
              <AppText variant="caption" color="textFaint" style={styles.xLabelText} numberOfLines={1}>
                {formatShort(p.date)}
              </AppText>
            </View>
          )
        : undefined,
    };
  });
  const average = points.map((p) => ({ value: Math.round(p.average * 100) / 100 }));
  const goalInRange = goalWeight !== undefined && goalWeight >= offset && goalWeight <= offset + step * SECTIONS;

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.wrap}>
      {width > 0 ? (
        <LineChart
          data={daily}
          data2={average}
          width={chartWidth}
          height={180}
          spacing={gap}
          initialSpacing={initialSpacing}
          endSpacing={endSpacing}
          yAxisOffset={offset}
          stepValue={step}
          maxValue={step * SECTIONS}
          noOfSections={SECTIONS}
          showFractionalValues
          roundToDigits={1}
          yAxisLabelWidth={Y_LABEL_WIDTH}
          yAxisTextStyle={{ color: colors.textFaint, fontSize: 10 }}
          xAxisLabelTextStyle={{ color: colors.textFaint, fontSize: 10 }}
          yAxisColor="transparent"
          xAxisColor={colors.border}
          rulesColor={colors.border}
          rulesType="dashed"
          color1={colors.textFaint}
          thickness1={1}
          strokeDashArray1={[3, 4]}
          dataPointsColor1={colors.textMuted}
          dataPointsRadius1={3}
          color2={colors.primary}
          thickness2={3.5}
          hideDataPoints2
          curved
          curvature={0.15}
          disableScroll
          isAnimated={Platform.OS !== 'web'}
          animationDuration={700}
          showReferenceLine1={goalInRange}
          referenceLine1Position={goalInRange && goalWeight !== undefined ? goalWeight - offset : 0}
          referenceLine1Config={{ color: colors.success, dashWidth: 6, dashGap: 5, thickness: 1.5 }}
        />
      ) : (
        <View style={styles.placeholder} />
      )}
      <View style={styles.legend}>
        <Legend color={colors.primary} label="7-day average" thick />
        <Legend color={colors.textMuted} label="Daily weigh-in" />
        {goalInRange ? <Legend color={colors.success} label={`Goal ${goalWeight} kg`} /> : null}
      </View>
    </View>
  );
}

function Legend({ color, label, thick }: { color: string; label: string; thick?: boolean }) {
  return (
    <View style={styles.legendItem}>
      <View style={{ width: 14, height: thick ? 4 : 2, borderRadius: 2, backgroundColor: color }} />
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  placeholder: { height: 210 },
  xLabel: { width: 48, marginLeft: -20, alignItems: 'center' },
  xLabelText: { fontSize: 10 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
