import { addDays, daysBetween } from './dates';
import type { DateKey } from './types';

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';

export interface CycleStatus {
  day: number;
  phase: CyclePhase;
  label: string;
  tip: string;
  /** Late luteal or period days, when water retention commonly raises scale weight. */
  waterRetentionLikely: boolean;
  nextPeriod: DateKey;
}

const TIPS: Record<CyclePhase, { label: string; tip: string }> = {
  menstrual: {
    label: 'Period',
    tip: 'Train as normal if you feel good — meta-analyses find only trivial strength dips across the cycle. If cramps hit, go lighter or walk. Pair iron-rich foods (palak, rajma, chana) with lemon or amla for better absorption.',
  },
  follicular: {
    label: 'Follicular phase',
    tip: 'Energy and mood often rise now. A good window to push for rep or weight PRs.',
  },
  ovulatory: {
    label: 'Ovulation window',
    tip: 'Feeling strong is common. Keep warm-ups thorough and knee control crisp on lunges and squats.',
  },
  luteal: {
    label: 'Luteal phase',
    tip: 'Resting metabolism rises slightly and cravings are normal. Lean on protein and fibre (dal, sprouts, curd). The scale may read 0.5–2 kg higher from water — that\u2019s not fat.',
  },
};

export function cycleStatus(periodStarts: DateKey[], cycleLength: number, today: DateKey): CycleStatus | null {
  const last = [...periodStarts].filter((d) => d <= today).sort().at(-1);
  if (!last) return null;
  const length = Math.min(45, Math.max(21, cycleLength));
  const elapsed = daysBetween(last, today);
  if (elapsed > length + 14) return null;
  const day = (elapsed % length) + 1;
  const ovulationDay = length - 14;

  let phase: CyclePhase;
  if (day <= 5) phase = 'menstrual';
  else if (day < ovulationDay - 1) phase = 'follicular';
  else if (day <= ovulationDay + 1) phase = 'ovulatory';
  else phase = 'luteal';

  const cycleStart = addDays(last, elapsed - (day - 1));
  return {
    day,
    phase,
    ...TIPS[phase],
    waterRetentionLikely: phase === 'menstrual' || day >= length - 6,
    nextPeriod: addDays(cycleStart, length),
  };
}

/** Average cycle length from logged period starts, or null with fewer than two. */
export function averageCycleLength(periodStarts: DateKey[]): number | null {
  const sorted = [...periodStarts].sort();
  const gaps = sorted
    .slice(1)
    .map((d, i) => daysBetween(sorted[i], d))
    .filter((g) => g >= 21 && g <= 45);
  if (gaps.length === 0) return null;
  return Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length);
}
