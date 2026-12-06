import { useEffect, useMemo, useState } from 'react';

import { calculateTargets, sumEntries, type MacroTargets } from '@/lib/nutrition';
import type { DateKey } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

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
