import { getBuiltInFood, INDIAN_FOODS } from '@/data/indianFoods';
import { EXERCISES, getExercise, PROGRAMS, type ExerciseSlot, type ProgramId, type WorkoutDay } from '@/data/workoutPlans';
import { todayKey } from '@/lib/dates';
import { uid } from '@/lib/id';
import { entryTotals, mealForTime, mealLabel } from '@/lib/nutrition';
import type { ActivityLevel, Diet, Food, Goal, MealType } from '@/lib/types';
import { formatSet, lastPerformance } from '@/lib/workout';
import { useFitnessStore } from '@/store/useFitnessStore';

type JsonSchema = Record<string, unknown>;

export interface ToolDefinition {
  type: 'function';
  function: { name: string; description: string; parameters: JsonSchema };
}

export interface ToolOutcome {
  result: unknown;
  /** Shown to the user as a "done" chip when the tool changed something. */
  action?: string;
}

const MEALS = ['breakfast', 'lunch', 'snacks', 'dinner'];
const str = { type: 'string' };
const num = { type: 'number' };
const int = { type: 'integer' };

const fn = (name: string, description: string, properties: JsonSchema = {}, required: string[] = []): ToolDefinition => ({
  type: 'function',
  function: { name, description, parameters: { type: 'object', properties, required } },
});

export const TOOL_DEFINITIONS: ToolDefinition[] = [
  fn('search_foods', 'Search the Indian food database (and her saved foods). Always search before logging a food.', { query: str }, ['query']),
  fn(
    'log_food',
    'Log a food from the database to her diary.',
    {
      food_id: str,
      servings: { type: 'number', description: 'Number of listed servings, e.g. 2 for two rotis. 0.25–10.' },
      meal: { type: 'string', enum: MEALS },
      date: { type: 'string', description: 'YYYY-MM-DD, defaults to today' },
    },
    ['food_id', 'servings'],
  ),
  fn(
    'log_estimated_food',
    'Log a food that is NOT in the database using your best nutrition estimate per serving. Only use after search_foods finds nothing suitable, and tell her it is an estimate.',
    {
      name: str,
      serving: { type: 'string', description: 'Human serving, e.g. "1 bowl (200 g)"' },
      serving_grams: num,
      calories: num,
      protein: num,
      carbs: num,
      fat: num,
      diet: { type: 'string', enum: ['veg', 'egg', 'nonveg'] },
      servings: num,
      meal: { type: 'string', enum: MEALS },
      save_to_my_foods: { type: 'boolean', description: 'Save for quick logging later' },
    },
    ['name', 'serving', 'calories', 'protein', 'carbs', 'fat', 'diet', 'servings'],
  ),
  fn('get_food_log', 'Get everything logged on a given day with totals.', { date: str }, ['date']),
  fn('log_weight', 'Log her body weight for today in kg.', { kg: num }, ['kg']),
  fn('add_water', 'Add glasses of water to today (negative to remove).', { glasses: int }, ['glasses']),
  fn('log_period_start', 'Log the first day of her period (enables cycle-aware coaching).', { date: str }),
  fn(
    'replace_exercise',
    'Replace an exercise in a workout day with another from the exercise library. Use role "alternative" to change the home swap instead.',
    {
      day_id: str,
      slot_id: str,
      exercise_id: str,
      role: { type: 'string', enum: ['primary', 'alternative'] },
    },
    ['day_id', 'slot_id', 'exercise_id'],
  ),
  fn(
    'add_exercise',
    'Add an exercise from the library to a workout day.',
    {
      day_id: str,
      exercise_id: str,
      alternative_id: { type: 'string', description: 'Home alternative from the library; defaults to the same exercise' },
      sets: int,
      rep_min: int,
      rep_max: int,
      rest_seconds: int,
      position: { type: 'integer', description: '0-based index; defaults to the end' },
    },
    ['day_id', 'exercise_id', 'sets', 'rep_min', 'rep_max'],
  ),
  fn('remove_exercise', 'Remove an exercise slot from a workout day.', { day_id: str, slot_id: str }, ['day_id', 'slot_id']),
  fn(
    'reorder_exercises',
    'Set the order of exercises in a day. Pass every slot_id of that day in the new order.',
    { day_id: str, slot_ids: { type: 'array', items: str } },
    ['day_id', 'slot_ids'],
  ),
  fn(
    'update_exercise_targets',
    'Change sets, rep range, rest or warm-up sets for one exercise slot.',
    { day_id: str, slot_id: str, sets: int, rep_min: int, rep_max: int, rest_seconds: int, warmup_sets: int },
    ['day_id', 'slot_id'],
  ),
  fn(
    'switch_program',
    'Switch training program. This resets plan customisations.',
    { program_id: { type: 'string', enum: Object.keys(PROGRAMS) } },
    ['program_id'],
  ),
  fn('reset_plan', 'Undo all exercise customisations and go back to the preset program.'),
  fn(
    'set_home_mode',
    'Use the home (dumbbell/band/bodyweight) alternative for every exercise, or go back to the gym versions. Optionally for one day only.',
    { use_home: { type: 'boolean' }, day_id: str },
    ['use_home'],
  ),
  fn('get_exercise_history', 'Her last logged sets and best set for an exercise.', { exercise_id: str }, ['exercise_id']),
  fn(
    'update_profile',
    'Change her goal, goal weight, diet type or activity level. Calorie and macro targets recalculate automatically.',
    {
      goal: { type: 'string', enum: ['fat_loss', 'lean_toning', 'muscle_gain'] },
      goal_weight_kg: num,
      diet: { type: 'string', enum: ['veg', 'egg', 'nonveg'] },
      activity_level: { type: 'string', enum: ['sedentary', 'light', 'moderate', 'active', 'very_active'] },
    },
  ),
  fn('update_daily_goals', 'Change her daily water (glasses) or step goal.', { water_glasses: int, step_goal: int }),
  fn(
    'remember_preference',
    'Save a lasting preference or constraint so you respect it in future chats (likes, dislikes, injuries, schedule, foods she avoids).',
    { note: str },
    ['note'],
  ),
  fn('forget_preference', 'Delete a saved preference by its index in the memory list.', { index: int }, ['index']),
];

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const isDate = (d: unknown): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const asMeal = (m: unknown): MealType => (MEALS.includes(m as string) ? (m as MealType) : mealForTime());

