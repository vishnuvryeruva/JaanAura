import { router } from 'expo-router';
import { Cake, ChevronLeft, ChevronRight, Eye, RotateCcw, Trash2, User } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { LotusMark } from '@/components/LotusMark';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextField } from '@/components/ui/TextField';
import { toast } from '@/components/ui/Toast';
import { spacing } from '@/constants/theme';
import { useTargets } from '@/hooks/useDerived';
import { useTheme } from '@/hooks/useTheme';
import { confirm } from '@/lib/confirm';
import { ACTIVITY_LEVELS, DIETS, GOALS } from '@/lib/nutrition';
import type { ThemeMode } from '@/lib/types';
import { formatWeight } from '@/lib/workout';
import { useFitnessStore } from '@/store/useFitnessStore';

export default function SettingsScreen() {
  const { colors } = useTheme();
  const profile = useFitnessStore((s) => s.profile);
  const settings = useFitnessStore((s) => s.settings);
  const updateSettings = useFitnessStore((s) => s.updateSettings);
  const resetAll = useFitnessStore((s) => s.resetAll);
  const targets = useTargets();

  const header = (
    <View style={styles.header}>
      <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
      <AppText variant="heading">Settings</AppText>
    </View>
  );

  const reset = async () => {
    const ok = await confirm({
      title: 'Reset everything?',
      message: 'This permanently deletes your profile, workouts, meals and weigh-ins from this device.',
      confirmText: 'Delete all data',
      destructive: true,
    });
    if (ok) resetAll();
  };

  return (
    <Screen header={header}>
      {profile ? (
        <PressableScale onPress={() => router.push('/profile')} haptic="selection" scaleTo={0.99}>
          <Card style={styles.profile}>
            <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}>
              <User size={22} color={colors.primary} strokeWidth={2.2} />
            </View>
            <View style={styles.flex}>
              <AppText variant="subheading">{profile.name || 'Your profile'}</AppText>
              <AppText variant="caption" color="textMuted">
                {GOALS.find((g) => g.id === profile.goal)?.label} · {formatWeight(profile.currentWeightKg)} →{' '}
                {formatWeight(profile.goalWeightKg)} kg · {DIETS.find((d) => d.id === profile.diet)?.label}
              </AppText>
              <AppText variant="caption" color="textFaint">
                {profile.age} yrs · {profile.heightCm} cm · {ACTIVITY_LEVELS.find((a) => a.id === profile.activityLevel)?.label}
              </AppText>
            </View>
            <ChevronRight size={18} color={colors.textFaint} />
          </Card>
        </PressableScale>
      ) : null}

      {targets ? (
        <Card style={styles.gap}>
          <AppText variant="label" color="textMuted">
            Daily targets
          </AppText>
          <View style={styles.targets}>
            <Target label="Calories" value={`${targets.calories}`} unit="kcal" />
            <Target label="Protein" value={`${targets.protein}`} unit="g" color={colors.protein} />
            <Target label="Carbs" value={`${targets.carbs}`} unit="g" color={colors.carbs} />
            <Target label="Fats" value={`${targets.fat}`} unit="g" color={colors.fat} />
          </View>
          <AppText variant="caption" color="textMuted">
            BMR {targets.bmr} kcal · TDEE {targets.tdee} kcal (Mifflin-St Jeor)
            {settings.calorieAdjustment !== 0
              ? ` · check-in adjustment ${settings.calorieAdjustment > 0 ? '+' : ''}${settings.calorieAdjustment} kcal`
              : ''}
          </AppText>
          {settings.calorieAdjustment !== 0 ? (
            <Button
              label="Reset check-in adjustment"
              icon={RotateCcw}
              variant="ghost"
              size="sm"
              onPress={() => {
                updateSettings({ calorieAdjustment: 0 });
                toast('Calorie target reset to your calculated plan');
              }}
            />
          ) : null}
        </Card>
      ) : null}

      <Section title="Daily goals">
        <Row label="Water goal" hint={`${((settings.waterGoalGlasses * settings.glassMl) / 1000).toFixed(2).replace(/0$/, '')} L per day`}>
          <NumberStepper
            value={settings.waterGoalGlasses}
            onChange={(v) => updateSettings({ waterGoalGlasses: v })}
            min={4}
            max={16}
            unit="glasses"
            accessibilityLabel="Water goal"
          />
        </Row>
        <Row label="Glass size">
          <SegmentedControl
            value={String(settings.glassMl)}
            onChange={(v) => updateSettings({ glassMl: Number(v) })}
            options={[
              { value: '200', label: '200 ml' },
              { value: '250', label: '250 ml' },
              { value: '300', label: '300 ml' },
            ]}
          />
        </Row>
        <Row label="Step goal">
          <NumberStepper
            value={settings.stepGoal}
            onChange={(v) => updateSettings({ stepGoal: v })}
            step={500}
            min={2000}
            max={30000}
            unit="steps"
            accessibilityLabel="Step goal"
          />
        </Row>
      </Section>

      <Section title="Appearance">
        <SegmentedControl<ThemeMode>
          value={settings.themeMode}
          onChange={(v) => updateSettings({ themeMode: v })}
          options={[
            { value: 'system', label: 'System' },
            { value: 'light', label: 'Light' },
            { value: 'dark', label: 'Dark' },
          ]}
        />
      </Section>

      <Section title="Birthday surprise">
        <View style={styles.switchRow}>
          <Cake size={20} color={colors.primary} strokeWidth={2.2} />
          <View style={styles.flex}>
            <AppText variant="bodyStrong">Birthday mode</AppText>
            <AppText variant="caption" color="textMuted">
              Shows the birthday badge and love note on the Today screen.
            </AppText>
          </View>
          <Switch
            value={settings.birthdayMode}
            onValueChange={(v) => updateSettings({ birthdayMode: v })}
            trackColor={{ true: colors.primary, false: colors.border }}
            thumbColor="#FFFFFF"
          />
        </View>
        {settings.birthdayMode ? (
          <>
            <TextField
              label="Love note"
              multiline
              value={settings.giftNote}
              onChangeText={(t) => updateSettings({ giftNote: t })}
              placeholder="Write something from the heart…"
            />
            <TextField
              label="Signed"
              value={settings.giftFrom}
              onChangeText={(t) => updateSettings({ giftFrom: t })}
              placeholder="With love"
            />
            <Button label="Preview the surprise" icon={Eye} variant="secondary" onPress={() => router.push('/note')} />
          </>
        ) : null}
      </Section>

      <Section title="Data">
        <AppText variant="caption" color="textMuted">
          Everything is stored privately on this device — no account, no cloud.
        </AppText>
        <Button label="Reset all data" icon={Trash2} variant="danger" onPress={reset} />
      </Section>

      <View style={styles.about}>
        <LotusMark size={48} />
        <AppText variant="label">JaanAura · Life Energy Sculpture</AppText>
        <AppText variant="caption" color="textFaint" align="center">
          Version 1.0. Calorie and macro values are estimates for healthy adults and are not medical advice.
        </AppText>
      </View>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.gapSm}>
      <AppText variant="overline" color="textMuted" style={styles.sectionTitle}>
        {title}
      </AppText>
      <Card style={styles.gap}>{children}</Card>
    </View>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <View style={styles.gapSm}>
      <View style={styles.rowBetween}>
        <AppText variant="bodyStrong">{label}</AppText>
        {hint ? (
          <AppText variant="caption" color="textMuted">
            {hint}
          </AppText>
        ) : null}
      </View>
      {children}
    </View>
  );
}

function Target({ label, value, unit, color }: { label: string; value: string; unit: string; color?: string }) {
  return (
    <View style={styles.target}>
      <AppText variant="stat" color={color}>
        {value}
      </AppText>
      <AppText variant="caption" color="textMuted">
        {label} ({unit})
      </AppText>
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
  profile: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  gap: { gap: spacing.md },
  gapSm: { gap: spacing.sm },
  sectionTitle: { marginLeft: spacing.xs, marginTop: spacing.sm },
  targets: { flexDirection: 'row', justifyContent: 'space-between' },
  target: { alignItems: 'center', gap: 2 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  about: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
});
