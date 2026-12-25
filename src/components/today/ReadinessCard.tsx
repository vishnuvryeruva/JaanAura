import { BatteryFull, BatteryLow, BatteryMedium, Pencil } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { PressableScale } from '@/components/ui/PressableScale';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/lib/haptics';
import { scoreReadiness } from '@/lib/readiness';
import type { DateKey, Readiness } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

const SCALES: { key: 'energy' | 'soreness' | 'stress'; label: string; low: string; high: string }[] = [
  { key: 'energy', label: 'Energy', low: 'Drained', high: 'Buzzing' },
  { key: 'soreness', label: 'Soreness', low: 'Fresh', high: 'Very sore' },
  { key: 'stress', label: 'Stress', low: 'Calm', high: 'Frazzled' },
];

const DEFAULT: Readiness = { sleepHours: 7, energy: 3, soreness: 2, stress: 2 };

export function ReadinessCard({ date }: { date: DateKey }) {
  const { colors } = useTheme();
  const saved = useFitnessStore((s) => s.readiness[date]);
  const setReadiness = useFitnessStore((s) => s.setReadiness);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Readiness>(saved ?? DEFAULT);

  if (saved && !editing) {
    const result = scoreReadiness(saved);
    const tone = result.band === 'primed' ? colors.success : result.band === 'steady' ? colors.warning : colors.primary;
    const Icon = result.band === 'primed' ? BatteryFull : result.band === 'steady' ? BatteryMedium : BatteryLow;
    return (
      <Card style={styles.gap}>
        <View style={styles.row}>
          <View style={[styles.score, { borderColor: tone }]}>
            <AppText variant="stat" color={tone}>
              {result.score}
            </AppText>
          </View>
          <View style={styles.flex}>
            <View style={styles.titleRow}>
              <Icon size={16} color={tone} strokeWidth={2.4} />
              <AppText variant="bodyStrong">{result.title}</AppText>
            </View>
            <AppText variant="caption" color="textMuted">
              {saved.sleepHours} h sleep · energy {saved.energy}/5 · soreness {saved.soreness}/5
            </AppText>
          </View>
          <Pressable
            hitSlop={10}
            accessibilityLabel="Edit readiness"
            onPress={() => {
              setDraft(saved);
              setEditing(true);
            }}>
            <Pencil size={16} color={colors.textFaint} />
          </Pressable>
        </View>
        <AppText variant="body" color="textMuted">
          {result.advice}
        </AppText>
      </Card>
    );
  }

  return (
    <Card style={styles.gap}>
      <View>
        <AppText variant="heading">Morning readiness</AppText>
        <AppText variant="caption" color="textMuted">
          10 seconds. Your coach uses this to tune today&apos;s training.
        </AppText>
      </View>
      <View style={styles.gapSm}>
        <AppText variant="label" color="textMuted">
          Sleep last night
        </AppText>
        <NumberStepper
          value={draft.sleepHours}
          onChange={(v) => setDraft((d) => ({ ...d, sleepHours: v }))}
          step={0.5}
          decimals={1}
          min={0}
          max={14}
          unit="hours"
          accessibilityLabel="Sleep hours"
        />
      </View>
      {SCALES.map((sc) => (
        <View key={sc.key} style={styles.gapSm}>
          <View style={styles.rowBetween}>
            <AppText variant="label" color="textMuted">
              {sc.label}
            </AppText>
            <AppText variant="caption" color="textFaint">
              {sc.low} → {sc.high}
            </AppText>
          </View>
          <View style={styles.dots}>
            {[1, 2, 3, 4, 5].map((n) => {
              const active = draft[sc.key] === n;
              return (
                <PressableScale
                  key={n}
                  haptic="selection"
                  accessibilityLabel={`${sc.label} ${n} of 5`}
                  onPress={() => setDraft((d) => ({ ...d, [sc.key]: n }))}
                  style={[styles.dot, { backgroundColor: active ? colors.primary : colors.surfaceAlt }]}>
                  <AppText variant="label" color={active ? colors.onPrimary : 'textMuted'}>
                    {n}
                  </AppText>
                </PressableScale>
              );
            })}
          </View>
        </View>
      ))}
      <Button
        label="Save readiness"
        onPress={() => {
          haptics.success();
          setReadiness(date, draft);
          setEditing(false);
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: spacing.md },
  gapSm: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  score: { width: 52, height: 52, borderRadius: 26, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  dots: { flexDirection: 'row', gap: spacing.sm },
  dot: { flex: 1, height: 38, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
});
