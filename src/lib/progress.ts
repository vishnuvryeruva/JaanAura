import { addDays } from './dates';
import type { CheckIn, CheckInStatus, DateKey, Goal, Profile, WeightEntry } from './types';

export function sortWeights(entries: WeightEntry[]): WeightEntry[] {
  return [...entries].sort((a, b) => a.date.localeCompare(b.date));
}

export interface TrendPoint {
  date: DateKey;
  weight: number;
  average: number;
}

/** Trailing 7-calendar-day moving average for each logged day. */
export function withMovingAverage(entries: WeightEntry[], windowDays = 7): TrendPoint[] {
  const sorted = sortWeights(entries);
  return sorted.map((entry) => {
    const from = addDays(entry.date, -(windowDays - 1));
    const window = sorted.filter((e) => e.date >= from && e.date <= entry.date);
    const average = window.reduce((sum, e) => sum + e.weightKg, 0) / window.length;
    return { date: entry.date, weight: entry.weightKg, average };
  });
}

export function windowAverage(
  entries: WeightEntry[],
  endKey: DateKey,
  days = 7,
): { avg: number | null; count: number } {
  const from = addDays(endKey, -(days - 1));
  const inWindow = entries.filter((e) => e.date >= from && e.date <= endKey);
  if (inWindow.length === 0) return { avg: null, count: 0 };
  return { avg: inWindow.reduce((s, e) => s + e.weightKg, 0) / inWindow.length, count: inWindow.length };
}

