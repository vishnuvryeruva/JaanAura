import { router } from 'expo-router';
import { BookOpen, CheckCircle2, ChevronDown, ChevronRight, Clock, Play, Sparkles, Trash2, Trophy } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { radius, spacing } from '@/constants/theme';
import { findWorkoutDay, getExercise, PROGRAMS, TRAINING_PRINCIPLES } from '@/data/workoutPlans';
import { useNow, usePlan } from '@/hooks/useDerived';
import { useTheme } from '@/hooks/useTheme';
import { confirm } from '@/lib/confirm';
import { haptics } from '@/lib/haptics';
import { addDays, formatDuration, formatShort, relativeDayLabel, startOfWeek, todayKey } from '@/lib/dates';
import { completedSetCount, nextWorkoutDay, sessionPRs, sessionsThisWeek, sessionVolume } from '@/lib/workout';
import { useFitnessStore } from '@/store/useFitnessStore';

const WEEK_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function WorkoutScreen() {
  const { colors } = useTheme();
  const today = todayKey();
  const history = useFitnessStore((s) => s.history);
  const activeSession = useFitnessStore((s) => s.activeSession);
  const deleteSession = useFitnessStore((s) => s.deleteSession);
  const startSession = useFitnessStore((s) => s.startSession);
  const [showPrinciples, setShowPrinciples] = useState(false);
  const now = useNow(1000, activeSession !== null);
  const plan = usePlan();
  const program = PROGRAMS[useFitnessStore((s) => s.programId)];
  const isCustom = useFitnessStore((s) => s.customPlan !== null);

  const next = nextWorkoutDay(history, plan);
  const thisWeek = sessionsThisWeek(history, today);
  const weekStart = startOfWeek(today);
  const weekDays = WEEK_LABELS.map((label, i) => {
    const date = addDays(weekStart, i);
    return { label, date, done: history.some((s) => s.date === date), isToday: date === today };
  });
  const activeDay = activeSession ? findWorkoutDay(activeSession.dayId, plan) : undefined;
  const open = (dayId: string) => router.push({ pathname: '/workout/[dayId]', params: { dayId } });

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(400)}>
        <AppText variant="display">Training</AppText>
        <AppText variant="body" color="textMuted">
          {plan.length}-day {program.name} split{isCustom ? ' · personalised' : ''} · progressive overload
        </AppText>
      </Animated.View>

      <PressableScale onPress={() => router.push('/coach')} haptic="selection" scaleTo={0.99}>
        <Card variant="primary" style={styles.coachCard}>
          <Sparkles size={18} color={colors.primary} strokeWidth={2.4} />
          <AppText variant="label" style={styles.flex}>
            Ask Aura to swap exercises, reorder a day, switch to a 3-day plan or go home-workout mode.
          </AppText>
          <ChevronRight size={16} color={colors.primary} />
        </Card>
      </PressableScale>

      {activeSession && activeDay ? (
        <Animated.View entering={FadeIn}>
          <PressableScale onPress={() => open(activeDay.id)} haptic="light">
            <Card variant="success" style={styles.liveCard}>
              <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
              <View style={styles.flex}>
                <AppText variant="bodyStrong">Workout in progress</AppText>
                <AppText variant="caption" color="textMuted">
                  {activeDay.name} · {formatDuration((now - new Date(activeSession.startedAt).getTime()) / 1000)}
                </AppText>
              </View>
              <AppText variant="label" color="success">
                Resume
              </AppText>
              <ChevronRight size={16} color={colors.success} />
            </Card>
          </PressableScale>
        </Animated.View>
      ) : null}

      <Animated.View entering={FadeInDown.delay(60).duration(400)}>
        <Card style={styles.week}>
          <View style={styles.rowBetween}>
            <AppText variant="heading">This week</AppText>
            <AppText variant="label" color={thisWeek.length >= plan.length ? 'success' : 'textMuted'}>
              {Math.min(thisWeek.length, plan.length)} of {plan.length} workouts
            </AppText>
          </View>
          <View style={styles.weekRow}>
            {weekDays.map((d) => (
              <View key={d.date} style={styles.weekDay}>
                <View
                  style={[
                    styles.weekDot,
                    {
                      backgroundColor: d.done ? colors.success : colors.surfaceAlt,
                      borderColor: d.isToday ? colors.primary : 'transparent',
                    },
                  ]}>
                  {d.done ? <CheckCircle2 size={16} color="#FFFFFF" strokeWidth={2.6} /> : null}
                </View>
                <AppText variant="caption" color={d.isToday ? 'primary' : 'textFaint'} weight="700">
                  {d.label}
                </AppText>
              </View>
            ))}
          </View>
        </Card>
      </Animated.View>

      {!activeSession ? (
        <Animated.View entering={FadeInDown.delay(120).duration(400)}>
          <Card variant="ink" style={styles.hero}>
            <AppText variant="overline" color={colors.primary}>
              Up next
            </AppText>
            <AppText variant="title" color={colors.onInk}>
              {next.name}
            </AppText>
            <AppText variant="body" color={colors.onInk} style={styles.dim}>
              {next.focus} · {next.slots.length} exercises · ~{next.estimatedMinutes} min
            </AppText>
            <Button
              label="Start workout"
              icon={Play}
              onPress={() => {
                haptics.success();
                startSession(next.id);
                open(next.id);
              }}
              style={styles.heroBtn}
            />
          </Card>
        </Animated.View>
      ) : null}

      <SectionHeader title="Your weekly split" subtitle="Tap a day to view exercises or start it" />
      {plan.map((day, i) => {
        const last = history.find((s) => s.dayId === day.id);
        const names = day.slots.map((s) => getExercise(s.primaryId).name);
        return (
          <Animated.View key={day.id} entering={FadeInDown.delay(160 + i * 60).duration(400)}>
            <PressableScale onPress={() => open(day.id)} haptic="selection" scaleTo={0.98}>
              <Card style={styles.dayCard}>
                <View style={[styles.dayNum, { backgroundColor: day.id === next.id ? colors.primary : colors.primarySoft }]}>
                  <AppText variant="heading" color={day.id === next.id ? colors.onPrimary : colors.primary}>
                    {i + 1}
                  </AppText>
                </View>
                <View style={styles.flex}>
                  <View style={styles.rowBetween}>
                    <AppText variant="subheading">{day.name}</AppText>
                    <AppText variant="caption" color="textFaint">
                      {day.suggestedWeekday}
                    </AppText>
                  </View>
                  <AppText variant="label" color="primary">
                    {day.focus}
                  </AppText>
                  <AppText variant="caption" color="textMuted" numberOfLines={2} style={styles.mt4}>
                    {names.slice(0, 3).join(' · ')}
                    {names.length > 3 ? ` +${names.length - 3} more` : ''}
                  </AppText>
                  <AppText variant="caption" color={last ? 'success' : 'textFaint'} style={styles.mt4}>
                    {last ? `Last done ${relativeDayLabel(last.date).toLowerCase()}` : 'Not done yet'}
                  </AppText>
                </View>
                <ChevronRight size={18} color={colors.textFaint} />
              </Card>
            </PressableScale>
          </Animated.View>
        );
      })}

      <Pressable onPress={() => setShowPrinciples((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: showPrinciples }}>
        <Card variant="tinted" style={styles.principlesHead}>
          <BookOpen size={18} color={colors.primary} strokeWidth={2.2} />
          <AppText variant="bodyStrong" style={styles.flex}>
            The science behind your plan
          </AppText>
          <View style={{ transform: [{ rotate: showPrinciples ? '180deg' : '0deg' }] }}>
            <ChevronDown size={18} color={colors.textMuted} />
          </View>
        </Card>
      </Pressable>
      {showPrinciples
        ? TRAINING_PRINCIPLES.map((p, i) => (
            <Animated.View key={p.title} entering={FadeInDown.delay(i * 60).duration(300)}>
              <Card style={styles.principle}>
                <AppText variant="bodyStrong">{p.title}</AppText>
                <AppText variant="body" color="textMuted">
                  {p.body}
                </AppText>
              </Card>
            </Animated.View>
          ))
        : null}

      {history.length > 0 ? (
        <>
          <SectionHeader title="Recent workouts" subtitle={`${history.length} completed in total`} />
          {history.slice(0, 6).map((session) => {
            const day = findWorkoutDay(session.dayId, plan);
            const prs = sessionPRs(session, history).length;
            const minutes = session.finishedAt
              ? Math.round((new Date(session.finishedAt).getTime() - new Date(session.startedAt).getTime()) / 60000)
              : null;
            return (
              <Card key={session.id} style={styles.recent}>
                <View style={styles.flex}>
                  <AppText variant="bodyStrong">{day?.name ?? 'Workout'}</AppText>
                  <View style={styles.recentMeta}>
                    <AppText variant="caption" color="textMuted">
                      {formatShort(session.date)}
                    </AppText>
                    {minutes !== null ? (
                      <View style={styles.metaItem}>
                        <Clock size={12} color={colors.textMuted} />
                        <AppText variant="caption" color="textMuted">
                          {minutes} min
                        </AppText>
                      </View>
                    ) : null}
                    <AppText variant="caption" color="textMuted">
                      {completedSetCount(session)} sets · {Math.round(sessionVolume(session)).toLocaleString()} kg
                    </AppText>
                  </View>
                </View>
                {prs > 0 ? (
                  <View style={[styles.prPill, { backgroundColor: colors.primarySoft }]}>
                    <Trophy size={12} color={colors.primary} strokeWidth={2.5} />
                    <AppText variant="caption" weight="800" color="primary">
                      {prs} PR{prs === 1 ? '' : 's'}
                    </AppText>
                  </View>
                ) : null}
                <Pressable
                  hitSlop={10}
                  accessibilityLabel="Delete workout"
                  onPress={async () => {
                    const ok = await confirm({
                      title: 'Delete this workout?',
                      message: 'It will be removed from your history and strength stats.',
                      confirmText: 'Delete',
                      destructive: true,
                    });
                    if (ok) deleteSession(session.id);
                  }}>
                  <Trash2 size={16} color={colors.textFaint} />
                </Pressable>
              </Card>
            );
          })}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  liveCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  coachCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  liveDot: { width: 10, height: 10, borderRadius: 5 },
  week: { gap: spacing.md },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  weekDay: { alignItems: 'center', gap: 6 },
  weekDot: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  hero: { gap: spacing.xs, padding: spacing.xl },
  heroBtn: { marginTop: spacing.md, alignSelf: 'flex-start' },
  dim: { opacity: 0.75 },
  dayCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  dayNum: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  mt4: { marginTop: 4 },
  principlesHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  principle: { gap: spacing.xs },
  recent: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  recentMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md, marginTop: 2 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  prPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill },
});
