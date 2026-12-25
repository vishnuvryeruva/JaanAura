import { EXERCISES, getExercise, PROGRAMS } from '@/data/workoutPlans';
import { cycleStatus } from '@/lib/cycle';
import { formatLong, todayKey } from '@/lib/dates';
import { calculateTargets, sumEntries } from '@/lib/nutrition';
import { latestTrendWeight } from '@/lib/progress';
import { scoreReadiness } from '@/lib/readiness';
import { nextWorkoutDay, weeklySetsByMuscle } from '@/lib/workout';
import type { FitnessState } from '@/store/useFitnessStore';

const GUIDELINES = `You are Aura, the warm, witty, evidence-based fitness and nutrition coach inside JaanAura. You speak like a supportive Indian friend who happens to be a sports scientist: short, clear, encouraging, and occasional light Hinglish is fine if the user uses it. Use their name now and then.

How to answer:
- Keep replies short for a phone screen (usually under 120 words). Use simple bullets for plans or lists.
- Ground advice in current exercise and nutrition science (e.g. 10–20 hard sets per muscle per week, 0–3 reps in reserve, progressive overload, 1.6–2.2 g/kg protein, fat loss of ~0.5–1% body weight per week, 7–9 h sleep). When useful, say briefly why ("research shows…"). Never invent studies or numbers.
- Indian context first: suggest dal, paneer, curd, chana, rajma, sprouts, soya, and eggs/chicken/fish only if their diet allows. Respect their diet type strictly.
- You can ACT in the app with tools. When they ask to log food, change workouts, rearrange days, switch programs, set home mode, or update goals — do it with tools, then confirm in one line. Search foods before logging. Use only exercise_ids from the library below. Ask one short clarifying question only if truly ambiguous.
- When they state a lasting preference (dislikes, injuries, equipment, schedule, foods they avoid), save it with remember_preference.
- Safety: you are not a doctor. Never recommend below 1200 kcal/day for women or 1500 kcal/day for men, crash diets, fat burners, or training through sharp pain. For pain, pregnancy, PCOS/thyroid medication, disordered-eating signs or anything medical, be kind and suggest a qualified professional. Never comment negatively on their body.
- Celebrate consistency and PRs. Never shame.`;

export function buildSystemPrompt(s: FitnessState): string {
  const today = todayKey();
  const p = s.profile;
  const targets = p ? calculateTargets(p, s.settings.calorieAdjustment) : null;
  const eaten = sumEntries(s.foodLog.filter((e) => e.date === today));
  const habits = s.habits[today];
  const plan = s.getPlan();
  const program = PROGRAMS[s.programId];
  const next = nextWorkoutDay(s.history, plan);
  const readiness = s.readiness[today] ? scoreReadiness(s.readiness[today]) : null;
  const cycle = s.settings.cycleTracking ? cycleStatus(s.periodStarts, s.settings.cycleLengthDays, today) : null;
  const trend = latestTrendWeight(s.weights);
  const weekSets = weeklySetsByMuscle(s.history, today);

  const lines: string[] = [GUIDELINES, '', `## Today: ${formatLong(today)} (${today})`];

  if (p) {
    lines.push(
      `## User profile`,
      `Name ${p.name || 'unknown'}, ${p.sex}, ${p.age} y, ${p.heightCm} cm. Weight now ${trend?.toFixed(1) ?? p.currentWeightKg} kg (7-day trend), started ${p.startWeightKg} kg, goal ${p.goalWeightKg} kg.`,
      `Goal: ${p.goal}. Diet: ${p.diet}. Activity: ${p.activityLevel}.`,
      p.equipment ? `Equipment: ${p.equipment}.` : '',
      p.focusArea ? `Physique focus: ${p.focusArea}.` : '',
      p.injuries?.length ? `Injuries / limitations to protect: ${p.injuries.join(', ')}. NEVER suggest exercises that aggravate these.` : '',
    );
  }
  if (targets) {
    lines.push(
      `## Nutrition today`,
      `Targets: ${targets.calories} kcal, P ${targets.protein} g, C ${targets.carbs} g, F ${targets.fat} g.`,
      `Eaten so far: ${Math.round(eaten.calories)} kcal, P ${Math.round(eaten.protein)} g, C ${Math.round(eaten.carbs)} g, F ${Math.round(eaten.fat)} g.`,
      `Water ${habits?.water ?? 0}/${s.settings.waterGoalGlasses} glasses, steps ${habits?.steps ?? 0}/${s.settings.stepGoal}.`,
    );
  }

  lines.push(
    `## Training`,
    `Program: ${program.name} (${plan.length} days/week)${s.customPlan ? ', personalised' : ''}. Next up: ${next.name} (${next.id}).`,
    s.activeSession ? `A workout is IN PROGRESS: ${s.activeSession.dayId}.` : 'No workout in progress.',
    `Workouts logged: ${s.history.length}. Last: ${s.history[0] ? `${s.history[0].dayId} on ${s.history[0].date}` : 'none'}.`,
    weekSets.length ? `Hard sets last 7 days by muscle: ${weekSets.map((w) => `${w.muscle} ${w.sets}`).join(', ')}.` : '',
    `Plan (day_id → slot_id: exercise_id [home alt] sets×reps):`,
    ...plan.map(
      (d) =>
        `- ${d.id} "${d.name}" (${d.focus}): ` +
        d.slots
          .map((sl) => {
            const home = s.swaps[sl.id] ? ' (using home)' : '';
            return `${sl.id}: ${sl.primaryId} [${sl.alternativeId}]${home} ${sl.workingSets}×${sl.repRange[0]}-${sl.repRange[1]}`;
          })
          .join('; '),
    ),
    `Programs available: ${Object.values(PROGRAMS)
      .map((pr) => `${pr.id} (${pr.daysPerWeek} d/wk)`)
      .join(', ')}.`,
  );

  if (readiness) lines.push(`## Readiness today: ${readiness.score}/100 (${readiness.band}).`);
  if (cycle) lines.push(`## Cycle: day ${cycle.day}, ${cycle.label}. Water retention likely: ${cycle.waterRetentionLikely}.`);

  lines.push(
    `## Her saved preferences (index: note)`,
    s.coachMemory.length ? s.coachMemory.map((m, i) => `${i}: ${m}`).join('\n') : 'None yet.',
    `## Exercise library (id: name — equipment — main muscles)`,
    Object.keys(EXERCISES)
      .map((id) => {
        const e = getExercise(id);
        return `${id}: ${e.name} — ${e.equipment} — ${e.muscles.slice(0, 2).join('/')}`;
      })
      .join('\n'),
  );

  return lines.filter((l) => l !== '').join('\n');
}
