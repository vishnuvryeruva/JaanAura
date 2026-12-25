import { EXERCISES, WORKOUT_PLAN, type ExerciseSlot, type WorkoutDay } from '@/data/workoutPlans';
import { addDays, startOfWeek } from './dates';
import { uid } from './id';
import type { DateKey, LoggedSet, SessionExercise, WorkoutSession } from './types';

export interface SetPerformance {
  weightKg: number;
  reps: number;
}

const toPerf = (s: LoggedSet): SetPerformance | null =>
  s.done && s.reps !== null && s.reps > 0 ? { weightKg: s.weightKg ?? 0, reps: s.reps } : null;

export function completedWorkingSets(exercise: SessionExercise): SetPerformance[] {
  return exercise.sets
    .filter((s) => s.kind === 'working')
    .map(toPerf)
    .filter((p): p is SetPerformance => p !== null);
}

export function isBetter(a: SetPerformance, b: SetPerformance): boolean {
  return a.weightKg > b.weightKg || (a.weightKg === b.weightKg && a.reps > b.reps);
}

export function bestOf(sets: SetPerformance[]): SetPerformance | null {
  return sets.reduce<SetPerformance | null>((best, s) => (!best || isBetter(s, best) ? s : best), null);
}

export interface LastPerformance {
  date: DateKey;
  sets: SetPerformance[];
  /** Working sets by position, `null` where that set wasn't completed. */
  bySetIndex: (SetPerformance | null)[];
  best: SetPerformance | null;
}

/** Most recent finished session (history is stored newest-first) that logged this exercise. */
export function lastPerformance(history: WorkoutSession[], exerciseId: string): LastPerformance | null {
  for (const session of history) {
    const ex = session.exercises.find((e) => e.exerciseId === exerciseId);
    if (!ex) continue;
    const sets = completedWorkingSets(ex);
    if (sets.length === 0) continue;
    const bySetIndex = ex.sets.filter((s) => s.kind === 'working').map(toPerf);
    return { date: session.date, sets, bySetIndex, best: bestOf(sets) };
  }
  return null;
}

/**
 * Describes how a completed set beat the comparable set from last session,
 * e.g. "+2.5 kg" or "+2 reps". Returns null when it isn't an improvement.
 */
export function prLabel(current: SetPerformance, previous: SetPerformance | null): string | null {
  if (!previous) return null;
  if (current.weightKg > previous.weightKg) {
    const diff = Math.round((current.weightKg - previous.weightKg) * 100) / 100;
    return `+${diff} kg`;
  }
  if (current.weightKg === previous.weightKg && current.reps > previous.reps) {
    const diff = current.reps - previous.reps;
    return `+${diff} rep${diff === 1 ? '' : 's'}`;
  }
  return null;
}

export function progressionHint(slot: ExerciseSlot, last: LastPerformance | null): string | null {
  if (!last || last.sets.length < slot.workingSets) return null;
  const topHit = last.sets.slice(0, slot.workingSets).every((s) => s.reps >= slot.repRange[1]);
  if (!topHit) return null;
  const isBodyweight = last.sets.every((s) => s.weightKg === 0);
  return isBodyweight
    ? 'You hit the top of the rep range on every set last time — add a little weight or slow down the lowering phase today.'
    : 'You hit the top of the rep range on every set last time — add 1–2.5 kg today!';
}

export function buildSessionExercise(slot: ExerciseSlot, useAlternative: boolean): SessionExercise {
  const sets: LoggedSet[] = [
    ...Array.from({ length: slot.warmupSets }, () => ({
      id: uid('s'),
      kind: 'warmup' as const,
      weightKg: null,
      reps: null,
      done: false,
    })),
    ...Array.from({ length: slot.workingSets }, () => ({
      id: uid('s'),
      kind: 'working' as const,
      weightKg: null,
      reps: null,
      done: false,
    })),
  ];
  return {
    slotId: slot.id,
    exerciseId: useAlternative ? slot.alternativeId : slot.primaryId,
    usingAlternative: useAlternative,
    sets,
  };
}

