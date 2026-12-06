import { router } from 'expo-router';
import { Check, ChevronLeft } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActivityPicker, DietPicker, GoalPicker } from '@/components/ProfilePickers';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextField } from '@/components/ui/TextField';
import { toast } from '@/components/ui/Toast';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/lib/haptics';
import { calculateTargets } from '@/lib/nutrition';
import type { Profile } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

export default function ProfileScreen() {
  const stored = useFitnessStore((s) => s.profile);
  if (!stored) return null;
  return <ProfileForm initial={stored} />;
}

function ProfileForm({ initial }: { initial: Profile }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const updateProfile = useFitnessStore((s) => s.updateProfile);
  const adjustment = useFitnessStore((s) => s.settings.calorieAdjustment);
  const [draft, setDraft] = useState<Profile>(initial);
  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const preview = calculateTargets(draft, adjustment);
  const valid = draft.name.trim().length > 0;

  const save = () => {
    updateProfile({ ...draft, name: draft.name.trim() });
    haptics.success();
    toast('Profile updated — targets recalculated');
    router.back();
  };

  const header = (
    <View style={styles.header}>
      <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
      <AppText variant="heading" style={styles.flex}>
        Profile & goals
      </AppText>
    </View>
  );

  const footer = (
    <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md, borderTopColor: colors.border }]}>
      <View style={styles.flex}>
        <AppText variant="caption" color="textMuted">
          New daily target
        </AppText>
        <AppText variant="subheading">
          {preview.calories} kcal · {preview.protein} g protein
        </AppText>
      </View>
      <Button label="Save" icon={Check} onPress={save} disabled={!valid} />
    </View>
  );

  return (
    <Screen header={header} footer={footer}>
      <TextField label="Name" value={draft.name} onChangeText={(t) => set('name', t)} autoCapitalize="words" />

      <Group label="Goal">
        <GoalPicker value={draft.goal} onChange={(g) => set('goal', g)} />
      </Group>

      <Card style={styles.gap}>
        <Field label="Current weight">
          <NumberStepper
            value={draft.currentWeightKg}
            onChange={(v) => set('currentWeightKg', v)}
            step={0.5}
            decimals={1}
            min={30}
            max={250}
            unit="kg"
            accessibilityLabel="Current weight"
          />
        </Field>
        <Field label="Goal weight">
          <NumberStepper
            value={draft.goalWeightKg}
            onChange={(v) => set('goalWeightKg', v)}
            step={0.5}
            decimals={1}
            min={30}
            max={250}
            unit="kg"
            accessibilityLabel="Goal weight"
          />
        </Field>
        <Field label="Height">
          <NumberStepper value={draft.heightCm} onChange={(v) => set('heightCm', v)} min={120} max={220} unit="cm" accessibilityLabel="Height" />
        </Field>
        <Field label="Age">
          <NumberStepper value={draft.age} onChange={(v) => set('age', v)} min={14} max={90} unit="years" accessibilityLabel="Age" />
        </Field>
        <Field label="Sex (for the metabolism formula)">
          <SegmentedControl
            value={draft.sex}
            onChange={(v) => set('sex', v)}
            options={[
              { value: 'female', label: 'Female' },
              { value: 'male', label: 'Male' },
            ]}
          />
        </Field>
      </Card>

      <Group label="Activity level">
        <ActivityPicker value={draft.activityLevel} onChange={(a) => set('activityLevel', a)} />
      </Group>

      <Group label="Diet">
        <DietPicker value={draft.diet} onChange={(d) => set('diet', d)} />
      </Group>
    </Screen>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.gapSm}>
      <AppText variant="overline" color="textMuted" style={styles.groupLabel}>
        {label}
      </AppText>
      {children}
    </View>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.gapSm}>
      <AppText variant="label" color="textMuted">
        {label}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  gap: { gap: spacing.lg },
  gapSm: { gap: spacing.sm },
  groupLabel: { marginLeft: spacing.xs, marginTop: spacing.sm },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
