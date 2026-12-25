import { router, useLocalSearchParams } from 'expo-router';
import { BatteryLow, ChevronLeft, Clock, Flag, Play, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExerciseCard } from '@/components/workout/ExerciseCard';
import { RestTimerBar } from '@/components/workout/RestTimerBar';
import { WorkoutSummary, type WorkoutSummaryData } from '@/components/workout/WorkoutSummary';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { toast } from '@/components/ui/Toast';
import { radius, spacing } from '@/constants/theme';
import { findWorkoutDay, getExercise, getWorkoutDay } from '@/data/workoutPlans';
import { useNow, usePlan, useReadiness } from '@/hooks/useDerived';
import { useTheme } from '@/hooks/useTheme';
import { confirm } from '@/lib/confirm';
import { formatDuration } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { exportWorkoutToWatch } from '@/lib/health';
import { lastPerformance, sessionPRs, sessionVolume, completedSetCount } from '@/lib/workout';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useRestTimer } from '@/store/useRestTimer';

export default function WorkoutSessionScreen() {
  const { dayId } = useLocalSearchParams<{ dayId: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const plan = usePlan();
  const day = getWorkoutDay(dayId, plan);
  const readiness = useReadiness();
  const lightenSession = useFitnessStore((s) => s.lightenSession);
  const [lightened, setLightened] = useState(false);

  const activeSession = useFitnessStore((s) => s.activeSession);
  const history = useFitnessStore((s) => s.history);
  const swaps = useFitnessStore((s) => s.swaps);
  const startSession = useFitnessStore((s) => s.startSession);
  const finishSession = useFitnessStore((s) => s.finishSession);
  const discardSession = useFitnessStore((s) => s.discardSession);
  const swapExercise = useFitnessStore((s) => s.swapExercise);
  const stopTimer = useRestTimer((s) => s.stop);
  const [summary, setSummary] = useState<WorkoutSummaryData | null>(null);

  const active = activeSession?.dayId === dayId ? activeSession : null;
  const otherActive = activeSession && !active ? activeSession : null;
  const now = useNow(1000, active !== null);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/workout'));

  if (!day) {
    return (
      <Screen>
        <EmptyState
          icon={Flag}
          title="Workout not found"
          message="This workout day doesn't exist in your plan."
          actionLabel="Back to training"
          onAction={() => router.replace('/workout')}
        />
      </Screen>
    );
  }

  const allSets = active?.exercises.flatMap((e) => e.sets) ?? [];
  const doneSets = allSets.filter((s) => s.done).length;
  const elapsed = active ? (now - new Date(active.startedAt).getTime()) / 1000 : 0;

  const start = async () => {
    if (otherActive) {
      const otherName = findWorkoutDay(otherActive.dayId, plan)?.name ?? 'another workout';
      const ok = await confirm({
        title: `${otherName} is still in progress`,
        message: `Discard it and start ${day.name} instead?`,
        confirmText: 'Discard & start',
        destructive: true,
      });
      if (!ok) return;
    }
    haptics.success();
    startSession(day.id);
  };

  const discard = async () => {
    const ok = await confirm({
      title: 'Discard this workout?',
      message: 'Logged sets from this session will be lost.',
      confirmText: 'Discard',
      destructive: true,
    });
    if (!ok) return;
    stopTimer();
    discardSession();
    goBack();
  };

  const finish = async () => {
    if (!active) return;
    if (doneSets === 0) {
      const ok = await confirm({
        title: 'No sets completed yet',
        message: 'Tick off at least one set to save this workout. Discard it instead?',
        confirmText: 'Discard',
        destructive: true,
      });
      if (ok) {
        stopTimer();
        discardSession();
        goBack();
      }
      return;
    }
    if (doneSets < allSets.length) {
      const ok = await confirm({
        title: 'Finish workout?',
        message: `${allSets.length - doneSets} set${allSets.length - doneSets === 1 ? ' is' : 's are'} not ticked off. Only completed sets will be saved.`,
        confirmText: 'Finish',
      });
      if (!ok) return;
    }
    const before = history;
    const saved = finishSession();
    stopTimer();
    if (!saved) return;
    void exportWorkoutToWatch(saved);
    haptics.success();
    setSummary({
      dayName: day.name,
      durationSec: saved.finishedAt
        ? (new Date(saved.finishedAt).getTime() - new Date(saved.startedAt).getTime()) / 1000
        : 0,
      sets: completedSetCount(saved),
      volumeKg: sessionVolume(saved),
      prs: sessionPRs(saved, before),
    });
  };

  const swap = async (slotId: string) => {
    const ex = active?.exercises.find((e) => e.slotId === slotId);
    if (ex && ex.sets.some((s) => s.done)) {
      const slot = day.slots.find((s) => s.id === slotId);
      const target = slot ? getExercise(ex.usingAlternative ? slot.primaryId : slot.alternativeId).name : 'the alternative';
      const ok = await confirm({
        title: `Swap to ${target}?`,
        message: 'Sets you have logged for this exercise will be cleared.',
        confirmText: 'Swap',
      });
      if (!ok) return;
    }
    haptics.light();
    swapExercise(slotId);
  };

  const header = (
    <View style={[styles.header, { borderBottomColor: colors.border }]}>
      <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={goBack} />
      <View style={styles.flex}>
        <AppText variant="heading" numberOfLines={1}>
          {day.name}
        </AppText>
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {day.focus}
        </AppText>
      </View>
      {active ? (
        <>
          <View style={[styles.timerPill, { backgroundColor: colors.successSoft }]}>
            <Clock size={14} color={colors.success} strokeWidth={2.5} />
            <AppText variant="label" color="success" style={styles.tabular}>
              {formatDuration(elapsed)}
            </AppText>
          </View>
          <IconButton icon={Trash2} accessibilityLabel="Discard workout" onPress={discard} color={colors.danger} />
        </>
      ) : null}
    </View>
  );

  const footer = (
    <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md, backgroundColor: colors.background }]}>
      <RestTimerBar />
      <View style={styles.footerInner}>
        {active ? (
          <Button
            label={`Finish workout · ${doneSets}/${allSets.length} sets`}
            icon={Flag}
            variant="success"
            size="lg"
            fullWidth
            onPress={finish}
          />
        ) : (
          <Button label="Start workout" icon={Play} size="lg" fullWidth onPress={start} />
        )}
      </View>
    </View>
  );

  return (
    <>
      <Screen header={header} footer={footer} contentStyle={styles.content}>
        {!active ? (
          <Animated.View entering={FadeInDown.duration(400)}>
            <Card variant="ink" style={styles.intro}>
              <AppText variant="overline" color={colors.onInk} style={styles.dim}>
                {day.suggestedWeekday} · ~{day.estimatedMinutes} min · {day.slots.length} exercises
              </AppText>
              <AppText variant="body" color={colors.onInk}>
                {day.description}
              </AppText>
              <AppText variant="caption" color={colors.onInk} style={styles.dim}>
                Training at home? Tap “Home swap” on any exercise for a dumbbell, band or bodyweight alternative.
              </AppText>
            </Card>
          </Animated.View>
        ) : null}

        {readiness?.band === 'recover' && !lightened ? (
          <Card variant="primary" style={styles.otherActive}>
            <View style={styles.readinessRow}>
              <BatteryLow size={18} color={colors.primary} strokeWidth={2.4} />
              <AppText variant="bodyStrong" color="primary" style={styles.flex}>
                Readiness {readiness.score}/100 — go lighter today
              </AppText>
            </View>
            <AppText variant="caption" color="textMuted">
              Drop one set per exercise and stop 2–3 reps short of failure. You&apos;ll still keep your progress.
            </AppText>
            {active ? (
              <Button
                label="Lighten this session"
                size="sm"
                onPress={() => {
                  const n = lightenSession();
                  setLightened(true);
                  haptics.success();
                  toast(n > 0 ? `Removed ${n} set${n === 1 ? '' : 's'} — easy does it` : 'Already a light session');
                }}
              />
            ) : null}
          </Card>
        ) : null}

        {otherActive ? (
          <Card variant="primary" style={styles.otherActive}>
            <AppText variant="bodyStrong" color="primary">
              {findWorkoutDay(otherActive.dayId, plan)?.name} is still in progress
            </AppText>
            <Button
              label="Resume it"
              size="sm"
              variant="primary"
              onPress={() => router.replace({ pathname: '/workout/[dayId]', params: { dayId: otherActive.dayId } })}
            />
          </Card>
        ) : null}

        {day.slots.map((slot, i) => {
          const sessionEx = active?.exercises.find((e) => e.slotId === slot.id) ?? null;
          const usingAlt = sessionEx ? sessionEx.usingAlternative : (swaps[slot.id] ?? false);
          const exerciseId = usingAlt ? slot.alternativeId : slot.primaryId;
          return (
            <Animated.View key={slot.id} entering={FadeInDown.delay(60 * i).duration(400)}>
              <ExerciseCard
                index={i}
                slot={slot}
                usingAlternative={usingAlt}
                sessionExercise={sessionEx}
                last={lastPerformance(history, exerciseId)}
                onSwap={() => swap(slot.id)}
              />
            </Animated.View>
          );
        })}
      </Screen>
      <WorkoutSummary
        data={summary}
        onClose={() => {
          setSummary(null);
          goBack();
        }}
      />
    </>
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
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  tabular: { fontVariant: ['tabular-nums'] },
  content: { paddingBottom: spacing.xxxl },
  intro: { gap: spacing.sm },
  dim: { opacity: 0.7 },
  otherActive: { gap: spacing.sm, alignItems: 'flex-start' },
  readinessRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  footer: { paddingTop: spacing.sm },
  footerInner: { paddingHorizontal: spacing.xl },
});
