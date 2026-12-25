import { router, type Href } from 'expo-router';
import { Cake, ChevronLeft, ChevronRight, Cloud, Eye, Moon, RotateCcw, Sparkles, Trash2, User, Watch, X } from 'lucide-react-native';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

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
import { PROGRAMS, type ProgramId } from '@/data/workoutPlans';
import { useTargets } from '@/hooks/useDerived';
import { useTheme } from '@/hooks/useTheme';
import { getApiKey, maskKey, setApiKey } from '@/lib/ai/keyStore';
import { confirm } from '@/lib/confirm';
import { averageCycleLength } from '@/lib/cycle';
import { connectAndSyncWatch, type WatchSnapshot } from '@/lib/health';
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
  const programId = useFitnessStore((s) => s.programId);
  const isCustom = useFitnessStore((s) => s.customPlan !== null);
  const hasActiveSession = useFitnessStore((s) => s.activeSession !== null);
  const setProgram = useFitnessStore((s) => s.setProgram);
  const resetPlan = useFitnessStore((s) => s.resetPlan);
  const periodStarts = useFitnessStore((s) => s.periodStarts);
  const learnedLength = averageCycleLength(periodStarts);
  const targets = useTargets();

  const switchProgram = async (id: ProgramId) => {
    if (id === programId) return;
    if (hasActiveSession) {
      toast('Finish or discard your current workout first');
      return;
    }
    if (isCustom) {
      const ok = await confirm({
        title: `Switch to ${PROGRAMS[id].name}?`,
        message: 'Your coach customisations to the current plan will be cleared. Workout history is kept.',
        confirmText: 'Switch',
      });
      if (!ok) return;
    }
    setProgram(id);
    toast(`Switched to ${PROGRAMS[id].name} · ${PROGRAMS[id].daysPerWeek} days a week`);
  };

  const undoCustom = async () => {
    const ok = await confirm({
      title: 'Undo customisations?',
      message: 'Exercises go back to the preset program. Workout history is kept.',
      confirmText: 'Undo',
    });
    if (ok) {
      resetPlan();
      toast('Plan reset');
    }
  };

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

      <Section title="Training program">
        <SegmentedControl<ProgramId>
          value={programId}
          onChange={switchProgram}
          options={Object.values(PROGRAMS).map((p) => ({ value: p.id, label: `${p.name} · ${p.daysPerWeek}d` }))}
        />
        <AppText variant="caption" color="textMuted">
          {PROGRAMS[programId].description}
        </AppText>
        {isCustom ? (
          <Button label="Undo coach customisations" icon={RotateCcw} variant="ghost" size="sm" onPress={undoCustom} />
        ) : null}
      </Section>

      <AiCoachSection />

      <WatchSyncSection />

      {profile?.sex !== 'male' ? (
        <Section title="Cycle-aware coaching">
          <View style={styles.switchRow}>
            <Moon size={20} color={colors.primary} strokeWidth={2.2} />
            <View style={styles.flex}>
              <AppText variant="bodyStrong">Track my cycle</AppText>
              <AppText variant="caption" color="textMuted">
                Phase tips on Today, and check-ins won&apos;t cut calories when PMS water retention hides progress.
              </AppText>
            </View>
            <Switch
              value={settings.cycleTracking}
              onValueChange={(v) => updateSettings({ cycleTracking: v })}
              trackColor={{ true: colors.primary, false: colors.border }}
              thumbColor="#FFFFFF"
            />
          </View>
          {settings.cycleTracking ? (
            <Row
              label="Typical cycle length"
              hint={learnedLength ? `Your logs average ${learnedLength} days` : 'Log period starts to learn it'}>
              <NumberStepper
                value={settings.cycleLengthDays}
                onChange={(v) => updateSettings({ cycleLengthDays: v })}
                min={21}
                max={45}
                unit="days"
                accessibilityLabel="Cycle length"
              />
            </Row>
          ) : null}
        </Section>
      ) : null}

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

      <Section title="Data & Cloud Sync">
        <AppText variant="caption" color="textMuted">
          Your data is stored locally on this device by default. Sign in to back up and restore across devices.
        </AppText>
        <Button label="Account & cloud backup" icon={Cloud} variant="secondary" onPress={() => router.push('/account')} />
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

