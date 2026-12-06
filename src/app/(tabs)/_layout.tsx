import { Tabs } from 'expo-router/js-tabs';
import { Dumbbell, LineChart, Sun, UtensilsCrossed } from 'lucide-react-native';

import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/lib/haptics';
import { useFitnessStore } from '@/store/useFitnessStore';

export default function TabLayout() {
  const { colors } = useTheme();
  const workoutActive = useFitnessStore((s) => s.activeSession !== null);

  return (
    <Tabs
      screenListeners={{ tabPress: () => haptics.selection() }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textFaint,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.background },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, size }) => <Sun color={color} size={size} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="workout"
        options={{
          title: 'Workout',
          tabBarIcon: ({ color, size }) => <Dumbbell color={color} size={size} strokeWidth={2.2} />,
          tabBarBadge: workoutActive ? 'Live' : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.success, color: '#FFFFFF', fontSize: 9, fontWeight: '700' },
        }}
      />
      <Tabs.Screen
        name="nutrition"
        options={{
          title: 'Nutrition',
          tabBarIcon: ({ color, size }) => <UtensilsCrossed color={color} size={size} strokeWidth={2.2} />,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Progress',
          tabBarIcon: ({ color, size }) => <LineChart color={color} size={size} strokeWidth={2.2} />,
        }}
      />
    </Tabs>
  );
}
