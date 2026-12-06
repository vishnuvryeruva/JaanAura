import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { GIFT_CONFIG } from '@/constants/gift';
import { getSlot, getWorkoutDay } from '@/data/workoutPlans';
import { todayKey } from '@/lib/dates';
import { uid } from '@/lib/id';
import { evaluateCheckIn } from '@/lib/progress';
import type {
  CheckIn,
  DailyHabits,
  DateKey,
  Food,
  FoodLogEntry,
  LoggedSet,
  MealType,
  Profile,
  Settings,
  WeightEntry,
  WorkoutSession,
} from '@/lib/types';
import { buildSessionExercise } from '@/lib/workout';

export const DEFAULT_SETTINGS: Settings = {
  themeMode: 'system',
  waterGoalGlasses: 8,
  glassMl: 250,
  stepGoal: 8000,
  birthdayMode: GIFT_CONFIG.enabled,
  giftNote: GIFT_CONFIG.note,
  giftFrom: GIFT_CONFIG.from,
  calorieAdjustment: 0,
};

export const EMPTY_HABITS: DailyHabits = { water: 0, steps: 0, movement: false };

interface FitnessData {
  hasOnboarded: boolean;
  profile: Profile | null;
  settings: Settings;
  weights: WeightEntry[];
  foodLog: FoodLogEntry[];
  customFoods: Food[];
  habits: Record<DateKey, DailyHabits>;
  /** Finished workouts, newest first. */
  history: WorkoutSession[];
  activeSession: WorkoutSession | null;
  /** Remembers whether each exercise slot uses its home alternative. */
  swaps: Record<string, boolean>;
  /** Weekly check-ins, newest first. */
  checkIns: CheckIn[];
}

export type OnboardingInput = Omit<Profile, 'createdAt' | 'startWeightKg'>;

interface FitnessActions {
  completeOnboarding: (input: OnboardingInput) => void;
  updateProfile: (patch: Partial<Profile>) => void;
  updateSettings: (patch: Partial<Settings>) => void;

  logWeight: (weightKg: number, date?: DateKey) => void;
  deleteWeight: (id: string) => void;

  addFood: (input: { food: Food; servings: number; meal: MealType; date: DateKey }) => FoodLogEntry;
  updateFoodServings: (id: string, servings: number) => void;
  removeFood: (id: string) => void;
  copyMeal: (fromDate: DateKey, toDate: DateKey, meal: MealType) => number;
  saveCustomFood: (food: Omit<Food, 'id' | 'isCustom' | 'category'>) => Food;
  deleteCustomFood: (id: string) => void;

  setWater: (date: DateKey, glasses: number) => void;
  setSteps: (date: DateKey, steps: number) => void;
  toggleMovement: (date: DateKey) => void;

  startSession: (dayId: string) => WorkoutSession | null;
  updateSet: (slotId: string, setId: string, patch: Partial<Omit<LoggedSet, 'id' | 'kind'>>) => void;
  addSet: (slotId: string) => void;
  removeSet: (slotId: string, setId: string) => void;
  swapExercise: (slotId: string) => void;
  finishSession: () => WorkoutSession | null;
  discardSession: () => void;
  deleteSession: (id: string) => void;

  runCheckIn: () => CheckIn | null;
  applyCheckIn: (id: string) => void;

  resetAll: () => void;
}

export type FitnessState = FitnessData & FitnessActions & { hasHydrated: boolean };

const initialData: FitnessData = {
  hasOnboarded: false,
  profile: null,
  settings: DEFAULT_SETTINGS,
  weights: [],
  foodLog: [],
  customFoods: [],
  habits: {},
  history: [],
  activeSession: null,
  swaps: {},
  checkIns: [],
};

const round1 = (n: number) => Math.round(n * 10) / 10;

