import { router } from 'expo-router';
import { Check, Ruler } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { toast } from '@/components/ui/Toast';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { todayKey } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import type { MeasurementEntry } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

type Field = 'waistCm' | 'hipsCm' | 'thighCm' | 'armCm';

const FIELDS: { key: Field; label: string; hint: string }[] = [
  { key: 'waistCm', label: 'Waist', hint: 'Narrowest point, usually just above the navel' },
  { key: 'hipsCm', label: 'Hips', hint: 'Widest point around the glutes' },
  { key: 'thighCm', label: 'Thigh', hint: 'Widest point, right leg' },
  { key: 'armCm', label: 'Upper arm', hint: 'Midway shoulder to elbow, relaxed' },
];

export default function MeasureScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const today = todayKey();
  const existing = useFitnessStore((s) => s.measurements.find((m) => m.date === today));
  const logMeasurement = useFitnessStore((s) => s.logMeasurement);
  const [values, setValues] = useState<Record<Field, string>>(() => ({
    waistCm: existing?.waistCm?.toString() ?? '',
    hipsCm: existing?.hipsCm?.toString() ?? '',
    thighCm: existing?.thighCm?.toString() ?? '',
    armCm: existing?.armCm?.toString() ?? '',
  }));

  const parsed = Object.fromEntries(
    FIELDS.map(({ key }) => {
      const n = parseFloat(values[key].replace(',', '.'));
      return [key, n >= 10 && n <= 250 ? Math.round(n * 10) / 10 : undefined];
    }),
  ) as Partial<Record<Field, number>>;
  const hasAny = Object.values(parsed).some((v) => v !== undefined);

  const save = () => {
    const entry: Omit<MeasurementEntry, 'id'> = { date: today, ...parsed };
    logMeasurement(entry);
    haptics.success();
    toast('Measurements saved');
    router.back();
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.root,
        {
          paddingTop: Platform.OS === 'ios' ? spacing.xxl : insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.lg,
        },
      ]}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets>
      <View style={styles.titleRow}>
        <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>
          <Ruler size={20} color={colors.primary} strokeWidth={2.2} />
        </View>
        <View style={styles.flex}>
          <AppText variant="title">Body measurements</AppText>
          <AppText variant="caption" color="textMuted">
            Every 2–4 weeks, morning, tape snug but not tight
          </AppText>
        </View>
      </View>

      {FIELDS.map((f) => (
        <TextField
          key={f.key}
          label={f.label}
          hint={f.hint}
          suffix="cm"
          keyboardType="decimal-pad"
          value={values[f.key]}
          onChangeText={(t) => setValues((v) => ({ ...v, [f.key]: t }))}
          placeholder="—"
        />
      ))}

      <AppText variant="caption" color="textMuted">
        Lifting while eating enough protein can shrink your waist and grow your glutes while the scale barely moves. The
        tape catches that recomposition when the scale can&apos;t.
      </AppText>

      <Button label="Save measurements" icon={Check} size="lg" fullWidth onPress={save} disabled={!hasAny} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: spacing.xl, gap: spacing.lg },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
});
