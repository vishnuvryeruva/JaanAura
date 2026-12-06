import { router, useLocalSearchParams } from 'expo-router';
import { Check, Clock, Plus, Search, Trash2, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { PressableScale } from '@/components/ui/PressableScale';
import { toast } from '@/components/ui/Toast';
import { VegMark } from '@/components/ui/VegMark';
import { radius, spacing } from '@/constants/theme';
import { FOOD_CATEGORIES, getBuiltInFood, INDIAN_FOODS } from '@/data/indianFoods';
import { useTheme } from '@/hooks/useTheme';
import { confirm } from '@/lib/confirm';
import { todayKey } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { dietAllows, formatServings, MEALS, mealForTime, mealLabel, per100g } from '@/lib/nutrition';
import type { Food, FoodCategory, MealType } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

const isMeal = (m: unknown): m is MealType => MEALS.some((x) => x.id === m);

export default function AddFoodScreen() {
  const params = useLocalSearchParams<{ meal?: string; date?: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const profile = useFitnessStore((s) => s.profile);
  const customFoods = useFitnessStore((s) => s.customFoods);
  const foodLog = useFitnessStore((s) => s.foodLog);
  const addFood = useFitnessStore((s) => s.addFood);
  const deleteCustomFood = useFitnessStore((s) => s.deleteCustomFood);

  const date = params.date ?? todayKey();
  const [meal, setMeal] = useState<MealType>(isMeal(params.meal) ? params.meal : mealForTime());
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FoodCategory | 'all'>('all');
  const [dietOnly, setDietOnly] = useState(profile?.diet !== 'nonveg');
  const [selected, setSelected] = useState<Food | null>(null);
  const [servings, setServings] = useState(1);
  const [addedCount, setAddedCount] = useState(0);

  const allFoods = useMemo(() => [...customFoods, ...INDIAN_FOODS], [customFoods]);

  const recent = useMemo(() => {
    const seen = new Set<string>();
    const out: Food[] = [];
    for (let i = foodLog.length - 1; i >= 0 && out.length < 6; i--) {
      const id = foodLog[i].foodId;
      if (seen.has(id)) continue;
      seen.add(id);
      const food = getBuiltInFood(id) ?? customFoods.find((f) => f.id === id);
      if (food) out.push(food);
    }
    return out;
  }, [foodLog, customFoods]);

  const results = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = allFoods.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (dietOnly && profile && !dietAllows(profile.diet, f.diet)) return false;
      if (tokens.length === 0) return true;
      const hay = [f.name, ...(f.aliases ?? [])].join(' ').toLowerCase();
      return tokens.every((t) => hay.includes(t));
    });
    if (tokens.length === 0) return filtered;
    const q = tokens.join(' ');
    return [...filtered].sort((a, b) => {
      const as = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bs = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      return as - bs;
    });
  }, [allFoods, query, category, dietOnly, profile]);

  const showRecent = recent.length > 0 && !query && category === 'all';

  const select = (food: Food) => {
    haptics.selection();
    setSelected(food);
    setServings(1);
  };

  const confirmAdd = () => {
    if (!selected) return;
    addFood({ food: selected, servings, meal, date });
    haptics.success();
    toast(`Added ${selected.name} to ${mealLabel(meal)}`);
    setAddedCount((n) => n + 1);
    setSelected(null);
  };

  const removeCustom = async (food: Food) => {
    const ok = await confirm({
      title: `Delete “${food.name}”?`,
      message: 'It will be removed from My Foods. Meals you already logged stay as they are.',
      confirmText: 'Delete',
      destructive: true,
    });
    if (ok) deleteCustomFood(food.id);
  };

  const close = () => (router.canGoBack() ? router.back() : router.replace('/nutrition'));

  const renderFood = ({ item }: { item: Food }) => (
    <Pressable
      onPress={() => select(item)}
      onLongPress={item.isCustom ? () => removeCustom(item) : undefined}
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${item.calories} calories per ${item.serving}`}
      style={({ pressed }) => [
        styles.foodRow,
        { backgroundColor: pressed ? colors.surfaceAlt : colors.surface, borderColor: colors.border },
      ]}>
      <VegMark diet={item.diet} />
      <View style={styles.flex}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {item.name}
        </AppText>
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {item.serving} · P {item.protein} · C {item.carbs} · F {item.fat}
        </AppText>
      </View>
      <AppText variant="label">{item.calories} kcal</AppText>
      {item.isCustom ? (
        <Pressable hitSlop={8} onPress={() => removeCustom(item)} accessibilityLabel={`Delete ${item.name}`}>
          <Trash2 size={15} color={colors.textFaint} />
        </Pressable>
      ) : null}
      <View style={[styles.plus, { backgroundColor: colors.primarySoft }]}>
        <Plus size={15} color={colors.primary} strokeWidth={2.8} />
      </View>
    </Pressable>
  );

  const header = (
    <View style={styles.listHeader}>
      {showRecent ? (
        <View style={styles.recentBlock}>
          <View style={styles.rowCenter}>
            <Clock size={14} color={colors.textMuted} />
            <AppText variant="overline" color="textMuted">
              Recent
            </AppText>
          </View>
          <View style={styles.recentWrap}>
            {recent.map((f) => (
              <Chip key={f.id} label={f.name} onPress={() => select(f)} />
            ))}
          </View>
        </View>
      ) : null}
      <PressableScale
        onPress={() => router.push({ pathname: '/food/custom', params: { meal, date } })}
        style={[styles.customRow, { borderColor: colors.primary }]}>
        <Plus size={16} color={colors.primary} strokeWidth={2.6} />
        <AppText variant="label" color="primary">
          Create custom food / recipe
        </AppText>
      </PressableScale>
      <AppText variant="overline" color="textMuted">
        {results.length} food{results.length === 1 ? '' : 's'}
      </AppText>
    </View>
  );

  const per = selected ? per100g(selected) : null;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.top, { paddingTop: Platform.OS === 'ios' ? spacing.xl : insets.top + spacing.md }]}>
        <View style={styles.titleRow}>
          <View style={styles.flex}>
            <AppText variant="title">Add food</AppText>
            <AppText variant="caption" color="textMuted">
              {addedCount > 0 ? `${addedCount} added · keep going or tap Done` : 'Search the Indian food database'}
            </AppText>
          </View>
          {addedCount > 0 ? (
            <Button label="Done" icon={Check} size="sm" variant="success" onPress={close} />
          ) : (
            <IconButton icon={X} accessibilityLabel="Close" onPress={close} />
          )}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {MEALS.map((m) => (
            <Chip key={m.id} label={m.label} selected={meal === m.id} tone="ink" onPress={() => setMeal(m.id)} />
          ))}
        </ScrollView>

        <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Search size={18} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search roti, dal, paneer, chai…"
            placeholderTextColor={colors.textFaint}
            autoCorrect={false}
            returnKeyType="search"
            style={[styles.searchInput, { color: colors.text }]}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={10} accessibilityLabel="Clear search">
              <X size={16} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {profile && profile.diet !== 'nonveg' ? (
            <Chip
              label={profile.diet === 'veg' ? 'Veg only' : 'Veg + egg'}
              selected={dietOnly}
              tone="success"
              onPress={() => setDietOnly((v) => !v)}
            />
          ) : null}
          {FOOD_CATEGORIES.filter((c) => c.id !== 'custom' || customFoods.length > 0).map((c) => (
            <Chip key={c.id} label={c.label} selected={category === c.id} onPress={() => setCategory(c.id)} />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={results}
        keyExtractor={(f) => f.id}
        renderItem={renderFood}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState
            icon={Search}
            title="No matches"
            message="Try another spelling, or add it as a custom food with your own macros."
            actionLabel="Create custom food"
            onAction={() => router.push({ pathname: '/food/custom', params: { meal, date, name: query } })}
          />
        }
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + (selected ? 300 : spacing.xxxl) }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      />

      {selected && per ? (
        <Animated.View
          entering={SlideInDown.springify().damping(20)}
          exiting={SlideOutDown.duration(200)}
          style={[
            styles.panel,
            { backgroundColor: colors.surface, paddingBottom: insets.bottom + spacing.lg, shadowColor: colors.shadow },
          ]}>
          <View style={styles.titleRow}>
            <VegMark diet={selected.diet} size={16} />
            <View style={styles.flex}>
              <AppText variant="heading" numberOfLines={1}>
                {selected.name}
              </AppText>
              <AppText variant="caption" color="textMuted">
                1 serving = {selected.serving} · per 100 g: {Math.round(per.calories)} kcal, {per.protein.toFixed(1)} g protein
              </AppText>
            </View>
            <IconButton icon={X} size={34} accessibilityLabel="Cancel" onPress={() => setSelected(null)} />
          </View>

          <NumberStepper
            value={servings}
            onChange={setServings}
            step={0.5}
            min={0.25}
            max={20}
            decimals={2}
            unit={servings === 1 ? 'serving' : 'servings'}
            size="lg"
            accessibilityLabel="Servings"
          />
          <View style={styles.quick}>
            {[0.5, 1, 1.5, 2, 3].map((n) => (
              <Chip key={n} label={`${formatServings(n)}×`} selected={servings === n} onPress={() => setServings(n)} />
            ))}
          </View>

          <Animated.View key={servings} entering={FadeInDown.duration(200)} style={styles.macros}>
            <Macro label="kcal" value={selected.calories * servings} color={colors.text} />
            <Macro label="Protein" value={selected.protein * servings} color={colors.protein} unit="g" />
            <Macro label="Carbs" value={selected.carbs * servings} color={colors.carbs} unit="g" />
            <Macro label="Fat" value={selected.fat * servings} color={colors.fat} unit="g" />
          </Animated.View>

          <Button label={`Add to ${mealLabel(meal)}`} icon={Plus} size="lg" fullWidth onPress={confirmAdd} />
        </Animated.View>
      ) : null}
    </View>
  );
}

function Macro({ label, value, color, unit }: { label: string; value: number; color: string; unit?: string }) {
  return (
    <View style={styles.macro}>
      <AppText variant="stat" color={color}>
        {Math.round(value)}
        {unit ? <AppText variant="label" color={color}>{` ${unit}`}</AppText> : null}
      </AppText>
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  top: { paddingHorizontal: spacing.xl, gap: spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  chips: { gap: spacing.sm, paddingRight: spacing.xl },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    height: 48,
  },
  searchInput: { flex: 1, fontSize: 16, height: '100%' },
  list: { padding: spacing.xl, paddingTop: spacing.md },
  listHeader: { gap: spacing.md, marginBottom: spacing.sm },
  recentBlock: { gap: spacing.sm },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  recentWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
  },
  plus: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  panel: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: spacing.xl,
    gap: spacing.md,
    shadowOpacity: 0.15,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -6 },
    elevation: 16,
  },
  quick: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'center' },
  macros: { flexDirection: 'row', justifyContent: 'space-between' },
  macro: { alignItems: 'center', flex: 1 },
});
