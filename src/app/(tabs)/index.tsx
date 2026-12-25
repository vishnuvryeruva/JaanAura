import { router } from 'expo-router';
import {
  Cake,
  CheckCircle2,
  ChevronRight,
  Dumbbell,
  Flame,
  Play,
  Quote,
  Scale,
  Settings,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { MacroSummary } from '@/components/nutrition/MacroSummary';
import { CycleCard } from '@/components/today/CycleCard';
import { HabitsCard } from '@/components/today/HabitsCard';
import { ReadinessCard } from '@/components/today/ReadinessCard';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { fonts, radius, spacing } from '@/constants/theme';
import { findWorkoutDay } from '@/data/workoutPlans';
import { quoteForDate } from '@/data/quotes';
import { useDayFood, usePlan, useTargets } from '@/hooks/useDerived';
import { useTheme } from '@/hooks/useTheme';
import { formatLong, greetingForHour, todayKey } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { mealForTime, mealLabel } from '@/lib/nutrition';
import { latestTrendWeight } from '@/lib/progress';
import { nextWorkoutDay, weekStreak } from '@/lib/workout';
import { useFitnessStore } from '@/store/useFitnessStore';

const enter = (i: number) => FadeInDown.delay(60 * i).duration(450);

export default function TodayScreen() {
  const { colors } = useTheme();
  const date = todayKey();
  const profile = useFitnessStore((s) => s.profile);
  const birthdayMode = useFitnessStore((s) => s.settings.birthdayMode);
  const history = useFitnessStore((s) => s.history);
  const activeSession = useFitnessStore((s) => s.activeSession);
  const startSession = useFitnessStore((s) => s.startSession);
  const weights = useFitnessStore((s) => s.weights);
  const targets = useTargets();
  const { totals } = useDayFood(date);
  const plan = usePlan();

  const quote = quoteForDate(new Date());
  const streak = weekStreak(history, date);
  const doneToday = history.find((s) => s.date === date);
  const nextDay = nextWorkoutDay(history, plan);
  const activeDay = activeSession ? findWorkoutDay(activeSession.dayId, plan) : undefined;
  const meal = mealForTime();
  const todayWeight = weights.find((w) => w.date === date);
  const trend = latestTrendWeight(weights);

  const workoutCard = activeDay
    ? { eyebrow: 'In progress', title: activeDay.name, cta: 'Resume workout', dayId: activeDay.id, done: false }
    : doneToday
      ? {
          eyebrow: 'Done today',
          title: findWorkoutDay(doneToday.dayId, plan)?.name ?? 'Workout',
          cta: `Next: ${nextDay.shortName}`,
          dayId: nextDay.id,
          done: true,
        }
      : { eyebrow: 'Today\u2019s workout', title: nextDay.name, cta: 'Start workout', dayId: nextDay.id, done: false, start: true };

  const openWorkout = () => {
    if ('start' in workoutCard) {
      haptics.success();
      startSession(workoutCard.dayId);
    }
    router.push({ pathname: '/workout/[dayId]', params: { dayId: workoutCard.dayId } });
  };

  return (
    <Screen>
      <Animated.View entering={enter(0)} style={styles.header}>
        <View style={styles.flex}>
          <AppText variant="label" color="textMuted">
            {greetingForHour()},
          </AppText>
          <AppText variant="display" numberOfLines={1}>
            {profile?.name || 'there'}
          </AppText>
          <AppText variant="label" color="textFaint">
            {formatLong(date)}
          </AppText>
        </View>
        <IconButton icon={Settings} accessibilityLabel="Settings" onPress={() => router.push('/settings')} />
      </Animated.View>

      <Animated.View entering={enter(1)}>
        <PressableScale onPress={() => router.push('/coach')} haptic="light" scaleTo={0.99}>
          <Card variant="ink" style={styles.coach}>
            <View style={[styles.quickIcon, styles.noMb, { backgroundColor: colors.primary }]}>
              <Sparkles size={20} color="#FFFFFF" strokeWidth={2.4} />
            </View>
            <View style={styles.flex}>
              <AppText variant="bodyStrong" color={colors.onInk}>
                Ask Aura, your coach
              </AppText>
              <AppText variant="caption" color={colors.onInk} style={styles.dim}>
                “Log 2 rotis and dal” · “I only have dumbbells today” · “What should I eat for dinner?”
              </AppText>
            </View>
            <ChevronRight size={18} color={colors.onInk} />
          </Card>
        </PressableScale>
      </Animated.View>

      {birthdayMode || streak > 0 ? (
        <Animated.View entering={enter(1)} style={styles.badges}>
          {birthdayMode ? (
            <PressableScale
              onPress={() => router.push('/note')}
              accessibilityLabel="Open birthday note"
              style={[styles.badge, { backgroundColor: colors.primary }]}>
              <Cake size={15} color={colors.onPrimary} strokeWidth={2.4} />
              <AppText variant="label" color={colors.onPrimary}>
                Birthday special
              </AppText>
            </PressableScale>
          ) : null}
          {streak > 0 ? (
            <View style={[styles.badge, { backgroundColor: colors.warningSoft }]}>
              <Flame size={15} color={colors.warning} strokeWidth={2.4} />
              <AppText variant="label" color="warning">
                {streak}-week training streak
              </AppText>
            </View>
          ) : null}
        </Animated.View>
      ) : null}

      <Animated.View entering={enter(2)}>
        <Card variant="tinted" style={styles.quote}>
          <Quote size={18} color={colors.primary} strokeWidth={2.4} />
          <View style={styles.flex}>
            <AppText style={[styles.quoteText, { fontFamily: fonts.serif }]}>{quote.text}</AppText>
            {quote.author ? (
              <AppText variant="caption" color="textMuted" style={styles.mt4}>
                — {quote.author}
              </AppText>
            ) : null}
          </View>
        </Card>
      </Animated.View>

      <Animated.View entering={enter(3)}>
        <ReadinessCard date={date} />
      </Animated.View>

      <Animated.View entering={enter(3)}>
        <CycleCard date={date} />
      </Animated.View>

      {targets ? (
        <Animated.View entering={enter(3)}>
          <PressableScale onPress={() => router.navigate('/nutrition')} haptic="selection" scaleTo={0.99}>
            <Card style={styles.gapMd}>
              <View style={styles.rowBetween}>
                <AppText variant="heading">Fuel today</AppText>
                <ChevronRight size={18} color={colors.textFaint} />
              </View>
              <MacroSummary totals={totals} targets={targets} />
            </Card>
          </PressableScale>
        </Animated.View>
      ) : null}

      <Animated.View entering={enter(4)} style={styles.quickRow}>
        <PressableScale
          style={styles.flex}
          haptic="light"
          onPress={openWorkout}>
          <Card variant="ink" style={styles.quickCard}>
            <View style={[styles.quickIcon, { backgroundColor: workoutCard.done ? colors.success : colors.primary }]}>
              {workoutCard.done ? (
                <CheckCircle2 size={20} color="#FFFFFF" strokeWidth={2.4} />
              ) : (
                <Dumbbell size={20} color="#FFFFFF" strokeWidth={2.4} />
              )}
            </View>
            <AppText variant="overline" color={colors.onInk} style={styles.dim}>
              {workoutCard.eyebrow}
            </AppText>
            <AppText variant="subheading" color={colors.onInk} numberOfLines={2}>
              {workoutCard.title}
            </AppText>
            <View style={styles.ctaRow}>
              <AppText variant="label" color={workoutCard.done ? colors.success : colors.primary}>
                {workoutCard.cta}
              </AppText>
              <Play size={12} color={workoutCard.done ? colors.success : colors.primary} fill={workoutCard.done ? colors.success : colors.primary} />
            </View>
          </Card>
        </PressableScale>

        <PressableScale
          style={styles.flex}
          haptic="light"
          onPress={() => router.push({ pathname: '/food/add', params: { meal, date } })}>
          <Card variant="primary" style={styles.quickCard}>
            <View style={[styles.quickIcon, { backgroundColor: colors.primary }]}>
              <UtensilsCrossed size={20} color="#FFFFFF" strokeWidth={2.4} />
            </View>
            <AppText variant="overline" color="primary">
              Log Indian meal
            </AppText>
            <AppText variant="subheading" numberOfLines={2}>
              {mealLabel(meal)}
            </AppText>
            <View style={styles.ctaRow}>
              <AppText variant="label" color="primary">
                Add food
              </AppText>
              <ChevronRight size={14} color={colors.primary} strokeWidth={2.6} />
            </View>
          </Card>
        </PressableScale>
      </Animated.View>

      <Animated.View entering={enter(5)}>
        <HabitsCard date={date} />
      </Animated.View>

      <Animated.View entering={enter(6)}>
        <PressableScale onPress={() => router.push('/weigh-in')} haptic="selection" scaleTo={0.99}>
          <Card style={styles.weighIn}>
            <View style={[styles.quickIcon, { backgroundColor: colors.successSoft }]}>
              <Scale size={20} color={colors.success} strokeWidth={2.2} />
            </View>
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{todayWeight ? 'Weighed in today' : 'Morning weigh-in'}</AppText>
              <AppText variant="caption" color="textMuted">
                {todayWeight
                  ? `${todayWeight.weightKg} kg${trend ? ` · 7-day average ${trend.toFixed(1)} kg` : ''}`
                  : 'Weigh yourself after waking up for the most accurate trend.'}
              </AppText>
            </View>
            <AppText variant="label" color="primary">
              {todayWeight ? 'Edit' : 'Log'}
            </AppText>
          </Card>
        </PressableScale>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  quote: { flexDirection: 'row', gap: spacing.md },
  quoteText: { fontSize: 16, lineHeight: 24, fontStyle: 'italic' },
  mt4: { marginTop: 4 },
  gapMd: { gap: spacing.md },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  quickRow: { flexDirection: 'row', gap: spacing.md },
  quickCard: { gap: 6, minHeight: 168 },
  quickIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  dim: { opacity: 0.7 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 'auto' },
  weighIn: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  coach: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  noMb: { marginBottom: 0 },
});
