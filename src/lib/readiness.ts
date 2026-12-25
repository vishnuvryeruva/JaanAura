import type { Readiness } from './types';

export type ReadinessBand = 'primed' | 'steady' | 'recover';

export interface ReadinessResult {
  score: number;
  band: ReadinessBand;
  title: string;
  advice: string;
}

function sleepScore(hours: number): number {
  if (hours < 5) return 0.15;
  if (hours < 6) return 0.45;
  if (hours < 7) return 0.75;
  if (hours <= 9) return 1;
  return 0.9;
}

const scale = (v: number) => (Math.min(5, Math.max(1, v)) - 1) / 4;

/**
 * Autoregulation score (0–100). Sleep carries the most weight because short
 * sleep reliably reduces training quality and recovery; energy, soreness and
 * stress follow the subjective-wellness questionnaires used in sports science.
 */
export function scoreReadiness(r: Readiness): ReadinessResult {
  const raw =
    0.35 * sleepScore(r.sleepHours) +
    0.25 * scale(r.energy) +
    0.25 * (1 - scale(r.soreness)) +
    0.15 * (1 - scale(r.stress));
  const score = Math.round(raw * 100);

  if (score >= 80) {
    return {
      score,
      band: 'primed',
      title: 'Primed to push',
      advice: 'You\u2019re well recovered. Great day to chase a rep or weight PR on your first exercise.',
    };
  }
  if (score >= 50) {
    return {
      score,
      band: 'steady',
      title: 'Steady — train as planned',
      advice: 'Normal day. Stick to the plan and keep 1–2 reps in reserve.',
    };
  }
  return {
    score,
    band: 'recover',
    title: 'Go lighter today',
    advice:
      'Recovery looks low. Do one set fewer per exercise and stop 2–3 reps short of failure, or swap the session for a 30-minute walk and mobility. One easy day won\u2019t cost progress; grinding through exhaustion can.',
  };
}
