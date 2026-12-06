import { router } from 'expo-router';
import {
  Award,
  ClipboardCheck,
  Dumbbell,
  Flame,
  Lock,
  Medal,
  Plus,
  Scale,
  Trash2,
  TrendingDown,
  TrendingUp,
  Trophy,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { StatusPill } from '@/components/progress/StatusPill';
import { WeightChart } from '@/components/progress/WeightChart';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { addDays, daysBetween, formatShort, relativeDayLabel, todayKey } from '@/lib/dates';
import { latestTrendWeight, sortWeights, withMovingAverage } from '@/lib/progress';
import { formatSet, formatWeight, sessionPRs, sessionVolume, topLifts, weekStreak } from '@/lib/workout';
import { useFitnessStore } from '@/store/useFitnessStore';

type Range = '14' | '30' | '90' | 'all';

const MILESTONES = [
  { count: 1, label: 'First workout' },
  { count: 10, label: '10 workouts' },
  { count: 25, label: '25 workouts' },
  { count: 50, label: '50 workouts' },
  { count: 100, label: 'Century club' },
];

export default function ProgressScreen() {
  const { colors } = useTheme();
  const today = todayKey();
  const profile = useFitnessStore((s) => s.profile);
  const weights = useFitnessStore((s) => s.weights);
  const history = useFitnessStore((s) => s.history);
  const checkIns = useFitnessStore((s) => s.checkIns);
  const calorieAdjustment = useFitnessStore((s) => s.settings.calorieAdjustment);
  const deleteWeight = useFitnessStore((s) => s.deleteWeight);
  const runCheckIn = useFitnessStore((s) => s.runCheckIn);
  const [range, setRange] = useState<Range>('30');

  const sorted = sortWeights(weights);
  const trendPoints = withMovingAverage(weights);
  const visiblePoints =
    range === 'all' ? trendPoints : trendPoints.filter((p) => p.date > addDays(today, -Number(range)));

  const trend = latestTrendWeight(weights);
  const start = profile?.startWeightKg ?? sorted[0]?.weightKg;
  const change = trend !== null && start !== undefined ? trend - start : null;
  const toGo = trend !== null && profile ? profile.goalWeightKg - trend : null;

  const lastCheckIn = checkIns[0];
  const daysSinceCheckIn = lastCheckIn ? daysBetween(lastCheckIn.date, today) : null;

  const monthAgo = addDays(today, -30);
  const stats = {
    prCount: history.reduce((n, s) => n + sessionPRs(s, history).length, 0),
    volume: history.reduce((n, s) => n + sessionVolume(s), 0),
    lastMonth: history.filter((s) => s.date > monthAgo).length,
    streak: weekStreak(history, today),
    lifts: topLifts(history),
  };

  const startCheckIn = () => {
    const ci = runCheckIn();
    if (ci) router.push({ pathname: '/check-in', params: { id: ci.id } });
  };

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(400)}>
        <AppText variant="display">Progress</AppText>
        <AppText variant="body" color="textMuted">
          Trust the trend, not the day
        </AppText>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(60).duration(400)} style={styles.statGrid}>
        <StatTile label="Trend weight" value={trend !== null ? `${trend.toFixed(1)} kg` : '—'} hint="7-day average" />
        <StatTile
          label="Since start"
          value={change !== null ? `${change > 0 ? '+' : ''}${change.toFixed(1)} kg` : '—'}
          hint={start !== undefined ? `from ${formatWeight(start)} kg` : undefined}
          icon={change !== null && change < 0 ? TrendingDown : TrendingUp}
          good={
            change !== null && profile
              ? profile.goal === 'muscle_gain'
                ? change > 0
                : change < 0
              : undefined
          }
        />
        <StatTile label="Goal" value={profile ? `${formatWeight(profile.goalWeightKg)} kg` : '—'} />
        <StatTile
          label="To go"
          value={toGo !== null ? `${Math.abs(toGo).toFixed(1)} kg` : '—'}
          hint={toGo !== null && Math.abs(toGo) < 0.3 ? 'Goal reached!' : undefined}
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(120).duration(400)}>
        <Card style={styles.gap}>
          <View style={styles.rowBetween}>
            <AppText variant="heading">Body weight</AppText>
            <Button label="Log" icon={Plus} size="sm" onPress={() => router.push('/weigh-in')} />
          </View>
          <SegmentedControl<Range>
            value={range}
            onChange={setRange}
            options={[
              { value: '14', label: '2W' },
              { value: '30', label: '1M' },
              { value: '90', label: '3M' },
              { value: 'all', label: 'All' },
            ]}
          />
          {visiblePoints.length >= 2 ? (
            <WeightChart points={visiblePoints} goalWeight={profile?.goalWeightKg} />
          ) : (
            <EmptyState
              icon={Scale}
              title={weights.length === 0 ? 'No weigh-ins yet' : 'Keep logging'}
              message="Log your weight most mornings. After a few days you'll see your 7-day trend line smooth out the daily water swings."
              actionLabel="Log weight"
              onAction={() => router.push('/weigh-in')}
            />
          )}
        </Card>
      </Animated.View>

      {sorted.length > 0 ? (
        <Card style={styles.entries}>
          <AppText variant="label" color="textMuted">
            Recent weigh-ins
          </AppText>
          {[...sorted]
            .reverse()
            .slice(0, 5)
            .map((w) => (
              <View key={w.id} style={[styles.entryRow, { borderTopColor: colors.border }]}>
                <AppText variant="body" style={styles.flex}>
                  {relativeDayLabel(w.date)}
                </AppText>
                <AppText variant="bodyStrong">{w.weightKg.toFixed(1)} kg</AppText>
                <Pressable hitSlop={10} onPress={() => deleteWeight(w.id)} accessibilityLabel={`Delete weigh-in from ${formatShort(w.date)}`}>
                  <Trash2 size={16} color={colors.textFaint} />
                </Pressable>
              </View>
            ))}
        </Card>
      ) : null}

      <SectionHeader title="Weekly coach check-in" subtitle="Compares weekly averages to adjust your plan" />
      <Animated.View entering={FadeInDown.delay(180).duration(400)}>
        <Card variant="ink" style={styles.gap}>
          {lastCheckIn ? (
            <>
              <View style={styles.rowBetween}>
                <StatusPill status={lastCheckIn.status} />
                <AppText variant="caption" color={colors.onInk} style={styles.dim}>
                  {relativeDayLabel(lastCheckIn.date)}
                </AppText>
              </View>
              <AppText variant="subheading" color={colors.onInk}>
                {lastCheckIn.title}
              </AppText>
              <AppText variant="body" color={colors.onInk} style={styles.dim} numberOfLines={3}>
                {lastCheckIn.message}
              </AppText>
            </>
          ) : (
            <>
              <ClipboardCheck size={26} color={colors.primary} strokeWidth={2.2} />
              <AppText variant="subheading" color={colors.onInk}>
                Your first check-in
              </AppText>
              <AppText variant="body" color={colors.onInk} style={styles.dim}>
                Once a week, your coach compares this week&apos;s average weight with last week&apos;s and suggests small,
                science-backed calorie tweaks.
              </AppText>
            </>
          )}
          {calorieAdjustment !== 0 ? (
            <AppText variant="caption" color={colors.primary}>
              Current calorie adjustment: {calorieAdjustment > 0 ? '+' : ''}
              {calorieAdjustment} kcal/day
            </AppText>
          ) : null}
          <Button
            label={
              daysSinceCheckIn !== null && daysSinceCheckIn < 7
                ? `Check in again (next due in ${7 - daysSinceCheckIn}d)`
                : 'Run weekly check-in'
            }
            icon={ClipboardCheck}
            variant={daysSinceCheckIn !== null && daysSinceCheckIn < 7 ? 'secondary' : 'primary'}
            onPress={startCheckIn}
            style={styles.mt8}
          />
        </Card>
      </Animated.View>

      <SectionHeader title="Strength milestones" subtitle="Every rep logged adds up" />
      <View style={styles.statGrid}>
        <StatTile label="Workouts" value={String(history.length)} icon={Dumbbell} />
        <StatTile label="Last 30 days" value={String(stats.lastMonth)} icon={Flame} />
        <StatTile label="Total volume" value={`${Math.round(stats.volume / 1000 * 10) / 10} t`} hint="tonnes lifted" />
        <StatTile label="Personal records" value={String(stats.prCount)} icon={Trophy} />
      </View>

      <Card style={styles.gap}>
        <AppText variant="label" color="textMuted">
          Badges
        </AppText>
        <View style={styles.badges}>
          {MILESTONES.map((m) => {
            const unlocked = history.length >= m.count;
            return (
              <View key={m.count} style={styles.badge}>
                <View
                  style={[
                    styles.badgeIcon,
                    { backgroundColor: unlocked ? colors.primarySoft : colors.surfaceAlt },
                  ]}>
                  {unlocked ? (
                    <Medal size={22} color={colors.primary} strokeWidth={2.2} />
                  ) : (
                    <Lock size={18} color={colors.textFaint} strokeWidth={2.2} />
                  )}
                </View>
                <AppText variant="caption" align="center" color={unlocked ? 'text' : 'textFaint'} weight="600">
                  {m.label}
                </AppText>
              </View>
            );
          })}
        </View>
        {stats.streak > 0 ? (
          <AppText variant="caption" color="warning" weight="700">
            {stats.streak}-week training streak — keep it alive!
          </AppText>
        ) : null}
      </Card>

      <Card style={styles.gap}>
        <View style={styles.rowCenter}>
          <Award size={18} color={colors.primary} strokeWidth={2.2} />
          <AppText variant="heading">Top lifts</AppText>
        </View>
        {stats.lifts.length === 0 ? (
          <AppText variant="body" color="textMuted">
            Finish a workout with weights logged and your strongest sets will show up here.
          </AppText>
        ) : (
          stats.lifts.map((lift, i) => (
            <View key={lift.exerciseId} style={[styles.liftRow, i > 0 && { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth }]}>
              <View style={[styles.rank, { backgroundColor: i === 0 ? colors.primary : colors.surfaceAlt }]}>
                <AppText variant="caption" weight="800" color={i === 0 ? colors.onPrimary : 'textMuted'}>
                  {i + 1}
                </AppText>
              </View>
              <View style={styles.flex}>
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {lift.name}
                </AppText>
                <AppText variant="caption" color="textMuted">
                  {formatSet(lift.best)} · {formatShort(lift.date)}
                </AppText>
              </View>
              <View style={styles.alignEnd}>
                <AppText variant="label">{Math.round(lift.e1rm * 2) / 2} kg</AppText>
                <AppText variant="caption" color="textFaint">
                  est. 1RM
                </AppText>
              </View>
            </View>
          ))
        )}
      </Card>
    </Screen>
  );
}

function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  good,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: typeof Trophy;
  good?: boolean;
}) {
  const { colors } = useTheme();
  const tint = good === undefined ? colors.textMuted : good ? colors.success : colors.warning;
  return (
    <Card style={styles.tile}>
      <View style={styles.rowBetween}>
        <AppText variant="caption" color="textMuted">
          {label}
        </AppText>
        {Icon ? <Icon size={15} color={tint} strokeWidth={2.4} /> : null}
      </View>
      <AppText variant="stat" color={good === undefined ? 'text' : tint}>
        {value}
      </AppText>
      {hint ? (
        <AppText variant="caption" color="textFaint">
          {hint}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: spacing.md },
  dim: { opacity: 0.75 },
  mt8: { marginTop: spacing.sm },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { flexGrow: 1, flexBasis: '45%', gap: 2, padding: spacing.md },
  entries: { gap: 0 },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  badges: { flexDirection: 'row', justifyContent: 'space-between' },
  badge: { alignItems: 'center', gap: 6, width: 60 },
  badgeIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  liftRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm },
  rank: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  alignEnd: { alignItems: 'flex-end' },
});
