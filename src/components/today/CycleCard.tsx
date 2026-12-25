import { Droplet, Moon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';
import { spacing } from '@/constants/theme';
import { useCycle } from '@/hooks/useDerived';
import { useTheme } from '@/hooks/useTheme';
import { formatShort } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import type { DateKey } from '@/lib/types';
import { useFitnessStore } from '@/store/useFitnessStore';

export function CycleCard({ date }: { date: DateKey }) {
  const { colors } = useTheme();
  const enabled = useFitnessStore((s) => s.settings.cycleTracking);
  const startedToday = useFitnessStore((s) => s.periodStarts.includes(date));
  const togglePeriodStart = useFitnessStore((s) => s.togglePeriodStart);
  const cycle = useCycle(date);

  if (!enabled) return null;

  const toggle = () => {
    const added = togglePeriodStart(date);
    haptics.success();
    toast(added ? 'Period start logged — coaching adjusted' : 'Removed today\u2019s period log');
  };

  return (
    <Card variant="tinted" style={styles.gap}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: colors.primarySoft }]}>
          <Moon size={18} color={colors.primary} strokeWidth={2.2} />
        </View>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{cycle ? `Day ${cycle.day} · ${cycle.label}` : 'Cycle-aware coaching'}</AppText>
          <AppText variant="caption" color="textMuted">
            {cycle ? `Next period expected around ${formatShort(cycle.nextPeriod)}` : 'Log the first day of your period to start.'}
          </AppText>
        </View>
      </View>
      {cycle ? (
        <AppText variant="body" color="textMuted">
          {cycle.tip}
        </AppText>
      ) : null}
      <Button
        label={startedToday ? 'Undo: period started today' : 'Period started today'}
        icon={Droplet}
        size="sm"
        variant={startedToday ? 'ghost' : 'secondary'}
        onPress={toggle}
        style={styles.self}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  icon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  self: { alignSelf: 'flex-start' },
});