/** Hard working sets per muscle group over the last 7 days (primary muscle only). */
export function weeklySetsByMuscle(history: WorkoutSession[], today: DateKey): { muscle: string; sets: number }[] {
  const from = addDays(today, -6);
  const counts = new Map<string, number>();
  for (const session of history) {
    if (session.date < from || session.date > today) continue;
    for (const ex of session.exercises) {
      const muscle = EXERCISES[ex.exerciseId]?.muscles[0];
      if (!muscle) continue;
      counts.set(muscle, (counts.get(muscle) ?? 0) + completedWorkingSets(ex).length);
    }
  }
  return [...counts.entries()].map(([muscle, sets]) => ({ muscle, sets })).sort((a, b) => b.sets - a.sets);
}

export function sessionVolume(session: WorkoutSession): number {
  return session.exercises.reduce(
    (sum, ex) => sum + completedWorkingSets(ex).reduce((s, set) => s + set.weightKg * set.reps, 0),
    0,
  );
}

export function completedSetCount(session: WorkoutSession): number {
  return session.exercises.reduce((n, ex) => n + ex.sets.filter((s) => s.done).length, 0);
}

export interface SessionPR {
  exerciseId: string;
  name: string;
  label: string;
  set: SetPerformance;
}

/** PRs in `session` relative to each exercise's previous best in `history`. */
export function sessionPRs(session: WorkoutSession, history: WorkoutSession[]): SessionPR[] {
  const prior = history.filter((h) => h.id !== session.id && h.startedAt < session.startedAt);
  return session.exercises.flatMap((ex) => {
    const best = bestOf(completedWorkingSets(ex));
    const last = lastPerformance(prior, ex.exerciseId);
    if (!best || !last?.best) return [];
    const label = prLabel(best, last.best);
    return label ? [{ exerciseId: ex.exerciseId, name: EXERCISES[ex.exerciseId]?.name ?? ex.exerciseId, label, set: best }] : [];
  });
}

export function nextWorkoutDay(history: WorkoutSession[], plan: WorkoutDay[] = WORKOUT_PLAN): WorkoutDay {
  const last = history[0];
  if (!last) return plan[0];
  const idx = plan.findIndex((d) => d.id === last.dayId);
  return plan[(idx + 1) % plan.length];
}

export function sessionsThisWeek(history: WorkoutSession[], today: DateKey): WorkoutSession[] {
  const weekStart = startOfWeek(today);
  return history.filter((s) => s.date >= weekStart && s.date <= today);
}

export function estimate1RM(set: SetPerformance): number {
  if (set.reps === 1) return set.weightKg;
  return set.weightKg * (1 + set.reps / 30);
}

export interface TopLift {
  exerciseId: string;
  name: string;
  best: SetPerformance;
  e1rm: number;
  date: DateKey;
}

export function topLifts(history: WorkoutSession[], limit = 6): TopLift[] {
  const map = new Map<string, TopLift>();
  for (const session of history) {
    for (const ex of session.exercises) {
      for (const set of completedWorkingSets(ex)) {
        if (set.weightKg <= 0) continue;
        const e1rm = estimate1RM(set);
        const current = map.get(ex.exerciseId);
        if (!current || e1rm > current.e1rm) {
          map.set(ex.exerciseId, {
            exerciseId: ex.exerciseId,
            name: EXERCISES[ex.exerciseId]?.name ?? ex.exerciseId,
            best: set,
            e1rm,
            date: session.date,
          });
        }
      }
    }
  }
  return [...map.values()].sort((a, b) => b.e1rm - a.e1rm).slice(0, limit);
}

/** Consecutive weeks (ending this week or last) with at least one workout. */
export function weekStreak(history: WorkoutSession[], today: DateKey): number {
  const weeks = new Set(history.map((s) => startOfWeek(s.date)));
  let cursor = startOfWeek(today);
  if (!weeks.has(cursor)) cursor = addDays(cursor, -7);
  let streak = 0;
  while (weeks.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -7);
  }
  return streak;
}

export function formatWeight(kg: number): string {
  return Number.isInteger(kg) ? String(kg) : String(Math.round(kg * 100) / 100);
}

export function formatSet(set: SetPerformance, bodyweight = false): string {
  if (bodyweight && set.weightKg === 0) return `BW × ${set.reps}`;
  return `${formatWeight(set.weightKg)} kg × ${set.reps}`;
}
