export type Sex = 'female' | 'male';
export type Diet = 'veg' | 'egg' | 'nonveg';
export type Goal = 'fat_loss' | 'lean_toning' | 'muscle_gain';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
export type ThemeMode = 'system' | 'light' | 'dark';
export type MealType = 'breakfast' | 'lunch' | 'snacks' | 'dinner';
export type InjuryArea = 'knees' | 'lower_back' | 'shoulders' | 'wrists' | 'neck';
export type FocusArea = 'balanced' | 'glutes_legs' | 'upper_body' | 'core_tone';
export type TrainingEquipment = 'gym' | 'home_dumbbells' | 'bodyweight';

/** Local calendar day in `YYYY-MM-DD` form. */
export type DateKey = string;

export interface Profile {
  name: string;
  sex: Sex;
  age: number;
  heightCm: number;
  currentWeightKg: number;
  startWeightKg: number;
  goalWeightKg: number;
  activityLevel: ActivityLevel;
  goal: Goal;
  diet: Diet;
  injuries?: InjuryArea[];
  focusArea?: FocusArea;
  equipment?: TrainingEquipment;
  daysPerWeek?: 3 | 4;
  createdAt: string;
}

export interface Settings {
  themeMode: ThemeMode;
  waterGoalGlasses: number;
  glassMl: number;
  stepGoal: number;
  birthdayMode: boolean;
  giftNote: string;
  giftFrom: string;
  /** kcal added to (or removed from) the calculated target by weekly check-ins. */
  calorieAdjustment: number;
  cycleTracking: boolean;
  cycleLengthDays: number;
  aiModel: string;
  /** OpenAI-compatible base URL; point at your own proxy to keep the key off the phone. */
  aiBaseUrl: string;
}

export interface Readiness {
  sleepHours: number;
  /** 1 (drained) – 5 (buzzing). */
  energy: number;
  /** 1 (fresh) – 5 (very sore). */
  soreness: number;
  /** 1 (calm) – 5 (very stressed). */
  stress: number;
}

export interface MeasurementEntry {
  id: string;
  date: DateKey;
  waistCm?: number;
  hipsCm?: number;
  thighCm?: number;
  armCm?: number;
}

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** Human-readable list of changes the coach made in the app this turn. */
  actions?: string[];
  error?: boolean;
  createdAt: string;
}

export type FoodCategory =
  | 'staples'
  | 'protein'
  | 'dal_curry'
  | 'sabzi'
  | 'snacks'
  | 'drinks'
  | 'fruits_nuts'
  | 'sweets'
  | 'extras'
  | 'custom';

export interface Food {
  id: string;
  name: string;
  /** Alternate / regional names used for search. */
  aliases?: string[];
  category: FoodCategory;
  /** Human serving description, e.g. "1 medium (40 g)". */
  serving: string;
  servingGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  diet: Diet;
  isCustom?: boolean;
}

export interface FoodLogEntry {
  id: string;
  date: DateKey;
  meal: MealType;
  foodId: string;
  name: string;
  serving: string;
  servings: number;
  diet: Diet;
  /** Macros for a single serving, snapshotted at log time. */
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  loggedAt: string;
}

export interface WeightEntry {
  id: string;
  date: DateKey;
  weightKg: number;
}

export interface DailyHabits {
  water: number;
  steps: number;
  movement: boolean;
}

export type SetKind = 'warmup' | 'working';

export interface LoggedSet {
  id: string;
  kind: SetKind;
  weightKg: number | null;
  reps: number | null;
  done: boolean;
}

export interface SessionExercise {
  slotId: string;
  exerciseId: string;
  usingAlternative: boolean;
  sets: LoggedSet[];
}

export interface WorkoutSession {
  id: string;
  dayId: string;
  date: DateKey;
  startedAt: string;
  finishedAt?: string;
  exercises: SessionExercise[];
}

export type CheckInStatus =
  | 'insufficient_data'
  | 'on_track'
  | 'too_fast'
  | 'too_slow'
  | 'stalled'
  | 'goal_reached';

export interface CheckIn {
  id: string;
  date: DateKey;
  weekAvg: number | null;
  prevWeekAvg: number | null;
  changeKg: number | null;
  ratePct: number | null;
  status: CheckInStatus;
  title: string;
  message: string;
  suggestedAdjustmentKcal: number;
  applied: boolean;
}
