import { PROTEIN_BOOSTERS, getBuiltInFood } from '@/data/indianFoods';
import type { ActivityLevel, Diet, Food, FoodLogEntry, Goal, MealType, Profile } from './types';

export const ACTIVITY_LEVELS: { id: ActivityLevel; label: string; description: string; factor: number }[] = [
  { id: 'sedentary', label: 'Mostly sitting', description: 'Desk job, little walking', factor: 1.2 },
  { id: 'light', label: 'Lightly active', description: '5–7k steps or 1–3 workouts a week', factor: 1.375 },
  { id: 'moderate', label: 'Moderately active', description: '7–10k steps and 3–5 workouts a week', factor: 1.55 },
  { id: 'active', label: 'Very active', description: '10k+ steps and hard training most days', factor: 1.725 },
  { id: 'very_active', label: 'Athlete', description: 'Physical job or twice-a-day training', factor: 1.9 },
];

export const GOALS: { id: Goal; label: string; description: string }[] = [
  { id: 'fat_loss', label: 'Fat Loss', description: 'Lose fat steadily (~0.5–1% of body weight a week) while keeping muscle.' },
  { id: 'lean_toning', label: 'Lean Toning', description: 'Recomposition — build shape and strength at a gentle deficit.' },
  { id: 'muscle_gain', label: 'Muscle Gain', description: 'Lean bulk with a small surplus to maximise strength and muscle growth.' },
];

export const DIETS: { id: Diet; label: string; description: string }[] = [
  { id: 'veg', label: 'Vegetarian', description: 'Dairy, dals, paneer, soya' },
  { id: 'egg', label: 'Eggetarian', description: 'Vegetarian + eggs' },
  { id: 'nonveg', label: 'Non-veg', description: 'Chicken, fish, eggs & more' },
];

export const MEALS: { id: MealType; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'snacks', label: 'Evening Chai & Snacks' },
  { id: 'dinner', label: 'Dinner' },
];

export function mealLabel(meal: MealType): string {
  return MEALS.find((m) => m.id === meal)?.label ?? meal;
}

export function mealForTime(date = new Date()): MealType {
  const h = date.getHours();
  if (h < 11) return 'breakfast';
  if (h < 16) return 'lunch';
  if (h < 19) return 'snacks';
  return 'dinner';
}

export interface MacroTotals {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface MacroTargets extends MacroTotals {
  bmr: number;
  tdee: number;
  /** Goal calories before any check-in adjustment. */
  baseCalories: number;
}

/** Mifflin-St Jeor resting energy expenditure. */
export function calculateBMR(p: Pick<Profile, 'sex' | 'currentWeightKg' | 'heightCm' | 'age'>): number {
  const s = p.sex === 'female' ? -161 : 5;
  return 10 * p.currentWeightKg + 6.25 * p.heightCm - 5 * p.age + s;
}

const round10 = (n: number) => Math.round(n / 10) * 10;

export function calculateTargets(profile: Profile, calorieAdjustment = 0): MacroTargets {
  const bmr = calculateBMR(profile);
  const factor = ACTIVITY_LEVELS.find((a) => a.id === profile.activityLevel)?.factor ?? 1.375;
  const tdee = bmr * factor;

  let base: number;
  switch (profile.goal) {
    case 'fat_loss':
      base = tdee - Math.min(tdee * 0.2, 600);
      break;
    case 'lean_toning':
      base = tdee - Math.min(tdee * 0.08, 250);
      break;
    case 'muscle_gain':
      base = tdee + Math.min(tdee * 0.1, 350);
      break;
  }

  const floor = profile.sex === 'female' ? 1200 : 1500;
  base = Math.max(floor, round10(base));
  const calories = Math.max(floor, round10(base + calorieAdjustment));

  // Protein is scaled to a lean-ish reference weight so it stays sensible at higher BMIs.
  const heightM = profile.heightCm / 100;
  const bmi = profile.currentWeightKg / (heightM * heightM);
  const refWeight = bmi > 30 ? 25 * heightM * heightM : profile.currentWeightKg;
  const perKg = profile.goal === 'fat_loss' ? 2.0 : 1.8;
  const protein = Math.round(refWeight * perKg);

  // Fat is anchored to base calories so check-in adjustments move carbs only.
  const fat = Math.round(Math.max(0.6 * profile.currentWeightKg, (base * 0.27) / 9));
  const carbs = Math.max(50, Math.round((calories - protein * 4 - fat * 9) / 4));

  return { bmr: Math.round(bmr), tdee: Math.round(tdee), baseCalories: base, calories, protein, carbs, fat };
}

export function entryTotals(entry: FoodLogEntry): MacroTotals {
  return {
    calories: entry.calories * entry.servings,
    protein: entry.protein * entry.servings,
    carbs: entry.carbs * entry.servings,
    fat: entry.fat * entry.servings,
  };
}

export function sumEntries(entries: FoodLogEntry[]): MacroTotals {
  return entries.reduce<MacroTotals>(
    (acc, e) => {
      const t = entryTotals(e);
      return {
        calories: acc.calories + t.calories,
        protein: acc.protein + t.protein,
        carbs: acc.carbs + t.carbs,
        fat: acc.fat + t.fat,
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function per100g(food: Food): MacroTotals {
  const k = food.servingGrams > 0 ? 100 / food.servingGrams : 1;
  return {
    calories: food.calories * k,
    protein: food.protein * k,
    carbs: food.carbs * k,
    fat: food.fat * k,
  };
}

export function dietAllows(userDiet: Diet, foodDiet: Diet): boolean {
  if (userDiet === 'nonveg') return true;
  if (userDiet === 'egg') return foodDiet !== 'nonveg';
  return foodDiet === 'veg';
}

export interface ProteinSuggestion {
  food: Food;
  servings: number;
  label: string;
  protein: number;
}

export interface ProteinTip {
  deficit: number;
  message: string;
  suggestions: ProteinSuggestion[];
}

/**
 * Returns a coaching tip when protein intake is behind where it should be for
 * this time of day (a linear pace from 8am to 9pm), or null if on track.
 */
export function proteinCoachTip(
  eaten: number,
  target: number,
  diet: Diet,
  now = new Date(),
): ProteinTip | null {
  const deficit = Math.round(target - eaten);
  if (deficit < 15) return null;

  const hoursIn = now.getHours() + now.getMinutes() / 60 - 8;
  const pace = Math.min(1, Math.max(0.2, hoursIn / 13));
  const expected = target * pace;
  if (eaten >= expected - 10) return null;

  const suggestions: ProteinSuggestion[] = PROTEIN_BOOSTERS.flatMap((b) => {
    const food = getBuiltInFood(b.foodId);
    if (!food || !dietAllows(diet, food.diet)) return [];
    return [{ food, servings: b.servings, label: b.label, protein: Math.round(food.protein * b.servings) }];
  }).slice(0, 3);

  const [a, b] = suggestions;
  const ideas = b
    ? `Add ${a.label} (+${a.protein} g) or ${b.label} (+${b.protein} g)`
    : a
      ? `Add ${a.label} (+${a.protein} g)`
      : 'Add a protein-rich snack';

  return {
    deficit,
    message: `You're ${deficit} g away from today's protein target. ${ideas} to close the gap!`,
    suggestions,
  };
}

export function formatServings(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(n * 4 === Math.round(n * 4) ? 2 : 1).replace(/0$/, '');
}
