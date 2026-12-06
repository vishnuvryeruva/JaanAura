import { Check, Footprints, GlassWater, Minus, PersonStanding, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { PressableScale } from '@/components/ui/PressableScale';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/lib/haptics';
import type { DateKey } from '@/lib/types';
import { selectHabits, useFitnessStore } from '@/store/useFitnessStore';

export function HabitsCard({ date }: { date: DateKey }) {
  const { colors } = useTheme();
  const habits = useFitnessStore(selectHabits(date));
  const settings = useFitnessStore((s) => s.settings);
  const setWater = useFitnessStore((s) => s.setWater);
  const setSteps = useFitnessStore((s) => s.setSteps);
  const toggleMovement = useFitnessStore((s) => s.toggleMovement);

  const goal = settings.waterGoalGlasses;
  const liters = (habits.water * settings.glassMl) / 1000;
  const goalLiters = (goal * settings.glassMl) / 1000;
  const waterDone = habits.water >= goal;
  const stepsDone = habits.steps >= settings.stepGoal;
  const doneCount = [waterDone, stepsDone, habits.movement].filter(Boolean).length;

  const tapGlass = (i: number) => {
    haptics.light();
    const next = habits.water === i + 1 ? i : i + 1;
    setWater(date, next);
    if (next === goal) haptics.success();
  };

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <AppText variant="heading">Daily habits</AppText>
        <View style={[styles.pill, { backgroundColor: doneCount === 3 ? colors.successSoft : colors.surfaceAlt }]}>
          <AppText variant="caption" weight="700" color={doneCount === 3 ? 'success' : 'textMuted'}>
            {doneCount}/3 done
          </AppText>
        </View>
      </View>

      {/* Water */}
      <View style={styles.section}>
        <View style={styles.rowBetween}>
          <View style={styles.rowCenter}>
            <GlassWater size={18} color={colors.water} strokeWidth={2.2} />
            <AppText variant="bodyStrong">Water</AppText>
          </View>
          <View style={styles.rowCenter}>
            <AppText variant="label" color={waterDone ? 'success' : 'textMuted'}>
              {liters.toFixed(2).replace(/0$/, '')} / {goalLiters} L
            </AppText>
            <PressableScale
              accessibilityLabel="Remove a glass of water"
              onPress={() => setWater(date, habits.water - 1)}
              disabled={habits.water === 0}
              style={[styles.roundBtn, { backgroundColor: colors.surfaceAlt }]}>
              <Minus size={16} color={colors.text} strokeWidth={2.5} />
            </PressableScale>
            <PressableScale
              accessibilityLabel="Add a glass of water"
              haptic="light"
              onPress={() => {
                setWater(date, habits.water + 1);
                if (habits.water + 1 === goal) haptics.success();
              }}
              style={[styles.roundBtn, { backgroundColor: colors.waterSoft }]}>
              <Plus size={16} color={colors.water} strokeWidth={2.5} />
            </PressableScale>
          </View>
        </View>
        <View style={styles.glasses}>
            {Array.from({ length: Math.max(goal, habits.water) }, (_, i) => {
              const filled = i < habits.water;
              return (
                <Pressable
                  key={i}
                  onPress={() => tapGlass(i)}
                  hitSlop={4}
                  accessibilityLabel={`Set water to ${i + 1} glasses`}
                  style={[
                    styles.glass,
                    { backgroundColor: filled ? colors.water : colors.waterSoft },
                  ]}>
                  {filled ? (
                    <Animated.View entering={ZoomIn.duration(200)}>
                      <GlassWater size={14} color="#FFFFFF" strokeWidth={2.4} />
                    </Animated.View>
                  ) : (
                    <GlassWater size={14} color={colors.water} strokeWidth={2} opacity={0.6} />
                  )}
                </Pressable>
              );
            })}
        </View>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Steps */}
      <View style={styles.section}>
        <View style={styles.rowBetween}>
          <View style={styles.rowCenter}>
            <Footprints size={18} color={colors.primary} strokeWidth={2.2} />
            <AppText variant="bodyStrong">Steps</AppText>
          </View>
          <AppText variant="label" color={stepsDone ? 'success' : 'textMuted'}>
            Goal {settings.stepGoal.toLocaleString()}
          </AppText>
        </View>
        <NumberStepper
          value={habits.steps}
          onChange={(v) => {
            setSteps(date, v);
            if (v >= settings.stepGoal && habits.steps < settings.stepGoal) haptics.success();
          }}
          step={500}
          min={0}
          max={100000}
          unit="steps"
          accessibilityLabel="Steps"
        />
        <ProgressBar
          progress={habits.steps / settings.stepGoal}
          color={stepsDone ? colors.success : colors.primary}
          height={6}
        />
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      {/* Movement */}
      <PressableScale
        haptic="light"
        onPress={() => toggleMovement(date)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: habits.movement }}
        style={styles.movement}>
        <View style={[styles.moveIcon, { backgroundColor: habits.movement ? colors.successSoft : colors.surfaceAlt }]}>
          <PersonStanding size={20} color={habits.movement ? colors.success : colors.textMuted} strokeWidth={2.2} />
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">Daily movement check-in</AppText>
          <AppText variant="caption" color="textMuted">
            A walk after a meal, taking the stairs, dancing in the kitchen — non-exercise activity burns more than you
            think.
          </AppText>
        </View>
        <View
          style={[
            styles.check,
            {
              borderColor: habits.movement ? colors.success : colors.border,
              backgroundColor: habits.movement ? colors.success : 'transparent',
            },
          ]}>
          {habits.movement ? (
            <Animated.View entering={ZoomIn.springify()}>
              <Check size={16} color="#FFFFFF" strokeWidth={3} />
            </Animated.View>
          ) : null}
        </View>
      </PressableScale>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pill: { paddingHorizontal: spacing.sm + 2, paddingVertical: 4, borderRadius: radius.pill },
  section: { gap: spacing.sm + 2 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  glasses: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  glass: { width: 26, height: 32, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  roundBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  divider: { height: StyleSheet.hairlineWidth },
  movement: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  moveIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, gap: 2 },
  check: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
