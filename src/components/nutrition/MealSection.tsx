import { router } from 'expo-router';
import { Coffee, Copy, Moon, Plus, Sun, Sunrise, Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { PressableScale } from '@/components/ui/PressableScale';
import { toast } from '@/components/ui/Toast';
import { VegMark } from '@/components/ui/VegMark';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { addDays } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { entryTotals, formatServings, mealLabel, sumEntries } from '@/lib/nutrition';
import type { DateKey, FoodLogEntry, MealType } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

const MEAL_ICONS = { breakfast: Sunrise, lunch: Sun, snacks: Coffee, dinner: Moon } as const;

export function MealSection({ meal, date, entries }: { meal: MealType; date: DateKey; entries: FoodLogEntry[] }) {
  const { colors } = useTheme();
  const foodLog = useFitnessStore((s) => s.foodLog);
  const copyMeal = useFitnessStore((s) => s.copyMeal);
  const [openId, setOpenId] = useState<string | null>(null);
  const Icon = MEAL_ICONS[meal];
  const totals = sumEntries(entries);
  const yesterday = addDays(date, -1);
  const yesterdayCount = foodLog.filter((e) => e.date === yesterday && e.meal === meal).length;

  return (
    <Animated.View layout={LinearTransition.springify().damping(18)}>
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>
            <Icon size={18} color={colors.primary} strokeWidth={2.2} />
          </View>
          <View style={styles.flex}>
            <AppText variant="subheading">{mealLabel(meal)}</AppText>
            <AppText variant="caption" color="textMuted">
              {entries.length
                ? `${Math.round(totals.calories)} kcal · ${Math.round(totals.protein)} g protein`
                : 'Nothing logged yet'}
            </AppText>
          </View>
          <PressableScale
            accessibilityLabel={`Add food to ${mealLabel(meal)}`}
            haptic="light"
            onPress={() => router.push({ pathname: '/food/add', params: { meal, date } })}
            style={[styles.addBtn, { backgroundColor: colors.primary }]}>
            <Plus size={18} color={colors.onPrimary} strokeWidth={2.8} />
          </PressableScale>
        </View>

        {entries.map((entry) => (
          <FoodEntryRow
            key={entry.id}
            entry={entry}
            open={openId === entry.id}
            onToggle={() => setOpenId((id) => (id === entry.id ? null : entry.id))}
          />
        ))}

        {entries.length === 0 && yesterdayCount > 0 ? (
          <Pressable
            onPress={() => {
              const n = copyMeal(yesterday, date, meal);
              haptics.success();
              toast(`Copied ${n} item${n === 1 ? '' : 's'} from yesterday`);
            }}
            accessibilityRole="button"
            style={[styles.copy, { borderColor: colors.border }]}>
            <Copy size={14} color={colors.primary} strokeWidth={2.4} />
            <AppText variant="label" color="primary">
              Repeat yesterday&apos;s {mealLabel(meal).toLowerCase()} ({yesterdayCount} item{yesterdayCount === 1 ? '' : 's'})
            </AppText>
          </Pressable>
        ) : null}
      </Card>
    </Animated.View>
  );
}

function FoodEntryRow({ entry, open, onToggle }: { entry: FoodLogEntry; open: boolean; onToggle: () => void }) {
  const { colors } = useTheme();
  const updateServings = useFitnessStore((s) => s.updateFoodServings);
  const removeFood = useFitnessStore((s) => s.removeFood);
  const t = entryTotals(entry);

  return (
    <View style={[styles.entry, { borderTopColor: colors.border }]}>
      <Pressable onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} style={styles.entryRow}>
        <VegMark diet={entry.diet} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {entry.name}
          </AppText>
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {formatServings(entry.servings)} × {entry.serving}
          </AppText>
        </View>
        <View style={styles.entryMacros}>
          <AppText variant="label">{Math.round(t.calories)} kcal</AppText>
          <AppText variant="caption" color="textMuted">
            P {Math.round(t.protein)} · C {Math.round(t.carbs)} · F {Math.round(t.fat)}
          </AppText>
        </View>
      </Pressable>
      {open ? (
        <Animated.View entering={FadeIn.duration(200)} style={styles.editor}>
          <NumberStepper
            value={entry.servings}
            onChange={(v) => updateServings(entry.id, v)}
            step={0.5}
            min={0.25}
            max={20}
            decimals={2}
            unit="servings"
            style={styles.flex}
            accessibilityLabel="Servings"
          />
          <PressableScale
            accessibilityLabel={`Remove ${entry.name}`}
            haptic="medium"
            onPress={() => {
              removeFood(entry.id);
              toast(`Removed ${entry.name}`);
            }}
            style={[styles.trash, { backgroundColor: colors.dangerSoft }]}>
            <Trash2 size={17} color={colors.danger} strokeWidth={2.2} />
          </PressableScale>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, paddingBottom: spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  addBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  entry: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: spacing.sm },
  entryRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 2 },
  entryMacros: { alignItems: 'flex-end' },
  editor: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.sm },
  trash: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  copy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: spacing.sm + 2,
    borderRadius: radius.md,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
});
