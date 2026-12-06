import { Armchair, Bike, Dumbbell, Flame, Footprints, Sparkles, Trophy } from 'lucide-react-native';
import { View } from 'react-native';

import { spacing } from '@/constants/theme';
import { ACTIVITY_LEVELS, DIETS, GOALS } from '@/lib/nutrition';
import type { ActivityLevel, Diet, Goal } from '@/lib/types';
import { OptionCard } from './OptionCard';
import { VegMark } from './ui/VegMark';

const GOAL_ICONS = { fat_loss: Flame, lean_toning: Sparkles, muscle_gain: Dumbbell } as const;
const ACTIVITY_ICONS = {
  sedentary: Armchair,
  light: Footprints,
  moderate: Bike,
  active: Dumbbell,
  very_active: Trophy,
} as const;

export function DietPicker({ value, onChange }: { value: Diet; onChange: (d: Diet) => void }) {
  return (
    <View style={{ gap: spacing.sm }}>
      {DIETS.map((d) => (
        <OptionCard
          key={d.id}
          title={d.label}
          description={d.description}
          leading={<VegMark diet={d.id} size={22} />}
          selected={value === d.id}
          onPress={() => onChange(d.id)}
        />
      ))}
    </View>
  );
}

export function GoalPicker({ value, onChange }: { value: Goal; onChange: (g: Goal) => void }) {
  return (
    <View style={{ gap: spacing.sm }}>
      {GOALS.map((g) => (
        <OptionCard
          key={g.id}
          title={g.label}
          description={g.description}
          icon={GOAL_ICONS[g.id]}
          selected={value === g.id}
          onPress={() => onChange(g.id)}
        />
      ))}
    </View>
  );
}

export function ActivityPicker({ value, onChange }: { value: ActivityLevel; onChange: (a: ActivityLevel) => void }) {
  return (
    <View style={{ gap: spacing.sm }}>
      {ACTIVITY_LEVELS.map((a) => (
        <OptionCard
          key={a.id}
          title={a.label}
          description={a.description}
          icon={ACTIVITY_ICONS[a.id]}
          selected={value === a.id}
          onPress={() => onChange(a.id)}
        />
      ))}
    </View>
  );
}