function AiCoachSection() {
  const { colors } = useTheme();
  const model = useFitnessStore((s) => s.settings.aiModel);
  const baseUrl = useFitnessStore((s) => s.settings.aiBaseUrl);
  const memory = useFitnessStore((s) => s.coachMemory);
  const forget = useFitnessStore((s) => s.forget);
  const updateSettings = useFitnessStore((s) => s.updateSettings);
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [advanced, setAdvanced] = useState(false);

  useEffect(() => {
    getApiKey().then(setSavedKey);
  }, []);

  const save = async () => {
    await setApiKey(draft);
    setSavedKey(draft.trim() || null);
    setDraft('');
    toast(draft.trim() ? 'Key saved securely on this device' : 'Key removed');
  };

  return (
    <Section title="AI coach (Aura)">
      <View style={styles.switchRow}>
        <Sparkles size={20} color={colors.primary} strokeWidth={2.2} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{savedKey ? `Connected · ${maskKey(savedKey)}` : 'Not connected'}</AppText>
          <AppText variant="caption" color="textMuted">
            Stored encrypted in the device keychain, never in the app code or backups.
          </AppText>
        </View>
      </View>
      <TextField
        label={savedKey ? 'Replace API key' : 'OpenAI API key'}
        value={draft}
        onChangeText={setDraft}
        placeholder="sk-…"
        autoCapitalize="none"
        autoCorrect={false}
        secureTextEntry
      />
      <View style={styles.buttonRow}>
        <Button label="Save key" size="sm" onPress={save} disabled={!draft.trim()} />
        {savedKey ? (
          <Button
            label="Remove key"
            size="sm"
            variant="ghost"
            onPress={async () => {
              await setApiKey('');
              setSavedKey(null);
              toast('Key removed');
            }}
          />
        ) : null}
        <Button label={advanced ? 'Hide advanced' : 'Advanced'} size="sm" variant="ghost" onPress={() => setAdvanced((a) => !a)} />
      </View>
      {advanced ? (
        <>
          <TextField
            label="Model"
            value={model}
            onChangeText={(t) => updateSettings({ aiModel: t.trim() })}
            autoCapitalize="none"
            autoCorrect={false}
            hint="Any chat model that supports tool calling."
          />
          <TextField
            label="API base URL"
            value={baseUrl}
            onChangeText={(t) => updateSettings({ aiBaseUrl: t.trim() })}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            hint="Point this at your own proxy to keep the key off the phone entirely."
          />
        </>
      ) : null}
      {memory.length > 0 ? (
        <View style={styles.gapSm}>
          <AppText variant="label" color="textMuted">
            Aura remembers
          </AppText>
          {memory.map((note, i) => (
            <View key={note} style={styles.switchRow}>
              <AppText variant="body" style={styles.flex}>
                {note}
              </AppText>
              <Pressable hitSlop={10} accessibilityLabel={`Forget ${note}`} onPress={() => forget(i)}>
                <X size={16} color={colors.textFaint} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}
    </Section>
  );
}

function WatchSyncSection() {
  const { colors } = useTheme();
  const [busy, setBusy] = useState(false);
  const [snapshot, setSnapshot] = useState<WatchSnapshot | null>(null);

  const sync = async () => {
    setBusy(true);
    try {
      const res = await connectAndSyncWatch();
      if (res.snapshot) setSnapshot(res.snapshot);
      toast(res.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Section title="Watch & Health Sync">
      <View style={styles.switchRow}>
        <Watch size={20} color={colors.primary} strokeWidth={2.2} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong">Apple Watch & Galaxy Watch</AppText>
          <AppText variant="caption" color="textMuted">
            Syncs steps, active calories, exercise minutes, stand hours, resting heart rate & sleep via Apple Health
            (iOS) or Google Health Connect (Android). Completed workouts are also saved back to your watch.
          </AppText>
        </View>
      </View>
      {snapshot ? (
        <View style={styles.targets}>
          {snapshot.steps !== undefined ? <Target label="Steps" value={snapshot.steps.toLocaleString()} unit="today" /> : null}
          {snapshot.activeCalories !== undefined ? <Target label="Move" value={`${snapshot.activeCalories}`} unit="kcal" /> : null}
          {snapshot.exerciseMinutes !== undefined ? <Target label="Exercise" value={`${snapshot.exerciseMinutes}`} unit="min" /> : null}
          {snapshot.standHours !== undefined ? <Target label="Stand" value={`${snapshot.standHours}`} unit="hrs" /> : null}
          {snapshot.restingHeartRate !== undefined ? <Target label="Rest HR" value={`${snapshot.restingHeartRate}`} unit="bpm" /> : null}
          {snapshot.sleepHours !== undefined ? <Target label="Sleep" value={`${snapshot.sleepHours}`} unit="hrs" /> : null}
        </View>
      ) : null}
      <Button label={busy ? 'Syncing…' : 'Connect & sync watch'} icon={Watch} variant="secondary" onPress={sync} disabled={busy} />
      <Button label="How we use health data" variant="ghost" size="sm" onPress={() => router.push('/health-privacy' as Href)} />
    </Section>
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
  buttonRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  about: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
});