function fail(message: string): ToolOutcome {
  return { result: { ok: false, error: message } };
}

function searchFoods(query: string): Food[] {
  const { customFoods } = useFitnessStore.getState();
  const tokens = query.toLowerCase().split(/[\s,]+/).filter((t) => t.length > 1);
  if (tokens.length === 0) return [];
  return [...customFoods, ...INDIAN_FOODS]
    .map((f) => {
      const hay = [f.name, ...(f.aliases ?? [])].join(' ').toLowerCase();
      return { f, score: tokens.filter((t) => hay.includes(t)).length };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((x) => x.f);
}

/** Applies a change to one day of the (cloned) plan, refusing while that day is being trained. */
function editDay(dayId: string, change: (day: WorkoutDay) => string | null): ToolOutcome | null {
  const state = useFitnessStore.getState();
  const plan: WorkoutDay[] = JSON.parse(JSON.stringify(state.getPlan()));
  const day = plan.find((d) => d.id === dayId);
  if (!day) return fail(`Unknown day_id "${dayId}".`);
  if (state.activeSession?.dayId === dayId) {
    return fail('That workout is in progress. Ask her to finish or discard it before changing the plan.');
  }
  const error = change(day);
  if (error) return fail(error);
  state.editPlan(() => plan);
  return null;
}

const exerciseName = (id: string) => EXERCISES[id]?.name ?? id;

export function executeTool(name: string, args: Record<string, unknown>): ToolOutcome {
  const store = useFitnessStore.getState();
  const today = todayKey();

  switch (name) {
    case 'search_foods': {
      const results = searchFoods(String(args.query ?? ''));
      return {
        result: results.map((f) => ({
          id: f.id,
          name: f.name,
          serving: f.serving,
          kcal: f.calories,
          protein: f.protein,
          carbs: f.carbs,
          fat: f.fat,
          diet: f.diet,
        })),
      };
    }

    case 'log_food': {
      const food = getBuiltInFood(String(args.food_id)) ?? store.customFoods.find((f) => f.id === args.food_id);
      if (!food) return fail('Unknown food_id. Use search_foods first.');
      const servings = clamp(Number(args.servings) || 1, 0.25, 10);
      const meal = asMeal(args.meal);
      const date = isDate(args.date) ? args.date : today;
      const entry = store.addFood({ food, servings, meal, date });
      const t = entryTotals(entry);
      return {
        result: { ok: true, logged: food.name, servings, kcal: Math.round(t.calories), protein: Math.round(t.protein) },
        action: `Logged ${servings} × ${food.name} to ${mealLabel(meal)}`,
      };
    }

    case 'log_estimated_food': {
      const diet = (['veg', 'egg', 'nonveg'].includes(args.diet as string) ? args.diet : 'veg') as Diet;
      const base = {
        name: String(args.name),
        serving: String(args.serving),
        servingGrams: Number(args.serving_grams) || 100,
        calories: Math.max(0, Number(args.calories) || 0),
        protein: Math.max(0, Number(args.protein) || 0),
        carbs: Math.max(0, Number(args.carbs) || 0),
        fat: Math.max(0, Number(args.fat) || 0),
        diet,
      };
      const food: Food = args.save_to_my_foods
        ? store.saveCustomFood(base)
        : { ...base, id: uid('ai-'), category: 'custom', isCustom: true };
      const servings = clamp(Number(args.servings) || 1, 0.25, 10);
      const meal = asMeal(args.meal);
      store.addFood({ food, servings, meal, date: today });
      return {
        result: { ok: true, logged: food.name, estimated: true },
        action: `Logged ${servings} × ${food.name} (estimate) to ${mealLabel(meal)}`,
      };
    }

    case 'get_food_log': {
      const date = isDate(args.date) ? args.date : today;
      const entries = store.foodLog.filter((e) => e.date === date);
      const totals = entries.reduce(
        (acc, e) => {
          const t = entryTotals(e);
          return { kcal: acc.kcal + t.calories, protein: acc.protein + t.protein, carbs: acc.carbs + t.carbs, fat: acc.fat + t.fat };
        },
        { kcal: 0, protein: 0, carbs: 0, fat: 0 },
      );
      return {
        result: {
          date,
          entries: entries.map((e) => ({ meal: e.meal, name: e.name, servings: e.servings, kcal: Math.round(e.calories * e.servings) })),
          totals: Object.fromEntries(Object.entries(totals).map(([k, v]) => [k, Math.round(v)])),
        },
      };
    }

    case 'log_weight': {
      const kg = Number(args.kg);
      if (!(kg >= 30 && kg <= 250)) return fail('Weight must be between 30 and 250 kg.');
      store.logWeight(kg);
      return { result: { ok: true }, action: `Logged weigh-in: ${kg.toFixed(1)} kg` };
    }

    case 'add_water': {
      const current = store.habits[today]?.water ?? 0;
      const next = clamp(current + (Math.round(Number(args.glasses)) || 0), 0, 30);
      store.setWater(today, next);
      return { result: { ok: true, glasses_today: next }, action: `Water today: ${next} glasses` };
    }

    case 'log_period_start': {
      const date = isDate(args.date) ? args.date : today;
      if (!store.periodStarts.includes(date)) store.togglePeriodStart(date);
      if (!store.settings.cycleTracking) store.updateSettings({ cycleTracking: true });
      return { result: { ok: true }, action: `Logged period start (${date}) · cycle-aware coaching on` };
    }

    case 'replace_exercise': {
      const exerciseId = String(args.exercise_id);
      if (!EXERCISES[exerciseId]) return fail(`Unknown exercise_id "${exerciseId}". Pick one from the library.`);
      const role = args.role === 'alternative' ? 'alternativeId' : 'primaryId';
      let from = '';
      const err = editDay(String(args.day_id), (day) => {
        const slot = day.slots.find((s) => s.id === args.slot_id);
        if (!slot) return `Unknown slot_id "${String(args.slot_id)}" in ${day.name}.`;
        from = exerciseName(slot[role]);
        slot[role] = exerciseId;
        return null;
      });
      if (err) return err;
      return { result: { ok: true }, action: `Swapped ${from} → ${exerciseName(exerciseId)}` };
    }

    case 'add_exercise': {
      const exerciseId = String(args.exercise_id);
      const altId = args.alternative_id ? String(args.alternative_id) : exerciseId;
      if (!EXERCISES[exerciseId] || !EXERCISES[altId]) return fail('Unknown exercise_id. Pick from the library.');
      const repMin = clamp(Math.round(Number(args.rep_min)) || 8, 3, 30);
      const repMax = clamp(Math.round(Number(args.rep_max)) || 12, repMin, 30);
      let dayName = '';
      const err = editDay(String(args.day_id), (day) => {
        if (day.slots.length >= 10) return 'That day already has 10 exercises — remove one first.';
        dayName = day.name;
        const slot: ExerciseSlot = {
          id: uid('slot-'),
          primaryId: exerciseId,
          alternativeId: altId,
          warmupSets: 0,
          workingSets: clamp(Math.round(Number(args.sets)) || 3, 1, 6),
          repRange: [repMin, repMax],
          restSeconds: clamp(Math.round(Number(args.rest_seconds)) || 90, 30, 300),
          rir: repMax >= 15 ? '0–1' : '1–2',
          perSide: getExercise(exerciseId).perSide,
        };
        const pos = args.position === undefined ? day.slots.length : clamp(Number(args.position), 0, day.slots.length);
        day.slots.splice(pos, 0, slot);
        return null;
      });
      if (err) return err;
      return { result: { ok: true }, action: `Added ${exerciseName(exerciseId)} to ${dayName}` };
    }

    case 'remove_exercise': {
      let removed = '';
      const err = editDay(String(args.day_id), (day) => {
        const idx = day.slots.findIndex((s) => s.id === args.slot_id);
        if (idx < 0) return `Unknown slot_id "${String(args.slot_id)}".`;
        if (day.slots.length <= 2) return 'A day needs at least 2 exercises.';
        removed = exerciseName(day.slots[idx].primaryId);
        day.slots.splice(idx, 1);
        return null;
      });
      if (err) return err;
      return { result: { ok: true }, action: `Removed ${removed}` };
    }

    case 'reorder_exercises': {
      const ids = Array.isArray(args.slot_ids) ? args.slot_ids.map(String) : [];
      let dayName = '';
      const err = editDay(String(args.day_id), (day) => {
        const current = day.slots.map((s) => s.id);
        if (ids.length !== current.length || !current.every((id) => ids.includes(id))) {
          return `slot_ids must contain exactly these ids: ${current.join(', ')}`;
        }
        day.slots.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
        dayName = day.name;
        return null;
      });
      if (err) return err;
      return { result: { ok: true }, action: `Reordered ${dayName}` };
    }

    case 'update_exercise_targets': {
      let label = '';
      const err = editDay(String(args.day_id), (day) => {
        const slot = day.slots.find((s) => s.id === args.slot_id);
        if (!slot) return `Unknown slot_id "${String(args.slot_id)}".`;
        if (args.sets !== undefined) slot.workingSets = clamp(Math.round(Number(args.sets)), 1, 6);
        if (args.warmup_sets !== undefined) slot.warmupSets = clamp(Math.round(Number(args.warmup_sets)), 0, 3);
        if (args.rest_seconds !== undefined) slot.restSeconds = clamp(Math.round(Number(args.rest_seconds)), 30, 300);
        const lo = args.rep_min !== undefined ? clamp(Math.round(Number(args.rep_min)), 3, 30) : slot.repRange[0];
        const hi = args.rep_max !== undefined ? clamp(Math.round(Number(args.rep_max)), lo, 30) : Math.max(lo, slot.repRange[1]);
        slot.repRange = [lo, hi];
        label = `${exerciseName(slot.primaryId)}: ${slot.workingSets} × ${lo}–${hi}, rest ${slot.restSeconds}s`;
        return null;
      });
      if (err) return err;
      return { result: { ok: true }, action: `Updated ${label}` };
    }

    case 'switch_program': {
      const id = String(args.program_id) as ProgramId;
      if (!PROGRAMS[id]) return fail('Unknown program_id.');
      if (store.activeSession) return fail('A workout is in progress. Finish or discard it first.');
      store.setProgram(id);
      return { result: { ok: true }, action: `Switched to ${PROGRAMS[id].name} (${PROGRAMS[id].daysPerWeek} days/week)` };
    }

    case 'reset_plan': {
      store.resetPlan();
      return { result: { ok: true }, action: 'Reset the plan to the preset program' };
    }

    case 'set_home_mode': {
      const useHome = Boolean(args.use_home);
      const dayId = args.day_id ? String(args.day_id) : undefined;
      const n = store.setHomeMode(useHome, dayId);
      return {
        result: { ok: true, slots_changed: n },
        action: `${useHome ? 'Home' : 'Gym'} versions on${dayId ? ` for ${store.getPlan().find((d) => d.id === dayId)?.name ?? dayId}` : ' for all workouts'}`,
      };
    }

    case 'get_exercise_history': {
      const id = String(args.exercise_id);
      const last = lastPerformance(store.history, id);
      if (!last) return { result: { exercise: exerciseName(id), history: 'Not logged yet' } };
      return {
        result: {
          exercise: exerciseName(id),
          last_date: last.date,
          last_sets: last.sets.map((s) => formatSet(s)),
          best: last.best ? formatSet(last.best) : null,
        },
      };
    }

    case 'update_profile': {
      if (!store.profile) return fail('No profile yet.');
      const patch: Record<string, unknown> = {};
      if (['fat_loss', 'lean_toning', 'muscle_gain'].includes(args.goal as string)) patch.goal = args.goal as Goal;
      if (['veg', 'egg', 'nonveg'].includes(args.diet as string)) patch.diet = args.diet as Diet;
      if (['sedentary', 'light', 'moderate', 'active', 'very_active'].includes(args.activity_level as string)) {
        patch.activityLevel = args.activity_level as ActivityLevel;
      }
      const gw = Number(args.goal_weight_kg);
      if (gw >= 35 && gw <= 200) patch.goalWeightKg = Math.round(gw * 10) / 10;
      if (Object.keys(patch).length === 0) return fail('Nothing valid to update.');
      store.updateProfile(patch);
      return { result: { ok: true, updated: patch }, action: `Updated profile: ${Object.keys(patch).join(', ')}` };
    }

    case 'update_daily_goals': {
      const patch: Record<string, number> = {};
      if (args.water_glasses !== undefined) patch.waterGoalGlasses = clamp(Math.round(Number(args.water_glasses)), 4, 16);
      if (args.step_goal !== undefined) patch.stepGoal = clamp(Math.round(Number(args.step_goal) / 500) * 500, 2000, 30000);
      if (Object.keys(patch).length === 0) return fail('Nothing to update.');
      store.updateSettings(patch);
      return {
        result: { ok: true, ...patch },
        action: [
          patch.waterGoalGlasses ? `Water goal ${patch.waterGoalGlasses} glasses` : null,
          patch.stepGoal ? `Step goal ${patch.stepGoal.toLocaleString()}` : null,
        ]
          .filter(Boolean)
          .join(' · '),
      };
    }

    case 'remember_preference': {
      const note = String(args.note ?? '').trim().slice(0, 200);
      if (!note) return fail('Empty note.');
      store.remember(note);
      return { result: { ok: true }, action: `Remembered: “${note}”` };
    }

    case 'forget_preference': {
      const i = Number(args.index);
      const note = store.coachMemory[i];
      if (note === undefined) return fail('No preference at that index.');
      store.forget(i);
      return { result: { ok: true }, action: `Forgot: “${note}”` };
    }

    default:
      return fail(`Unknown tool ${name}`);
  }
}
