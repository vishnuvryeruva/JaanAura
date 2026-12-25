import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, ArrowRight, Dumbbell, LineChart, Sparkles, UtensilsCrossed } from 'lucide-react-native';
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInLeft, FadeInRight, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LotusMark } from '@/components/LotusMark';
import { LoveNote } from '@/components/LoveNote';
import { ActivityPicker, DietPicker, GoalPicker } from '@/components/ProfilePickers';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Confetti } from '@/components/ui/Confetti';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextField } from '@/components/ui/TextField';
import { radius, spacing } from '@/constants/theme';
import { WORKOUT_PLAN } from '@/data/workoutPlans';
import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/lib/haptics';
import { calculateTargets } from '@/lib/nutrition';
import type { ActivityLevel, Diet, FocusArea, Goal, InjuryArea, Profile, Sex, TrainingEquipment } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

const STEP_COUNT = 7;

const INJURY_OPTIONS: { id: InjuryArea; label: string }[] = [
  { id: 'knees', label: 'Knees' },
  { id: 'lower_back', label: 'Lower back' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'wrists', label: 'Wrists' },
  { id: 'neck', label: 'Neck' },
];

function defaultGoalWeight(goal: Goal, weight: number): number {
  const target = goal === 'fat_loss' ? weight * 0.92 : goal === 'muscle_gain' ? weight * 1.05 : weight;
  return Math.round(target * 2) / 2;
}

