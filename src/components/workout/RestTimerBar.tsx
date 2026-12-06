import { Pause, Play, X } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, Vibration, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { PressableScale } from '@/components/ui/PressableScale';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { toast } from '@/components/ui/Toast';
import { fonts, radius, spacing } from '@/constants/theme';
import { useNow } from '@/hooks/useDerived';
import { useTheme } from '@/hooks/useTheme';
import { formatDuration } from '@/lib/dates';
import { haptics } from '@/lib/haptics';
import { useRestTimer } from '@/store/useRestTimer';

export function RestTimerBar() {
  const { colors } = useTheme();
  const { endsAt, pausedRemaining, duration, label, adjust, pause, resume, stop } = useRestTimer();
  const running = endsAt !== null;
  const visible = running || pausedRemaining !== null;
  const now = useNow(250, running);

  const remainingMs = running ? endsAt - now : (pausedRemaining ?? 0);
  const finished = running && remainingMs <= 0;

  useEffect(() => {
    if (!finished) return;
    haptics.success();
    Vibration.vibrate(500);
    stop();
    toast('Rest over — time for your next set!');
  }, [finished, stop]);

  if (!visible) return null;

  const progress = duration > 0 ? Math.max(0, remainingMs) / duration : 0;

  return (
    <Animated.View
      entering={FadeInDown.springify().damping(18)}
      exiting={FadeOutDown.duration(180)}
      style={[styles.bar, { backgroundColor: colors.ink }]}>
      <ProgressRing
        size={46}
        strokeWidth={5}
        progress={progress}
        color={running ? colors.primary : colors.warning}
        trackColor="rgba(255,255,255,0.15)"
      />
      <View style={styles.flex}>
        <AppText style={[styles.time, { fontFamily: fonts.rounded, color: colors.onInk }]}>
          {formatDuration(Math.ceil(Math.max(0, remainingMs) / 1000))}
        </AppText>
        <AppText variant="caption" color={colors.onInk} numberOfLines={1} style={styles.dim}>
          Rest · {label}
        </AppText>
      </View>
      <TimerBtn label="−15" onPress={() => adjust(-15)} />
      <TimerBtn label="+15" onPress={() => adjust(15)} />
      <PressableScale
        onPress={running ? pause : resume}
        accessibilityLabel={running ? 'Pause rest timer' : 'Resume rest timer'}
        style={[styles.btn, { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
        {running ? <Pause size={16} color={colors.onInk} fill={colors.onInk} /> : <Play size={16} color={colors.onInk} fill={colors.onInk} />}
      </PressableScale>
      <PressableScale
        onPress={stop}
        accessibilityLabel="Skip rest"
        style={[styles.btn, { backgroundColor: colors.primary }]}>
        <X size={17} color="#FFFFFF" strokeWidth={2.8} />
      </PressableScale>
    </Animated.View>
  );
}

function TimerBtn({ label, onPress }: { label: string; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={`${label} seconds`}
      style={[styles.btn, styles.wide, { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
      <AppText variant="caption" weight="800" color={colors.onInk}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    padding: spacing.sm,
    paddingRight: spacing.sm + 2,
    borderRadius: radius.xl,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  flex: { flex: 1, minWidth: 0 },
  time: { fontSize: 24, lineHeight: 28, fontWeight: '800', fontVariant: ['tabular-nums'] },
  dim: { opacity: 0.7 },
  btn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  wide: { width: 42 },
});
