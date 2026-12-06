import { router, useLocalSearchParams } from 'expo-router';
import { Plus, Save, X } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { toast } from '@/components/ui/Toast';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { todayKey } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { DIETS, MEALS, mealLabel } from '@/lib/nutrition';
import type { Diet, MealType } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

const num = (t: string) => {
  const n = parseFloat(t.replace(',', '.'));
  return Number.isFinite(n) && n >= 0 ? n : null;
};
const clean = (t: string) => t.replace(/[^0-9.,]/g, '');

export default function CustomFoodScreen() {
  const params = useLocalSearchParams<{ meal?: string; date?: string; name?: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const profile = useFitnessStore((s) => s.profile);
  const saveCustomFood = useFitnessStore((s) => s.saveCustomFood);
  const addFood = useFitnessStore((s) => s.addFood);

  const meal = MEALS.find((m) => m.id === params.meal)?.id as MealType | undefined;
  const date = params.date ?? todayKey();

  const [name, setName] = useState(params.name ?? '');
  const [serving, setServing] = useState('1 bowl');
  const [grams, setGrams] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [carbs, setCarbs] = useState('');
  const [fat, setFat] = useState('');
  const [diet, setDiet] = useState<Diet>(profile?.diet === 'nonveg' ? 'nonveg' : profile?.diet ?? 'veg');

  const p = num(protein) ?? 0;
  const c = num(carbs) ?? 0;
  const f = num(fat) ?? 0;
  const fromMacros = Math.round(p * 4 + c * 4 + f * 9);
  const kcal = num(calories) ?? fromMacros;
  const mismatch = num(calories) !== null && fromMacros > 0 && Math.abs(kcal - fromMacros) > Math.max(25, kcal * 0.15);
  const valid = name.trim().length > 1 && kcal > 0;

  const close = () => (router.canGoBack() ? router.back() : router.replace('/nutrition'));

  const save = (andLog: MealType | null) => {
    if (!valid) return;
    const food = saveCustomFood({
      name: name.trim(),
      serving: serving.trim() || '1 serving',
      servingGrams: num(grams) ?? 100,
      calories: kcal,
      protein: p,
      carbs: c,
      fat: f,
      diet,
    });
    if (andLog) addFood({ food, servings: 1, meal: andLog, date });
    haptics.success();
    toast(andLog ? `Saved & added ${food.name} to ${mealLabel(andLog)}` : `Saved ${food.name} to My Foods`);
    close();
  };

  const footer = (
    <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md, borderTopColor: colors.border }]}>
      {meal ? (
        <>
          <Button label="Save only" icon={Save} variant="ghost" disabled={!valid} onPress={() => save(null)} />
          <Button
            label={`Save & add to ${mealLabel(meal).split(' ')[0]}`}
            icon={Plus}
            disabled={!valid}
            onPress={() => save(meal)}
            style={styles.flex}
          />
        </>
      ) : (
        <Button label="Save to My Foods" icon={Save} disabled={!valid} onPress={() => save(null)} fullWidth style={styles.flex} />
      )}
    </View>
  );

  return (
    <Screen topInset={Platform.OS !== 'ios'} footer={footer}>
      <View style={styles.titleRow}>
        <View style={styles.flex}>
          <AppText variant="title">Custom food</AppText>
          <AppText variant="caption" color="textMuted">
            Add your mum&apos;s rajma, a café order, or any packaged food.
          </AppText>
        </View>
        <IconButton icon={X} accessibilityLabel="Close" onPress={close} />
      </View>

      <TextField label="Name" placeholder="e.g. Mum's Rajma Chawal" value={name} onChangeText={setName} autoCapitalize="words" />
      <View style={styles.row}>
        <View style={styles.flex2}>
          <TextField label="Serving" placeholder="1 bowl" value={serving} onChangeText={setServing} />
        </View>
        <View style={styles.flex}>
          <TextField
            label="Weight"
            placeholder="200"
            suffix="g"
            keyboardType="decimal-pad"
            value={grams}
            onChangeText={(t) => setGrams(clean(t))}
          />
        </View>
      </View>

      <Card style={styles.macros}>
        <AppText variant="label" color="textMuted">
          Macros per serving
        </AppText>
        <View style={styles.row}>
          <View style={styles.flex}>
            <TextField label="Protein" placeholder="0" suffix="g" keyboardType="decimal-pad" value={protein} onChangeText={(t) => setProtein(clean(t))} />
          </View>
          <View style={styles.flex}>
            <TextField label="Carbs" placeholder="0" suffix="g" keyboardType="decimal-pad" value={carbs} onChangeText={(t) => setCarbs(clean(t))} />
          </View>
          <View style={styles.flex}>
            <TextField label="Fat" placeholder="0" suffix="g" keyboardType="decimal-pad" value={fat} onChangeText={(t) => setFat(clean(t))} />
          </View>
        </View>
        <TextField
          label="Calories"
          placeholder={fromMacros > 0 ? String(fromMacros) : '0'}
          suffix="kcal"
          keyboardType="decimal-pad"
          value={calories}
          onChangeText={(t) => setCalories(clean(t))}
          hint={
            num(calories) === null && fromMacros > 0
              ? `Leave blank to use ${fromMacros} kcal calculated from macros.`
              : undefined
          }
        />
        {mismatch ? (
          <AppText variant="caption" color="warning">
            Heads up: the macros add up to {fromMacros} kcal, which differs from {kcal} kcal. Double-check the label.
          </AppText>
        ) : null}
      </Card>

      <View style={styles.dietRow}>
        {DIETS.map((d) => (
          <Chip
            key={d.id}
            label={d.id === 'veg' ? 'Veg' : d.id === 'egg' ? 'Contains egg' : 'Non-veg'}
            selected={diet === d.id}
            tone={d.id === 'veg' ? 'success' : 'primary'}
            onPress={() => setDiet(d.id)}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flex2: { flex: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingTop: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md },
  macros: { gap: spacing.md },
  dietRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  footer: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
