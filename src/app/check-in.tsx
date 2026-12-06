import { router, useLocalSearchParams } from 'expo-router';
import { Check, ClipboardCheck, TrendingDown, TrendingUp } from 'lucide-react-native';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { StatusPill } from '@/components/progress/StatusPill';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { toast } from '@/components/ui/Toast';
import { radius, spacing } from '@/constants/theme';
import { useTargets } from '@/hooks/useDerived';
import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/lib/haptics';
import { useFitnessStore } from '@/store/useFitnessStore';

export default function CheckInScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const checkIns = useFitnessStore((s) => s.checkIns);
  const applyCheckIn = useFitnessStore((s) => s.applyCheckIn);
  const targets = useTargets();
  const checkIn = checkIns.find((c) => c.id === id) ?? checkIns[0];

  const close = () => (router.canGoBack() ? router.back() : router.replace('/progress'));

  if (!checkIn) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background }]}>
        <AppText variant="body">No check-in yet.</AppText>
      </View>
    );
  }

  const adjust = checkIn.suggestedAdjustmentKcal;
  const good = checkIn.status === 'on_track' || checkIn.status === 'goal_reached';
  const TrendIcon = (checkIn.changeKg ?? 0) <= 0 ? TrendingDown : TrendingUp;

  const apply = () => {
    applyCheckIn(checkIn.id);
    haptics.success();
    toast(`Daily target ${adjust > 0 ? 'raised' : 'lowered'} by ${Math.abs(adjust)} kcal (~${Math.abs(adjust / 4)} g carbs)`);
    close();
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.root,
        {
          paddingTop: Platform.OS === 'ios' ? spacing.xxl : insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xxl,
        },
      ]}>
      <Animated.View entering={ZoomIn.springify().damping(14)} style={[styles.icon, { backgroundColor: good ? colors.successSoft : colors.primarySoft }]}>
        <ClipboardCheck size={30} color={good ? colors.success : colors.primary} strokeWidth={2.2} />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.center}>
        <StatusPill status={checkIn.status} />
        <AppText variant="title" align="center">
          {checkIn.title}
        </AppText>
        <AppText variant="body" color="textMuted" align="center">
          {checkIn.message}
        </AppText>
      </Animated.View>

      {checkIn.weekAvg !== null ? (
        <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.stats}>
          <Stat label="This week avg" value={`${checkIn.weekAvg.toFixed(1)} kg`} />
          <Stat label="Last week avg" value={checkIn.prevWeekAvg !== null ? `${checkIn.prevWeekAvg.toFixed(1)} kg` : '—'} />
          <Card style={styles.stat}>
            <AppText variant="caption" color="textMuted">
              Weekly change
            </AppText>
            <View style={styles.row}>
              {checkIn.changeKg !== null ? <TrendIcon size={16} color={colors.text} /> : null}
              <AppText variant="stat">
                {checkIn.changeKg !== null ? `${checkIn.changeKg > 0 ? '+' : ''}${checkIn.changeKg.toFixed(2)}` : '—'}
              </AppText>
            </View>
            {checkIn.ratePct !== null ? (
              <AppText variant="caption" color="textFaint">
                {checkIn.ratePct > 0 ? '+' : ''}
                {checkIn.ratePct.toFixed(2)}% / wk
              </AppText>
            ) : null}
          </Card>
        </Animated.View>
      ) : null}

      {adjust !== 0 && !checkIn.applied ? (
        <Animated.View entering={FadeInDown.delay(300).duration(400)}>
          <Card variant="primary" style={styles.adjust}>
            <AppText variant="overline" color="primary">
              Suggested adjustment
            </AppText>
            <AppText variant="heading">
              {adjust > 0 ? '+' : '−'}
              {Math.abs(adjust)} kcal / day ({adjust > 0 ? '+' : '−'}
              {Math.abs(adjust / 4)} g carbs)
            </AppText>
            {targets ? (
              <AppText variant="caption" color="textMuted">
                New target: {(targets.calories + adjust).toLocaleString()} kcal · {targets.carbs + adjust / 4} g carbs.
                Protein and fats stay the same.
              </AppText>
            ) : null}
            <View style={styles.actions}>
              <Button label="Keep current plan" variant="ghost" onPress={close} style={styles.flex} />
              <Button label="Apply" icon={Check} onPress={apply} style={styles.flex} />
            </View>
          </Card>
        </Animated.View>
      ) : (
        <Button label={checkIn.applied ? 'Adjustment applied' : 'Sounds good'} icon={Check} size="lg" fullWidth onPress={close} />
      )}

      <AppText variant="caption" color="textFaint" align="center">
        Changes are made in small 100 kcal steps, and only after a two-week trend, so daily water swings don&apos;t
        trigger them.
      </AppText>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={styles.stat}>
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
      <AppText variant="stat">{value}</AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: spacing.xl, gap: spacing.lg },
  center: { alignItems: 'center', gap: spacing.sm },
  icon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  stats: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, padding: spacing.md, gap: 2, borderRadius: radius.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  adjust: { gap: spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  flex: { flex: 1 },
});