export default function OnboardingScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const settings = useFitnessStore((s) => s.settings);
  const completeOnboarding = useFitnessStore((s) => s.completeOnboarding);

  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [name, setName] = useState('');
  const [diet, setDiet] = useState<Diet>('veg');
  const [sex, setSex] = useState<Sex>('female');
  const [age, setAge] = useState(26);
  const [height, setHeight] = useState(160);
  const [weight, setWeight] = useState(60);
  const [goal, setGoal] = useState<Goal>('fat_loss');
  const [goalWeight, setGoalWeight] = useState(defaultGoalWeight('fat_loss', 60));
  const [goalWeightTouched, setGoalWeightTouched] = useState(false);
  const [activity, setActivity] = useState<ActivityLevel>('light');
  const [equipment, setEquipment] = useState<TrainingEquipment>('gym');
  const [daysPerWeek, setDaysPerWeek] = useState<3 | 4>(4);
  const [focusArea, setFocusArea] = useState<FocusArea>('balanced');
  const [injuries, setInjuries] = useState<InjuryArea[]>([]);
  const [confettiKey, setConfettiKey] = useState(0);

  const toggleInjury = (area: InjuryArea) =>
    setInjuries((prev) => (prev.includes(area) ? prev.filter((a) => a !== area) : [...prev, area]));

  useEffect(() => {
    if (!settings.birthdayMode) return;
    const t = setTimeout(() => {
      setConfettiKey(1);
      haptics.success();
    }, 450);
    return () => clearTimeout(t);
  }, [settings.birthdayMode]);

  const draftProfile: Profile = {
    name: name.trim(),
    sex,
    age,
    heightCm: height,
    currentWeightKg: weight,
    startWeightKg: weight,
    goalWeightKg: goalWeight,
    activityLevel: activity,
    goal,
    diet,
    equipment,
    daysPerWeek,
    focusArea,
    injuries,
    createdAt: '',
  };

  const go = (dir: 1 | -1) => {
    setDirection(dir);
    setStep((s) => Math.max(0, Math.min(STEP_COUNT - 1, s + dir)));
  };

  const finish = () => {
    haptics.success();
    completeOnboarding({
      name: draftProfile.name,
      sex,
      age,
      heightCm: height,
      currentWeightKg: weight,
      goalWeightKg: goalWeight,
      activityLevel: activity,
      goal,
      diet,
      equipment,
      daysPerWeek,
      focusArea,
      injuries,
    });
  };

  const selectGoal = (g: Goal) => {
    setGoal(g);
    if (!goalWeightTouched) setGoalWeight(defaultGoalWeight(g, weight));
  };

  const updateWeight = (w: number) => {
    setWeight(w);
    if (!goalWeightTouched) setGoalWeight(defaultGoalWeight(goal, w));
  };

  const canContinue = step !== 1 || name.trim().length > 0;
  const isLast = step === STEP_COUNT - 1;
  const Entering = direction > 0 ? FadeInRight : FadeInLeft;

  const footer =
    step === 0 ? (
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button
          label={settings.birthdayMode ? 'Unwrap my plan' : 'Let\u2019s get started'}
          iconRight={ArrowRight}
          size="lg"
          fullWidth
          onPress={() => go(1)}
        />
      </View>
    ) : (
      <View style={[styles.footer, styles.footerRow, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button label="Back" icon={ArrowLeft} variant="ghost" onPress={() => go(-1)} />
        <Button
          label={isLast ? 'Start my journey' : 'Continue'}
          iconRight={isLast ? Sparkles : ArrowRight}
          disabled={!canContinue}
          onPress={isLast ? finish : () => go(1)}
          style={styles.flex}
        />
      </View>
    );

  return (
    <View style={styles.flex}>
      {step === 0 ? (
        <LinearGradient
          colors={[colors.primarySoft, colors.background]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.7 }}
        />
      ) : null}
      <Screen
        footer={footer}
        contentStyle={step === 0 ? styles.welcomeContent : undefined}
        header={step > 0 ? <StepProgress step={step} /> : null}>
        <Animated.View key={step} entering={step === 0 ? undefined : Entering.duration(280)} style={styles.stepBody}>
          {step === 0 ? (
            <Welcome birthday={settings.birthdayMode} note={settings.giftNote} from={settings.giftFrom} />
          ) : null}

          {step === 1 ? (
            <>
              <StepTitle title="First, what should we call you?" subtitle="Your coach likes to keep things personal." />
              <TextField
                placeholder="Your name"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                autoFocus
                returnKeyType="done"
                maxLength={30}
              />
              <AppText variant="heading" style={styles.sectionGap}>
                How do you eat?
              </AppText>
              <AppText variant="body" color="textMuted">
                Protein tips will only suggest foods that fit your diet.
              </AppText>
              <DietPicker value={diet} onChange={setDiet} />
            </>
          ) : null}

          {step === 2 ? (
            <>
              <StepTitle
                title="Your starting stats"
                subtitle="We use the Mifflin-St Jeor equation — the most accurate everyday formula for estimating your metabolism."
              />
              <Field label="Sex (for the metabolism formula)">
                <SegmentedControl
                  value={sex}
                  onChange={setSex}
                  options={[
                    { value: 'female', label: 'Female' },
                    { value: 'male', label: 'Male' },
                  ]}
                />
              </Field>
              <Field label="Age">
                <NumberStepper value={age} onChange={setAge} min={14} max={90} unit="years" accessibilityLabel="Age" />
              </Field>
              <Field label="Height">
                <NumberStepper value={height} onChange={setHeight} min={120} max={220} unit="cm" accessibilityLabel="Height" />
              </Field>
              <Field label="Current weight">
                <NumberStepper
                  value={weight}
                  onChange={updateWeight}
                  step={0.5}
                  decimals={1}
                  min={30}
                  max={250}
                  unit="kg"
                  accessibilityLabel="Current weight"
                />
              </Field>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <StepTitle title="What's your main goal?" subtitle="You can change this anytime in Settings." />
              <GoalPicker value={goal} onChange={selectGoal} />
              <Field label="Goal weight">
                <NumberStepper
                  value={goalWeight}
                  onChange={(v) => {
                    setGoalWeight(v);
                    setGoalWeightTouched(true);
                  }}
                  step={0.5}
                  decimals={1}
                  min={30}
                  max={250}
                  unit="kg"
                  accessibilityLabel="Goal weight"
                />
              </Field>
              <GoalWeightHint goal={goal} weight={weight} goalWeight={goalWeight} />
            </>
          ) : null}

          {step === 4 ? (
            <>
              <StepTitle
                title="How active is a normal day?"
                subtitle="Count your job and daily steps along with planned workouts."
              />
              <ActivityPicker value={activity} onChange={setActivity} />
            </>
          ) : null}

          {step === 5 ? (
            <>
              <StepTitle
                title="Tailor your workouts"
                subtitle="We automatically swap exercises and tune volume around your equipment, focus and any injuries."
              />
              <Field label="Where will you train?">
                <SegmentedControl<TrainingEquipment>
                  value={equipment}
                  onChange={setEquipment}
                  options={[
                    { value: 'gym', label: 'Gym' },
                    { value: 'home_dumbbells', label: 'Home' },
                    { value: 'bodyweight', label: 'Bodyweight' },
                  ]}
                />
              </Field>
              <Field label="Days per week">
                <SegmentedControl<'3' | '4'>
                  value={String(daysPerWeek) as '3' | '4'}
                  onChange={(v) => setDaysPerWeek(Number(v) as 3 | 4)}
                  options={[
                    { value: '3', label: '3 days · Full Body' },
                    { value: '4', label: '4 days · Upper / Lower' },
                  ]}
                />
              </Field>
              <Field label="Physique focus">
                <SegmentedControl<FocusArea>
                  value={focusArea}
                  onChange={setFocusArea}
                  options={[
                    { value: 'balanced', label: 'Balanced' },
                    { value: 'glutes_legs', label: 'Glutes & Legs' },
                    { value: 'upper_body', label: 'Upper' },
                    { value: 'core_tone', label: 'Core' },
                  ]}
                />
              </Field>
              <Field label="Any injuries or sensitive joints? (optional)">
                <View style={styles.chipRow}>
                  {INJURY_OPTIONS.map((opt) => (
                    <Chip
                      key={opt.id}
                      label={opt.label}
                      selected={injuries.includes(opt.id)}
                      onPress={() => toggleInjury(opt.id)}
                    />
                  ))}
                </View>
                <AppText variant="caption" color="textMuted">
                  {injuries.length === 0
                    ? 'None selected — full exercise library unlocked.'
                    : `We'll swap high-stress moves for ${injuries.join(', ').replace(/_/g, ' ')}-friendly alternatives.`}
                </AppText>
              </Field>
            </>
          ) : null}

          {step === 6 ? <PlanSummary profile={draftProfile} /> : null}
        </Animated.View>
      </Screen>
      <Confetti fireKey={confettiKey} />
    </View>
  );
}

