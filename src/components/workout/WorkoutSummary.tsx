import { Clock, Dumbbell, ListChecks, Trophy } from 'lucide-react-native';
import { Modal, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Confetti } from '@/components/ui/Confetti';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatDuration } from '@/lib/dates';
import { formatSet, type SessionPR } from '@/lib/workout';

export interface WorkoutSummaryData {
  dayName: string;
  durationSec: number;
  sets: number;
  volumeKg: number;
  prs: SessionPR[];
}

export function WorkoutSummary({ data, onClose }: { data: WorkoutSummaryData | null; onClose: () => void }) {
  const { colors } = useTheme();
  return (
    <Modal visible={data !== null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        {data ? (
          <Animated.View entering={ZoomIn.springify().damping(16)} style={[styles.sheet, { backgroundColor: colors.background }]}>
            <View style={[styles.trophy, { backgroundColor: colors.primarySoft }]}>
              <Trophy size={34} color={colors.primary} strokeWidth={2.2} />
            </View>
            <AppText variant="title" align="center">
              Workout complete!
            </AppText>
            <AppText variant="body" color="textMuted" align="center">
              {data.dayName} — another brick in the foundation. Be proud of today.
            </AppText>

            <View style={styles.stats}>
              <Stat icon={Clock} label="Duration" value={formatDuration(data.durationSec)} />
              <Stat icon={ListChecks} label="Sets" value={String(data.sets)} />
              <Stat icon={Dumbbell} label="Volume" value={`${Math.round(data.volumeKg).toLocaleString()} kg`} />
            </View>

            {data.prs.length > 0 ? (
              <View style={[styles.prs, { backgroundColor: colors.surface }]}>
                <AppText variant="overline" color="primary">
                  {data.prs.length} personal record{data.prs.length === 1 ? '' : 's'}
                </AppText>
                {data.prs.map((pr, i) => (
                  <Animated.View key={pr.exerciseId} entering={FadeInDown.delay(200 + i * 80)} style={styles.prRow}>
                    <Trophy size={14} color={colors.primary} strokeWidth={2.4} />
                    <AppText variant="label" style={styles.flex} numberOfLines={1}>
                      {pr.name}
                    </AppText>
                    <AppText variant="caption" weight="700" color="success">
                      {formatSet(pr.set)} ({pr.label})
                    </AppText>
                  </Animated.View>
                ))}
              </View>
            ) : (
              <AppText variant="caption" color="textMuted" align="center">
                Your numbers are saved — next time you&apos;ll see them as targets to beat.
              </AppText>
            )}

            <Button label="Done" onPress={onClose} fullWidth size="lg" />
          </Animated.View>
        ) : null}
        <Confetti fireKey={data ? 1 : 0} count={data?.prs.length ? 200 : 120} />
      </View>
    </Modal>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.stat, { backgroundColor: colors.surface }]}>
      <Icon size={16} color={colors.textMuted} strokeWidth={2.2} />
      <AppText variant="stat">{value}</AppText>
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: spacing.xl },
  sheet: { borderRadius: 28, padding: spacing.xl, gap: spacing.md, alignItems: 'stretch', maxWidth: 480, width: '100%', alignSelf: 'center' },
  trophy: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: spacing.md, borderRadius: radius.lg },
  prs: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.lg },
  prRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
