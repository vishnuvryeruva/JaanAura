import * as WebBrowser from 'expo-web-browser';
import { ArrowLeftRight, ChevronDown, Lightbulb, Minus, PlayCircle, Plus, Timer, TrendingUp } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { PressableScale } from '@/components/ui/PressableScale';
import { radius, spacing } from '@/constants/theme';
import { getExercise, type ExerciseSlot } from '@/data/workoutPlans';
import { useTheme } from '@/hooks/useTheme';
import { formatDuration, formatShort } from '@/lib/dates';
import type { SessionExercise } from '@/lib/types';
import { formatSet, progressionHint, type LastPerformance } from '@/lib/workout';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useRestTimer } from '@/store/useRestTimer';
import { SetHeader, SetRow } from './SetRow';

export interface ExerciseCardProps {
  index: number;
  slot: ExerciseSlot;
  usingAlternative: boolean;
  sessionExercise: SessionExercise | null;
  last: LastPerformance | null;
  onSwap: () => void;
}

const EQUIPMENT_LABEL = {
  barbell: 'Barbell',
  dumbbell: 'Dumbbells',
  machine: 'Machine',
  cable: 'Cable',
  bodyweight: 'Bodyweight',
  band: 'Band',
} as const;

export function ExerciseCard({ index, slot, usingAlternative, sessionExercise, last, onSwap }: ExerciseCardProps) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const updateSet = useFitnessStore((s) => s.updateSet);
  const addSet = useFitnessStore((s) => s.addSet);
  const removeSet = useFitnessStore((s) => s.removeSet);
  const startRest = useRestTimer((s) => s.start);

  const exercise = getExercise(usingAlternative ? slot.alternativeId : slot.primaryId);
  const alternative = getExercise(usingAlternative ? slot.primaryId : slot.alternativeId);
  const perSide = exercise.perSide || slot.perSide;
  const hint = progressionHint(slot, last);
  const repText = `${slot.repRange[0]}–${slot.repRange[1]}`;

  const sets = sessionExercise?.sets ?? [];
  const working = sets.filter((s) => s.kind === 'working');
  const doneCount = sets.filter((s) => s.done).length;
  const allDone = sets.length > 0 && doneCount === sets.length;
  const removable = [...working].reverse().find((s) => !s.done);
  const rows = sets.map((set, i) => {
    const n = sets.slice(0, i + 1).filter((s) => s.kind === set.kind).length;
    return { set, n, isWarm: set.kind === 'warmup', label: set.kind === 'warmup' ? `W${n}` : String(n) };
  });

  return (
    <Animated.View layout={LinearTransition.springify().damping(18)}>
      <Card style={[styles.card, allDone && { borderWidth: 1.5, borderColor: colors.success }]}>
        <View style={styles.header}>
          <View style={[styles.num, { backgroundColor: allDone ? colors.success : colors.primarySoft }]}>
            <AppText variant="label" weight="800" color={allDone ? '#FFFFFF' : 'primary'}>
              {index + 1}
            </AppText>
          </View>
          <View style={styles.flex}>
            <AppText variant="subheading">{exercise.name}</AppText>
            <AppText variant="caption" color="textMuted">
              {exercise.muscles.join(' · ')}
            </AppText>
          </View>
          <PressableScale
            onPress={() => startRest(slot.restSeconds, exercise.name)}
            accessibilityLabel={`Start ${formatDuration(slot.restSeconds)} rest timer`}
            style={[styles.iconBtn, { backgroundColor: colors.surfaceAlt }]}>
            <Timer size={17} color={colors.text} strokeWidth={2.2} />
          </PressableScale>
        </View>

        <View style={styles.tags}>
          <Tag text={`${slot.workingSets} × ${repText} reps${perSide ? ' / side' : ''}`} strong />
          <Tag text={`Rest ${formatDuration(slot.restSeconds)}`} />
          <Tag text={`RIR ${slot.rir}`} />
          <Tag text={EQUIPMENT_LABEL[exercise.equipment]} />
          {usingAlternative ? <Tag text="Home alternative" tone="success" /> : null}
        </View>

        {slot.warmupSets > 0 ? (
          <AppText variant="caption" color="textMuted">
            Warm-up first: {slot.warmupSets === 2 ? '~50% × 10, then ~75% × 5' : '~60% × 8'} of your working weight.
          </AppText>
        ) : null}

        {last?.best ? (
          <View style={[styles.lastBest, { backgroundColor: colors.surfaceAlt }]}>
            <AppText variant="caption" color="textMuted">
              Last session&apos;s best ({formatShort(last.date)})
            </AppText>
            <AppText variant="label" weight="800">
              {formatSet(last.best, exercise.bodyweight)}
            </AppText>
          </View>
        ) : null}

        {hint ? (
          <View style={[styles.hint, { backgroundColor: colors.successSoft }]}>
            <TrendingUp size={16} color={colors.success} strokeWidth={2.4} />
            <AppText variant="caption" color="success" weight="600" style={styles.flex}>
              {hint}
            </AppText>
          </View>
        ) : null}

        {sessionExercise ? (
          <View style={styles.sets}>
            <SetHeader />
            {rows.map(({ set, n, isWarm, label }, i) => {
              const prevSame = !isWarm ? (last?.bySetIndex[n - 1] ?? null) : null;
              const carry = isWarm
                ? null
                : ([...sets.slice(0, i)].reverse().find((s) => s.kind === 'working' && s.weightKg !== null)?.weightKg ??
                  null);
              return (
                <SetRow
                  key={set.id}
                  set={set}
                  label={label}
                  previous={prevSame}
                  carryWeightKg={carry}
                  compareTo={prevSame ?? last?.best ?? null}
                  repPlaceholder={isWarm ? (n === 1 ? '10' : '5') : String(slot.repRange[0])}
                  bodyweight={exercise.bodyweight}
                  onChange={(patch) => updateSet(slot.id, set.id, patch)}
                  onCompleted={() =>
                    startRest(isWarm ? 60 : slot.restSeconds, isWarm ? `Warm-up · ${exercise.name}` : exercise.name)
                  }
                />
              );
            })}
            <View style={styles.setActions}>
              <Pressable
                onPress={() => addSet(slot.id)}
                hitSlop={8}
                accessibilityRole="button"
                style={styles.setAction}>
                <Plus size={15} color={colors.primary} strokeWidth={2.6} />
                <AppText variant="label" color="primary">
                  Add set
                </AppText>
              </Pressable>
              {removable && working.length > 1 ? (
                <Pressable
                  onPress={() => removeSet(slot.id, removable.id)}
                  hitSlop={8}
                  accessibilityRole="button"
                  style={styles.setAction}>
                  <Minus size={15} color={colors.textMuted} strokeWidth={2.6} />
                  <AppText variant="label" color="textMuted">
                    Remove set
                  </AppText>
                </Pressable>
              ) : null}
            </View>
          </View>
        ) : null}

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.footer}>
          <Pressable
            onPress={() => setExpanded((e) => !e)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityState={{ expanded }}
            style={styles.footerBtn}>
            <Lightbulb size={16} color={colors.warning} strokeWidth={2.4} />
            <AppText variant="label">Form cues & science tip</AppText>
            <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
              <ChevronDown size={16} color={colors.textMuted} />
            </View>
          </Pressable>
          <Pressable
            onPress={onSwap}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={`Swap to ${alternative.name}`}
            style={styles.footerBtn}>
            <ArrowLeftRight size={15} color={colors.primary} strokeWidth={2.4} />
            <AppText variant="label" color="primary">
              {usingAlternative ? 'Gym version' : 'Home swap'}
            </AppText>
          </Pressable>
        </View>

        {expanded ? (
          <Animated.View entering={FadeIn.duration(250)} style={styles.details}>
            <View style={[styles.science, { backgroundColor: colors.warningSoft }]}>
              <AppText variant="overline" color="warning">
                Why it works
              </AppText>
              <AppText variant="body">{exercise.scienceTip}</AppText>
            </View>
            <AppText variant="overline" color="textMuted">
              Form cues
            </AppText>
            {exercise.formCues.map((cue, i) => (
              <View key={cue} style={styles.cue}>
                <View style={[styles.cueNum, { backgroundColor: colors.primarySoft }]}>
                  <AppText variant="caption" weight="800" color="primary">
                    {i + 1}
                  </AppText>
                </View>
                <AppText variant="body" style={styles.flex}>
                  {cue}
                </AppText>
              </View>
            ))}
            <AppText variant="caption" color="textMuted">
              Swap option: {alternative.name} ({EQUIPMENT_LABEL[alternative.equipment].toLowerCase()})
            </AppText>
            <Pressable
              onPress={() =>
                WebBrowser.openBrowserAsync(
                  `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.name} proper form`)}`,
                )
              }
              hitSlop={8}
              accessibilityRole="link"
              style={styles.footerBtn}>
              <PlayCircle size={16} color={colors.primary} strokeWidth={2.4} />
              <AppText variant="label" color="primary">
                Watch form demos
              </AppText>
            </Pressable>
          </Animated.View>
        ) : null}
      </Card>
    </Animated.View>
  );
}

function Tag({ text, strong, tone }: { text: string; strong?: boolean; tone?: 'success' }) {
  const { colors } = useTheme();
  const bg = tone === 'success' ? colors.successSoft : strong ? colors.primarySoft : colors.surfaceAlt;
  const fg = tone === 'success' ? colors.success : strong ? colors.primary : colors.textMuted;
  return (
    <View style={[styles.tag, { backgroundColor: bg }]}>
      <AppText variant="caption" weight="700" color={fg}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md, padding: spacing.md + 2 },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  num: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm },
  lastBest: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  hint: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, alignItems: 'center' },
  sets: { gap: 4, marginHorizontal: -6 },
  setActions: { flexDirection: 'row', gap: spacing.xl, paddingHorizontal: 6, paddingTop: spacing.xs },
  setAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  divider: { height: StyleSheet.hairlineWidth },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  footerBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  details: { gap: spacing.md },
  science: { padding: spacing.md, borderRadius: radius.md, gap: spacing.xs },
  cue: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  cueNum: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
});
