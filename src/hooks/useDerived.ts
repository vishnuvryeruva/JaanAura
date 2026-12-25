import { useEffect, useMemo, useState } from 'react';

import { resolvePlan, type WorkoutDay } from '@/data/workoutPlans';
import { cycleStatus, type CycleStatus } from '@/lib/cycle';
import { todayKey } from '@/lib/dates';
import { calculateTargets, sumEntries, type MacroTargets } from '@/lib/nutrition';
import { scoreReadiness, type ReadinessResult } from '@/lib/readiness';
import type { DateKey } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

export function usePlan(): WorkoutDay[] {
  const programId = useFitnessStore((s) => s.programId);
  const customPlan = useFitnessStore((s) => s.customPlan);
  return useMemo(() => resolvePlan(programId, customPlan), [programId, customPlan]);
}

export function useCycle(date: DateKey = todayKey()): CycleStatus | null {
  const enabled = useFitnessStore((s) => s.settings.cycleTracking);
  const length = useFitnessStore((s) => s.settings.cycleLengthDays);
  const starts = useFitnessStore((s) => s.periodStarts);
  return useMemo(() => (enabled ? cycleStatus(starts, length, date) : null), [enabled, starts, length, date]);
}

export function useReadiness(date: DateKey = todayKey()): ReadinessResult | null {
  const entry = useFitnessStore((s) => s.readiness[date]);
  return useMemo(() => (entry ? scoreReadiness(entry) : null), [entry]);
}

export function useTargets(): MacroTargets | null {
  const profile = useFitnessStore((s) => s.profile);
  const adjustment = useFitnessStore((s) => s.settings.calorieAdjustment);
  return useMemo(() => (profile ? calculateTargets(profile, adjustment) : null), [profile, adjustment]);
}

export function useDayFood(date: DateKey) {
  const log = useFitnessStore((s) => s.foodLog);
  return useMemo(() => {
    const entries = log.filter((e) => e.date === date);
    return { entries, totals: sumEntries(entries) };
  }, [log, date]);
}

/** Re-renders every `intervalMs` and returns the current epoch ms. */
export function useNow(intervalMs = 1000, enabled = true): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, intervalMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [intervalMs, enabled]);
  return now;
}
