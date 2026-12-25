import { EXERCISES, PROGRAMS, type ProgramId, type WorkoutDay } from '@/data/workoutPlans';
import type { FocusArea, InjuryArea, Profile, TrainingEquipment } from './types';

/**
 * Joint-friendly replacements when a user reports an injury or limitation.
 * Keys are exercise IDs that heavily load the joint; values are safer swaps
 * that still train the same muscle group.
 */
const INJURY_SWAPS: Record<InjuryArea, Record<string, string>> = {
  knees: {
    'back-squat': 'hip-thrust',
    'goblet-squat': 'glute-bridge',
    'hack-squat': 'hip-thrust',
    'leg-press': 'cable-pull-through',
    'bulgarian-split-squat': 'rdl',
    'db-step-up': 'db-rdl',
    'db-reverse-lunge': 'glute-bridge',
    'walking-lunge': 'glute-bridge',
    'leg-extension': 'hip-abduction',
    'sissy-squat': 'band-abduction',
  },
  lower_back: {
    'back-squat': 'leg-press',
    rdl: 'lying-leg-curl',
    'db-rdl': 'sliding-leg-curl',
    'bent-over-db-row': 'chest-supported-row',
    'back-extension': 'hip-thrust',
    'single-leg-rdl': 'glute-bridge',
    'knee-raise': 'dead-bug',
  },
  shoulders: {
    'machine-shoulder-press': 'cable-lateral-raise',
    'db-shoulder-press': 'db-lateral-raise',
    'incline-db-press': 'flat-db-press',
    'decline-pushup': 'pushup',
    'assisted-pullup': 'lat-pulldown',
    'overhead-db-extension': 'rope-pushdown',
  },
  wrists: {
    pushup: 'flat-db-press',
    'decline-pushup': 'incline-db-press',
    'db-curl': 'cable-curl',
    'barbell-hip-thrust': 'glute-bridge',
  },
  neck: {
    'back-squat': 'leg-press',
    'machine-shoulder-press': 'cable-lateral-raise',
    'db-shoulder-press': 'db-lateral-raise',
  },
};

export interface GeneratedPlan {
  programId: ProgramId;
  customPlan: WorkoutDay[] | null;
  swaps: Record<string, boolean>;
}

/**
 * Builds a tailored workout plan from all onboarding factors:
 * days/week, equipment, injuries/limitations, and physique focus area.
 */
export function generatePersonalizedPlan(
  input: Pick<Profile, 'injuries' | 'focusArea' | 'equipment' | 'daysPerWeek'>,
): GeneratedPlan {
  const programId: ProgramId = input.daysPerWeek === 3 ? 'full_body_3' : 'upper_lower_4';
  const base: WorkoutDay[] = JSON.parse(JSON.stringify(PROGRAMS[programId].days));
  const injuries = input.injuries ?? [];
  const focus: FocusArea = input.focusArea ?? 'balanced';
  const equipment: TrainingEquipment = input.equipment ?? 'gym';

  let customized = false;

  // 1. Apply injury-safe swaps across primary & alternative exercises
  if (injuries.length > 0) {
    for (const day of base) {
      for (const slot of day.slots) {
        for (const area of injuries) {
          const map = INJURY_SWAPS[area];
          if (map[slot.primaryId] && EXERCISES[map[slot.primaryId]]) {
            slot.primaryId = map[slot.primaryId];
            customized = true;
          }
          if (map[slot.alternativeId] && EXERCISES[map[slot.alternativeId]]) {
            slot.alternativeId = map[slot.alternativeId];
            customized = true;
          }
        }
      }
    }
  }

  // 2. Tune working sets for the chosen focus area
  if (focus !== 'balanced') {
    for (const day of base) {
      for (const slot of day.slots) {
        const muscles = (EXERCISES[slot.primaryId]?.muscles ?? []).join(' ').toLowerCase();
        if (focus === 'glutes_legs' && /glute|hamstring|quad/.test(muscles) && slot.workingSets < 4) {
          slot.workingSets += 1;
          customized = true;
        } else if (focus === 'upper_body' && /back|lat|chest|delt|bicep|tricep/.test(muscles) && slot.workingSets < 4) {
          slot.workingSets += 1;
          customized = true;
        } else if (focus === 'core_tone' && /abs|core|oblique/.test(muscles) && slot.workingSets < 4) {
          slot.workingSets += 1;
          customized = true;
        }
      }
    }
  }

  // 3. Auto-enable home/bodyweight alternatives if they don't train at a gym
  const useHome = equipment !== 'gym';
  const swaps: Record<string, boolean> = {};
  if (useHome) {
    for (const day of base) {
      for (const slot of day.slots) {
        swaps[slot.id] = true;
      }
    }
  }

  return {
    programId,
    customPlan: customized ? base : null,
    swaps,
  };
}