function Welcome({ birthday, note, from }: { birthday: boolean; note: string; from: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.welcome}>
      <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.logo}>
        <LotusMark size={112} />
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(150).duration(500)} style={styles.center}>
        <AppText variant="overline" color="primary">
          JaanAura · Life Energy Sculpture
        </AppText>
        <AppText variant="display" align="center" style={styles.welcomeTitle}>
          {birthday ? 'Happy Birthday!' : 'Welcome to JaanAura'}
        </AppText>
        <AppText variant="body" color="textMuted" align="center">
          {birthday
            ? 'A gift made just for you — your personal, science-based coach.'
            : 'Your science-based coach for training, Indian nutrition and steady progress.'}
        </AppText>
      </Animated.View>

      {birthday ? (
        <Animated.View entering={FadeInDown.delay(350).duration(500)} style={styles.noteWrap}>
          <LoveNote note={note} from={from} />
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.delay(birthday ? 550 : 350).duration(500)} style={styles.features}>
        {[
          { icon: Dumbbell, text: '4-day science-based training with progressive overload' },
          { icon: UtensilsCrossed, text: 'Indian food macros — roti, dal, paneer & more' },
          { icon: LineChart, text: 'Weight trends & smart weekly coach check-ins' },
        ].map(({ icon: Icon, text }) => (
          <View key={text} style={styles.feature}>
            <View style={[styles.featureIcon, { backgroundColor: colors.surface }]}>
              <Icon size={18} color={colors.primary} strokeWidth={2.2} />
            </View>
            <AppText variant="label" color="textMuted" style={styles.flex}>
              {text}
            </AppText>
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

function StepProgress({ step }: { step: number }) {
  const { colors } = useTheme();
  return (
    <View style={styles.progress}>
      {Array.from({ length: STEP_COUNT - 1 }, (_, i) => (
        <View
          key={i}
          style={[styles.progressSeg, { backgroundColor: i < step ? colors.primary : colors.surfaceAlt }]}
        />
      ))}
    </View>
  );
}

function StepTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.titleBlock}>
      <AppText variant="title">{title}</AppText>
      {subtitle ? (
        <AppText variant="body" color="textMuted">
          {subtitle}
        </AppText>
      ) : null}
    </View>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Card style={styles.field}>
      <AppText variant="label" color="textMuted">
        {label}
      </AppText>
      {children}
    </Card>
  );
}

function GoalWeightHint({ goal, weight, goalWeight }: { goal: Goal; weight: number; goalWeight: number }) {
  let text: string | null = null;
  if (goal === 'fat_loss' && goalWeight >= weight) {
    text = 'Your goal weight is not below your current weight. If you want to maintain, Lean Toning is a better fit.';
  } else if (goal === 'muscle_gain' && goalWeight <= weight) {
    text = 'For muscle gain, set a goal weight a little above your current weight.';
  }
  if (!text) return null;
  return (
    <Card variant="primary">
      <AppText variant="label" color="primary">
        {text}
      </AppText>
    </Card>
  );
}

function PlanSummary({ profile }: { profile: Profile }) {
  const { colors } = useTheme();
  const t = calculateTargets(profile);
  const diff = Math.abs(profile.currentWeightKg - profile.goalWeightKg);
  const goalAdjust = t.baseCalories - t.tdee;

  let timeline: string;
  if (profile.goal === 'lean_toning' || diff < 0.5) {
    timeline = 'For toning, the scale may barely move while your shape changes — progress photos and strength gains tell the real story.';
  } else if (profile.goal === 'fat_loss') {
    const fast = Math.ceil(diff / (profile.currentWeightKg * 0.0075));
    const slow = Math.ceil(diff / (profile.currentWeightKg * 0.005));
    timeline = `At a healthy 0.5–0.75% of body weight per week, you could reach ${profile.goalWeightKg} kg in about ${fast}–${slow} weeks.`;
  } else {
    const weeks = Math.ceil(diff / (profile.currentWeightKg * 0.0035));
    timeline = `Gaining ~0.25–0.5% per week keeps it lean — expect to reach ${profile.goalWeightKg} kg in roughly ${weeks} weeks.`;
  }

  const macros = [
    { label: 'Protein', grams: t.protein, kcal: t.protein * 4, color: colors.protein },
    { label: 'Carbs', grams: t.carbs, kcal: t.carbs * 4, color: colors.carbs },
    { label: 'Fats', grams: t.fat, kcal: t.fat * 9, color: colors.fat },
  ];

  return (
    <>
      <StepTitle
        title={profile.name ? `Your plan is ready, ${profile.name}!` : 'Your plan is ready!'}
        subtitle="Built from your stats. Your weekly check-ins will fine-tune it."
      />
      <Card variant="ink" style={styles.planHero}>
        <AppText variant="overline" color={colors.onInk} style={styles.dim}>
          Daily calorie target
        </AppText>
        <AppText variant="statLarge" color={colors.onInk}>
          {t.calories.toLocaleString()} kcal
        </AppText>
        <View style={styles.macroRow}>
          {macros.map((m) => (
            <View key={m.label} style={styles.macroCell}>
              <View style={[styles.macroDot, { backgroundColor: m.color }]} />
              <AppText variant="stat" color={colors.onInk}>
                {m.grams} g
              </AppText>
              <AppText variant="caption" color={colors.onInk} style={styles.dim}>
                {m.label} · {Math.round((m.kcal / t.calories) * 100)}%
              </AppText>
            </View>
          ))}
        </View>
      </Card>

      <Card style={styles.mathCard}>
        <AppText variant="label" color="textMuted">
          How we calculated it
        </AppText>
        <MathRow label="Resting metabolism (Mifflin-St Jeor)" value={`${t.bmr.toLocaleString()} kcal`} />
        <MathRow label="Daily burn with activity (TDEE)" value={`${t.tdee.toLocaleString()} kcal`} />
        <MathRow
          label={profile.goal === 'muscle_gain' ? 'Lean-gain surplus' : 'Goal deficit'}
          value={`${goalAdjust > 0 ? '+' : '−'}${Math.abs(goalAdjust).toLocaleString()} kcal`}
        />
        <MathRow
          label="Protein"
          value={`${(t.protein / profile.currentWeightKg).toFixed(1)} g per kg`}
        />
      </Card>

      <Card variant="success">
        <AppText variant="bodyStrong" color="success">
          Training plan: {WORKOUT_PLAN.length}-day Upper / Lower split (a 3-day Full Body option is in Settings)
        </AppText>
        <AppText variant="label" color="textMuted" style={styles.mt4}>
          {WORKOUT_PLAN.map((d) => d.shortName).join(' · ')} — about 55 minutes each, with warm-ups, rest timers
          and form tips built in.
        </AppText>
      </Card>

      <AppText variant="body" color="textMuted">
        {timeline}
      </AppText>
    </>
  );
}

function MathRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.mathRow}>
      <AppText variant="body" color="textMuted" style={styles.flex}>
        {label}
      </AppText>
      <AppText variant="bodyStrong">{value}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { alignItems: 'center', gap: spacing.sm },
  welcomeContent: { justifyContent: 'center', flexGrow: 1 },
  welcome: { gap: spacing.xxl, paddingTop: spacing.xl },
  logo: { alignSelf: 'center' },
  welcomeTitle: { marginTop: spacing.xs },
  noteWrap: { marginTop: spacing.md },
  features: { gap: spacing.md },
  feature: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  featureIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  stepBody: { gap: spacing.lg },
  progress: { flexDirection: 'row', gap: 6, paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  progressSeg: { flex: 1, height: 5, borderRadius: 3 },
  titleBlock: { gap: spacing.sm, marginBottom: spacing.xs },
  sectionGap: { marginTop: spacing.md },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  field: { gap: spacing.md },
  footer: { paddingHorizontal: spacing.xl, paddingTop: spacing.md },
  footerRow: { flexDirection: 'row', gap: spacing.md },
  planHero: { gap: spacing.sm, padding: spacing.xl },
  dim: { opacity: 0.7 },
  macroRow: { flexDirection: 'row', marginTop: spacing.md, gap: spacing.sm },
  macroCell: { flex: 1, gap: 2 },
  macroDot: { width: 10, height: 10, borderRadius: radius.pill, marginBottom: 4 },
  mathCard: { gap: spacing.sm },
  mathRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  mt4: { marginTop: 4 },
});
