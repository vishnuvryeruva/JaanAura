import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { radius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { CheckInStatus } from '@/lib/types';

const STATUS_LABEL: Record<CheckInStatus, string> = {
  insufficient_data: 'Need data',
  on_track: 'On track',
  too_fast: 'Adjust',
  too_slow: 'Hold steady',
  stalled: 'Adjust',
  goal_reached: 'Goal reached',
};

export function StatusPill({ status }: { status: CheckInStatus }) {
  const { colors } = useTheme();
  const good = status === 'on_track' || status === 'goal_reached';
  const neutral = status === 'insufficient_data' || status === 'too_slow';
  const bg = good ? colors.success : neutral ? colors.warning : colors.primary;
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <AppText variant="caption" weight="800" color="#FFFFFF">
        {STATUS_LABEL[status]}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill },
});