export const useFitnessStore = create<FitnessState>()(
  persist(
    (set, get) => {
      const patchHabits = (date: DateKey, patch: (h: DailyHabits) => Partial<DailyHabits>) =>
        set((s) => {
          const current = s.habits[date] ?? EMPTY_HABITS;
          return { habits: { ...s.habits, [date]: { ...current, ...patch(current) } } };
        });

      const patchActiveExercise = (
        slotId: string,
        fn: (sets: LoggedSet[]) => LoggedSet[],
      ) =>
        set((s) => {
          if (!s.activeSession) return {};
          return {
            activeSession: {
              ...s.activeSession,
              exercises: s.activeSession.exercises.map((ex) =>
                ex.slotId === slotId ? { ...ex, sets: fn(ex.sets) } : ex,
              ),
            },
          };
        });

      return {
        ...initialData,
        hasHydrated: false,

        completeOnboarding: (input) => {
          const date = todayKey();
          set((s) => ({
            hasOnboarded: true,
            profile: {
              ...input,
              startWeightKg: input.currentWeightKg,
              createdAt: new Date().toISOString(),
            },
            weights: [
              ...s.weights.filter((w) => w.date !== date),
              { id: uid('w'), date, weightKg: input.currentWeightKg },
            ],
          }));
        },

        updateProfile: (patch) =>
          set((s) => (s.profile ? { profile: { ...s.profile, ...patch } } : {})),

        updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

        logWeight: (weightKg, date = todayKey()) =>
          set((s) => ({
            weights: [
              ...s.weights.filter((w) => w.date !== date),
              { id: uid('w'), date, weightKg: round1(weightKg) },
            ].sort((a, b) => a.date.localeCompare(b.date)),
          })),

        deleteWeight: (id) => set((s) => ({ weights: s.weights.filter((w) => w.id !== id) })),

        addFood: ({ food, servings, meal, date }) => {
          const entry: FoodLogEntry = {
            id: uid('f'),
            date,
            meal,
            foodId: food.id,
            name: food.name,
            serving: food.serving,
            servings,
            diet: food.diet,
            calories: food.calories,
            protein: food.protein,
            carbs: food.carbs,
            fat: food.fat,
            loggedAt: new Date().toISOString(),
          };
          set((s) => ({ foodLog: [...s.foodLog, entry] }));
          return entry;
        },

        updateFoodServings: (id, servings) =>
          set((s) => ({
            foodLog: s.foodLog.map((e) => (e.id === id ? { ...e, servings: Math.max(0.25, servings) } : e)),
          })),

        removeFood: (id) => set((s) => ({ foodLog: s.foodLog.filter((e) => e.id !== id) })),

        copyMeal: (fromDate, toDate, meal) => {
          const source = get().foodLog.filter((e) => e.date === fromDate && e.meal === meal);
          const now = new Date().toISOString();
          const copies = source.map((e) => ({ ...e, id: uid('f'), date: toDate, loggedAt: now }));
          set((s) => ({ foodLog: [...s.foodLog, ...copies] }));
          return copies.length;
        },

        saveCustomFood: (input) => {
          const food: Food = { ...input, id: uid('custom-'), category: 'custom', isCustom: true };
          set((s) => ({ customFoods: [food, ...s.customFoods] }));
          return food;
        },

        deleteCustomFood: (id) => set((s) => ({ customFoods: s.customFoods.filter((f) => f.id !== id) })),

        setWater: (date, glasses) => patchHabits(date, () => ({ water: Math.max(0, Math.min(30, glasses)) })),
        setSteps: (date, steps) => patchHabits(date, () => ({ steps: Math.max(0, Math.round(steps)) })),
        toggleMovement: (date) => patchHabits(date, (h) => ({ movement: !h.movement })),

        startSession: (dayId) => {
          const day = getWorkoutDay(dayId);
          if (!day) return null;
          const { swaps } = get();
          const session: WorkoutSession = {
            id: uid('ws'),
            dayId,
            date: todayKey(),
            startedAt: new Date().toISOString(),
            exercises: day.slots.map((slot) => buildSessionExercise(slot, swaps[slot.id] ?? false)),
          };
          set({ activeSession: session });
          return session;
        },

        updateSet: (slotId, setId, patch) =>
          patchActiveExercise(slotId, (sets) => sets.map((st) => (st.id === setId ? { ...st, ...patch } : st))),

        addSet: (slotId) =>
          patchActiveExercise(slotId, (sets) => {
            const last = [...sets].reverse().find((st) => st.kind === 'working');
            return [
              ...sets,
              { id: uid('s'), kind: 'working', weightKg: last?.weightKg ?? null, reps: null, done: false },
            ];
          }),

        removeSet: (slotId, setId) => patchActiveExercise(slotId, (sets) => sets.filter((st) => st.id !== setId)),

        swapExercise: (slotId) => {
          const slot = getSlot(slotId);
          if (!slot) return;
          const useAlt = !(get().swaps[slotId] ?? false);
          set((s) => ({
            swaps: { ...s.swaps, [slotId]: useAlt },
            activeSession: s.activeSession
              ? {
                  ...s.activeSession,
                  exercises: s.activeSession.exercises.map((ex) =>
                    ex.slotId === slotId ? buildSessionExercise(slot, useAlt) : ex,
                  ),
                }
              : null,
          }));
        },

        finishSession: () => {
          const session = get().activeSession;
          if (!session) return null;
          const finished: WorkoutSession = {
            ...session,
            finishedAt: new Date().toISOString(),
            exercises: session.exercises
              .map((ex) => ({ ...ex, sets: ex.sets.filter((st) => st.done) }))
              .filter((ex) => ex.sets.length > 0),
          };
          if (finished.exercises.length === 0) {
            set({ activeSession: null });
            return null;
          }
          set((s) => ({ activeSession: null, history: [finished, ...s.history] }));
          return finished;
        },

        discardSession: () => set({ activeSession: null }),

        deleteSession: (id) => set((s) => ({ history: s.history.filter((h) => h.id !== id) })),

        runCheckIn: () => {
          const { profile, weights } = get();
          if (!profile) return null;
          const date = todayKey();
          const result = evaluateCheckIn(weights, profile, date);
          const checkIn: CheckIn = { ...result, id: uid('ci'), date, applied: false };
          set((s) => ({
            checkIns: [checkIn, ...s.checkIns],
            // Re-anchor calorie targets to the latest weekly average, like a coach re-weighing you.
            profile:
              s.profile && result.weekAvg !== null && result.status !== 'insufficient_data'
                ? { ...s.profile, currentWeightKg: round1(result.weekAvg) }
                : s.profile,
          }));
          return checkIn;
        },

        applyCheckIn: (id) => {
          const checkIn = get().checkIns.find((c) => c.id === id);
          if (!checkIn || checkIn.applied || checkIn.suggestedAdjustmentKcal === 0) return;
          set((s) => ({
            settings: {
              ...s.settings,
              calorieAdjustment: s.settings.calorieAdjustment + checkIn.suggestedAdjustmentKcal,
            },
            checkIns: s.checkIns.map((c) => (c.id === id ? { ...c, applied: true } : c)),
          }));
        },

        resetAll: () => set({ ...initialData }),
      };
    },
    {
      name: 'jaanaura-store',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s): FitnessData => ({
        hasOnboarded: s.hasOnboarded,
        profile: s.profile,
        settings: s.settings,
        weights: s.weights,
        foodLog: s.foodLog,
        customFoods: s.customFoods,
        habits: s.habits,
        history: s.history,
        activeSession: s.activeSession,
        swaps: s.swaps,
        checkIns: s.checkIns,
      }),
      onRehydrateStorage: () => () => {
        useFitnessStore.setState({ hasHydrated: true });
      },
      merge: (persisted, current) => {
        const data = (persisted ?? {}) as Partial<FitnessData>;
        return { ...current, ...data, settings: { ...DEFAULT_SETTINGS, ...data.settings } };
      },
    },
  ),
);

export const selectHabits = (date: DateKey) => (s: FitnessState) => s.habits[date] ?? EMPTY_HABITS;
