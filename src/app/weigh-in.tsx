import { router } from 'expo-router';
import { Check, Scale } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { toast } from '@/components/ui/Toast';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { addDays, todayKey } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { sortWeights } from '@/lib/progress';
import { useFitnessStore } from '@/store/useFitnessStore';

export default function WeighInScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const weights = useFitnessStore((s) => s.weights);
  const profile = useFitnessStore((s) => s.profile);
  const logWeight = useFitnessStore((s) => s.logWeight);

  const today = todayKey();
  const [day, setDay] = useState<'today' | 'yesterday'>('today');
  const date = day === 'today' ? today : addDays(today, -1);
  const existing = weights.find((w) => w.date === date);
  const latest = sortWeights(weights).at(-1);
  const [value, setValue] = useState(existing?.weightKg ?? latest?.weightKg ?? profile?.currentWeightKg ?? 60);

  const save = () => {
    logWeight(value, date);
    haptics.success();
    toast(`Saved ${value.toFixed(1)} kg for ${day}`);
    router.back();
  };

  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: Platform.OS === 'ios' ? spacing.xxl : insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.lg,
        },
      ]}>
      <View style={styles.titleRow}>
        <View style={[styles.icon, { backgroundColor: colors.successSoft }]}>
          <Scale size={20} color={colors.success} strokeWidth={2.2} />
        </View>
        <View style={styles.flex}>
          <AppText variant="title">Log weigh-in</AppText>
          <AppText variant="caption" color="textMuted">
            {existing ? `Updating ${existing.weightKg.toFixed(1)} kg` : 'Morning, after the bathroom, before food'}
          </AppText>
        </View>
      </View>

      <SegmentedControl
        value={day}
        onChange={(d) => {
          setDay(d);
          const entry = weights.find((w) => w.date === (d === 'today' ? today : addDays(today, -1)));
          if (entry) setValue(entry.weightKg);
        }}
        options={[
          { value: 'today', label: 'Today' },
          { value: 'yesterday', label: 'Yesterday' },
        ]}
      />

      <NumberStepper
        value={value}
        onChange={setValue}
        step={0.1}
        decimals={1}
        min={30}
        max={250}
        unit="kg"
        size="lg"
        accessibilityLabel="Body weight"
      />

      <AppText variant="caption" color="textMuted" align="center">
        Daily swings of 0.5–1 kg are normal water, salt and hormone shifts. Your 7-day average shows the real trend.
      </AppText>

      <View style={styles.spacer} />
      <Button label="Save weigh-in" icon={Check} size="lg" fullWidth onPress={save} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: spacing.xl, gap: spacing.lg },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  spacer: { flex: 1 },
});
