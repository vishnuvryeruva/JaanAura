import { router } from 'expo-router';
import { ChevronLeft, ChevronRight, Plus, Sparkles } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { MacroSummary } from '@/components/nutrition/MacroSummary';
import { MealSection } from '@/components/nutrition/MealSection';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { toast } from '@/components/ui/Toast';
import { radius, spacing } from '@/constants/theme';
import { useDayFood, useTargets } from '@/hooks/useDerived';
import { useTheme } from '@/hooks/useTheme';
import { addDays, relativeDayLabel, todayKey } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { MEALS, mealForTime, mealLabel, proteinCoachTip } from '@/lib/nutrition';
import { useFitnessStore } from '@/store/useFitnessStore';

export default function NutritionScreen() {
  const { colors } = useTheme();
  const today = todayKey();
  const [date, setDate] = useState(today);
  const profile = useFitnessStore((s) => s.profile);
  const addFood = useFitnessStore((s) => s.addFood);
  const targets = useTargets();
  const { entries, totals } = useDayFood(date);
  const isToday = date === today;

  const tip = isToday && targets && profile ? proteinCoachTip(totals.protein, targets.protein, profile.diet) : null;
  const tipMeal = mealForTime();

  return (
    <Screen>
      <Animated.View entering={FadeInDown.duration(400)} style={styles.header}>
        <View style={styles.flex}>
          <AppText variant="display">Nutrition</AppText>
          <AppText variant="body" color="textMuted">
            Indian meals, real macros
          </AppText>
        </View>
      </Animated.View>

      <View style={[styles.dateBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <IconButton
          icon={ChevronLeft}
          size={34}
          accessibilityLabel="Previous day"
          background="transparent"
          onPress={() => setDate((d) => addDays(d, -1))}
        />
        <PressableScale onPress={() => setDate(today)} haptic="selection" style={styles.flex}>
          <AppText variant="bodyStrong" align="center">
            {relativeDayLabel(date)}
          </AppText>
        </PressableScale>
        <IconButton
          icon={ChevronRight}
          size={34}
          accessibilityLabel="Next day"
          background="transparent"
          disabled={isToday}
          onPress={() => setDate((d) => addDays(d, 1))}
        />
      </View>

      {targets ? (
        <Animated.View entering={FadeInDown.delay(60).duration(400)}>
          <Card>
            <MacroSummary totals={totals} targets={targets} />
          </Card>
        </Animated.View>
      ) : null}

      {tip ? (
        <Animated.View entering={FadeIn.duration(400)}>
          <Card variant="primary" style={styles.tip}>
            <View style={styles.tipHead}>
              <Sparkles size={18} color={colors.primary} strokeWidth={2.4} />
              <AppText variant="overline" color="primary">
                Protein coach
              </AppText>
            </View>
            <AppText variant="body">{tip.message}</AppText>
            <View style={styles.tipChips}>
              {tip.suggestions.map((s) => (
                <PressableScale
                  key={s.food.id}
                  haptic={false}
                  accessibilityLabel={`Add ${s.label} to ${mealLabel(tipMeal)}`}
                  onPress={() => {
                    addFood({ food: s.food, servings: s.servings, meal: tipMeal, date });
                    haptics.success();
                    toast(`Added ${s.label} to ${mealLabel(tipMeal)} (+${s.protein} g protein)`);
                  }}
                  style={[styles.tipChip, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
                  <Plus size={13} color={colors.primary} strokeWidth={2.8} />
                  <AppText variant="caption" weight="700" color="primary">
                    {s.label} · {s.protein} g
                  </AppText>
                </PressableScale>
              ))}
            </View>
          </Card>
        </Animated.View>
      ) : null}

      {MEALS.map((m, i) => (
        <Animated.View key={m.id} entering={FadeInDown.delay(120 + i * 60).duration(400)}>
          <MealSection meal={m.id} date={date} entries={entries.filter((e) => e.meal === m.id)} />
        </Animated.View>
      ))}

      <PressableScale
        onPress={() => router.push({ pathname: '/food/custom', params: { date } })}
        haptic="selection"
        style={[styles.customLink, { borderColor: colors.border }]}>
        <Plus size={16} color={colors.textMuted} strokeWidth={2.4} />
        <AppText variant="label" color="textMuted">
          Create a custom food or family recipe
        </AppText>
      </PressableScale>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'flex-end' },
  dateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  tip: { gap: spacing.sm },
  tipHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  tipChips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
  tipChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  customLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
});