export function latestTrendWeight(entries: WeightEntry[]): number | null {
  const sorted = sortWeights(entries);
  const last = sorted[sorted.length - 1];
  if (!last) return null;
  return windowAverage(sorted, last.date).avg;
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const round2 = (n: number) => Math.round(n * 100) / 100;

type Verdict = Pick<CheckIn, 'status' | 'title' | 'message' | 'suggestedAdjustmentKcal'>;

const ON_TRACK_COPY: Record<Goal, string> = {
  fat_loss: 'Your weight trend is right on track! Keep calories steady, keep lifting, and keep protein high.',
  lean_toning:
    'Weight is holding steady while you train — perfect for recomposition. Focus on adding reps and weight in the gym.',
  muscle_gain: 'You\u2019re gaining at a lean, steady pace. Keep calories where they are and keep pushing your lifts.',
};

function judge(goal: Goal, rate: number, prevRate: number | null): Verdict {
  const stalledTwice = (limit: number, dir: 1 | -1) =>
    prevRate !== null && (dir === 1 ? prevRate > limit : prevRate < limit);

  if (goal === 'fat_loss') {
    if (rate < -1.0) {
      return {
        status: 'too_fast',
        title: 'Losing a little too fast',
        message:
          'Losing more than ~1% of your body weight per week can cost muscle and energy. Let\u2019s add ~100 kcal (about 25 g of carbs — one extra roti or a banana).',
        suggestedAdjustmentKcal: 100,
      };
    }
    if (rate > -0.2) {
      if (stalledTwice(-0.2, 1)) {
        return {
          status: 'stalled',
          title: 'Weight stalled for 2 weeks',
          message:
            'Your trend hasn\u2019t moved for two weeks, so it\u2019s time for a small change. Let\u2019s adjust daily carbs down by ~25 g (~100 kcal) — e.g. half a katori less rice.',
          suggestedAdjustmentKcal: -100,
        };
      }
      return {
        status: 'too_slow',
        title: 'Flat week — hold steady',
        message:
          'The scale barely moved this week. That\u2019s often water from salt, stress, sleep or your cycle masking fat loss. Keep calories the same and check in again next week.',
        suggestedAdjustmentKcal: 0,
      };
    }
    return { status: 'on_track', title: 'Right on track!', message: ON_TRACK_COPY.fat_loss, suggestedAdjustmentKcal: 0 };
  }

  if (goal === 'lean_toning') {
    if (rate < -0.75) {
      return {
        status: 'too_fast',
        title: 'Dropping faster than needed',
        message:
          'For toning you want slow, steady changes. Add ~100 kcal (25 g carbs) to fuel your training and protect muscle.',
        suggestedAdjustmentKcal: 100,
      };
    }
    if (rate > 0.25) {
      if (stalledTwice(0.25, 1)) {
        return {
          status: 'too_slow',
          title: 'Creeping up for 2 weeks',
          message: 'Weight has trended up two weeks in a row. Let\u2019s trim ~100 kcal from carbs to keep the recomp lean.',
          suggestedAdjustmentKcal: -100,
        };
      }
      return {
        status: 'too_slow',
        title: 'Slight uptick — hold steady',
        message: 'A small bump this week is usually water or glycogen. Keep calories steady and see what next week shows.',
        suggestedAdjustmentKcal: 0,
      };
    }
    return { status: 'on_track', title: 'Beautifully balanced', message: ON_TRACK_COPY.lean_toning, suggestedAdjustmentKcal: 0 };
  }

  if (rate > 0.6) {
    return {
      status: 'too_fast',
      title: 'Gaining quickly',
      message: 'Gaining faster than ~0.5% a week means more of it may be fat. Let\u2019s trim ~100 kcal from carbs.',
      suggestedAdjustmentKcal: -100,
    };
  }
  if (rate < 0.05) {
    if (stalledTwice(0.05, -1)) {
      return {
        status: 'stalled',
        title: 'Weight stalled for 2 weeks',
        message: 'Your weight hasn\u2019t moved for two weeks. Add ~100 kcal (e.g. a glass of milk or 25 g of carbs) to keep building.',
        suggestedAdjustmentKcal: 100,
      };
    }
    return {
      status: 'too_slow',
      title: 'Slow week — hold steady',
      message: 'Not much change this week. Make sure you\u2019re hitting your calories consistently, and we\u2019ll reassess next week.',
      suggestedAdjustmentKcal: 0,
    };
  }
  return { status: 'on_track', title: 'Lean gains on track', message: ON_TRACK_COPY.muscle_gain, suggestedAdjustmentKcal: 0 };
}

/**
 * Premenstrual water retention can hide a week of fat loss, so a stall during
 * that window shouldn't trigger a calorie cut.
 */
export function withCycleContext<T extends Verdict>(result: T, waterRetentionLikely: boolean): T {
  if (!waterRetentionLikely || result.status === 'insufficient_data' || result.status === 'goal_reached') return result;
  const note =
    ' Cycle note: you\u2019re in the days around your period, when water retention commonly adds 0.5–2 kg on the scale.';
  if (result.suggestedAdjustmentKcal < 0) {
    return {
      ...result,
      status: 'too_slow',
      title: 'Holding steady this week',
      message: `The trend looks flat, but it\u2019s the premenstrual/period window, so we\u2019re not cutting calories yet.${note} Check in again next week.`,
      suggestedAdjustmentKcal: 0,
    };
  }
  return { ...result, message: result.message + note };
}

/**
 * Weekly check-in in the style of evidence-based coaching apps: compare this
 * week's average to last week's, judge the rate against the goal, and only
 * change calories after a two-week stall to avoid chasing water weight.
 */
export function evaluateCheckIn(
  entries: WeightEntry[],
  profile: Profile,
  today: DateKey,
): Omit<CheckIn, 'id' | 'date' | 'applied'> {
  const w0 = windowAverage(entries, today);
  const w1 = windowAverage(entries, addDays(today, -7));
  const w2 = windowAverage(entries, addDays(today, -14));

  const base = {
    weekAvg: w0.avg !== null ? round2(w0.avg) : null,
    prevWeekAvg: w1.avg !== null ? round2(w1.avg) : null,
    changeKg: null as number | null,
    ratePct: null as number | null,
  };

  if (w0.count < 3 || w0.avg === null) {
    return {
      ...base,
      status: 'insufficient_data' as CheckInStatus,
      title: 'Need a few more weigh-ins',
      message: `You have ${w0.count} weigh-in${w0.count === 1 ? '' : 's'} in the last 7 days. Log at least 3 (ideally daily, after waking up) so we can see your real trend instead of daily water swings.`,
      suggestedAdjustmentKcal: 0,
    };
  }

  const goalGap = w0.avg - profile.goalWeightKg;
  const reached =
    (profile.goal === 'fat_loss' && goalGap <= 0.3) || (profile.goal === 'muscle_gain' && goalGap >= -0.3);
  if (reached) {
    return {
      ...base,
      status: 'goal_reached',
      title: 'Goal weight reached!',
      message: `Your weekly average is ${round1(w0.avg)} kg — you did it! Consider switching your goal to Lean Toning in Settings to maintain and keep sculpting.`,
      suggestedAdjustmentKcal: 0,
    };
  }

  if (w1.count < 2 || w1.avg === null) {
    return {
      ...base,
      status: 'insufficient_data',
      title: 'Baseline week logged',
      message: `This week\u2019s average is ${round1(w0.avg)} kg. That\u2019s your baseline — check in again next week and we\u2019ll compare trends.`,
      suggestedAdjustmentKcal: 0,
    };
  }

  const change = w0.avg - w1.avg;
  const rate = (change / w1.avg) * 100;
  const prevRate = w2.count >= 2 && w2.avg !== null ? ((w1.avg - w2.avg) / w2.avg) * 100 : null;

  return {
    ...base,
    changeKg: round2(change),
    ratePct: round2(rate),
    ...judge(profile.goal, rate, prevRate),
  };
}
