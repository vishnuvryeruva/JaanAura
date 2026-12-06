import { Check, Trophy } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { AppText } from '@/components/ui/AppText';
import { PressableScale } from '@/components/ui/PressableScale';
import { fonts, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/lib/haptics';
import type { LoggedSet } from '@/lib/types';
import { formatWeight, prLabel, type SetPerformance } from '@/lib/workout';

export interface SetRowProps {
  set: LoggedSet;
  label: string;
  previous: SetPerformance | null;
  /** Weight of the previous working set in this session, used when ✓ is tapped on an empty row. */
  carryWeightKg?: number | null;
  /** What the PR badge compares against (same set last time, or last session's best). */
  compareTo: SetPerformance | null;
  repPlaceholder: string;
  bodyweight?: boolean;
  onChange: (patch: Partial<Pick<LoggedSet, 'weightKg' | 'reps' | 'done'>>) => void;
  onCompleted: () => void;
}

const parseNum = (t: string): number | null => {
  const n = parseFloat(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

export function SetRow({
  set,
  label,
  previous,
  carryWeightKg = null,
  compareTo,
  repPlaceholder,
  bodyweight,
  onChange,
  onCompleted,
}: SetRowProps) {
  const { colors } = useTheme();
  const [weightText, setWeightText] = useState(set.weightKg !== null ? formatWeight(set.weightKg) : '');
  const [repsText, setRepsText] = useState(set.reps !== null ? String(set.reps) : '');
  const isWarmup = set.kind === 'warmup';

  const current: SetPerformance | null =
    set.done && set.reps ? { weightKg: set.weightKg ?? 0, reps: set.reps } : null;
  const pr = !isWarmup && current ? prLabel(current, compareTo) : null;

  const toggleDone = () => {
    if (set.done) {
      haptics.selection();
      onChange({ done: false });
      return;
    }
    let weight = parseNum(weightText);
    let reps = parseNum(repsText);
    // Tapping ✓ on an empty row fills last session's numbers, else this session's weight and the target reps.
    if (weight === null) {
      weight = (!isWarmup ? previous?.weightKg : null) ?? carryWeightKg;
      if (weight !== null) setWeightText(formatWeight(weight));
    }
    if (reps === null) {
      reps = (!isWarmup ? previous?.reps : null) ?? parseNum(repPlaceholder);
      if (reps !== null) setRepsText(String(reps));
    }
    if (reps === null || reps <= 0) {
      haptics.warning();
      return;
    }
    haptics.medium();
    onChange({ weightKg: weight ?? (bodyweight ? 0 : null), reps: Math.round(reps), done: true });
    onCompleted();
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: set.done ? 'transparent' : colors.surfaceAlt,
      color: colors.text,
      fontFamily: fonts.rounded,
    },
  ];

  return (
    <View style={[styles.row, set.done && { backgroundColor: colors.successSoft }]}>
      <View
        style={[
          styles.label,
          { backgroundColor: isWarmup ? colors.warningSoft : set.done ? colors.success : colors.surfaceAlt },
        ]}>
        <AppText variant="caption" weight="800" color={isWarmup ? 'warning' : set.done ? '#FFFFFF' : 'textMuted'}>
          {label}
        </AppText>
      </View>

      <View style={styles.prev}>
        {pr ? (
          <Animated.View entering={ZoomIn.springify().damping(10)} style={[styles.prBadge, { backgroundColor: colors.primary }]}>
            <Trophy size={11} color="#FFFFFF" strokeWidth={2.6} />
            <AppText variant="caption" weight="800" color="#FFFFFF" style={styles.prText}>
              PR {pr}
            </AppText>
          </Animated.View>
        ) : (
          <AppText variant="caption" color="textFaint" numberOfLines={1}>
            {isWarmup ? 'Warm-up' : previous ? `${bodyweight && previous.weightKg === 0 ? 'BW' : formatWeight(previous.weightKg)} × ${previous.reps}` : '—'}
          </AppText>
        )}
      </View>

      <TextInput
        value={weightText}
        onChangeText={(t) => {
          const cleaned = t.replace(/[^0-9.,]/g, '');
          setWeightText(cleaned);
          onChange({ weightKg: parseNum(cleaned) });
        }}
        placeholder={
          set.done ? (bodyweight ? 'BW' : '—') : previous && !isWarmup ? formatWeight(previous.weightKg) : bodyweight ? 'BW' : 'kg'
        }
        placeholderTextColor={colors.textFaint}
        keyboardType="decimal-pad"
        selectTextOnFocus
        editable={!set.done}
        accessibilityLabel={`Set ${label} weight in kilograms`}
        style={inputStyle}
      />
      <TextInput
        value={repsText}
        onChangeText={(t) => {
          const cleaned = t.replace(/[^0-9]/g, '');
          setRepsText(cleaned);
          onChange({ reps: parseNum(cleaned) });
        }}
        placeholder={previous && !isWarmup ? String(previous.reps) : repPlaceholder}
        placeholderTextColor={colors.textFaint}
        keyboardType="number-pad"
        selectTextOnFocus
        editable={!set.done}
        accessibilityLabel={`Set ${label} reps`}
        style={inputStyle}
      />

      <PressableScale
        onPress={toggleDone}
        haptic={false}
        scaleTo={0.85}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: set.done }}
        accessibilityLabel={`Complete set ${label}`}
        style={[
          styles.check,
          { backgroundColor: set.done ? colors.success : colors.surfaceAlt },
        ]}>
        <Check size={18} color={set.done ? '#FFFFFF' : colors.textFaint} strokeWidth={3} />
      </PressableScale>
    </View>
  );
}

export function SetHeader() {
  return (
    <View style={[styles.row, styles.headerRow]}>
      <AppText variant="overline" color="textFaint" style={styles.labelCol}>
        Set
      </AppText>
      <AppText variant="overline" color="textFaint" style={styles.prev}>
        Last time
      </AppText>
      <AppText variant="overline" color="textFaint" style={styles.colHead}>
        kg
      </AppText>
      <AppText variant="overline" color="textFaint" style={styles.colHead}>
        Reps
      </AppText>
      <View style={styles.checkCol} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 5,
    paddingHorizontal: 6,
    borderRadius: radius.md,
  },
  headerRow: { paddingVertical: 2 },
  label: { width: 30, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  labelCol: { width: 30, textAlign: 'center' },
  prev: { flex: 1, minWidth: 0 },
  prBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  prText: { fontSize: 11 },
  input: {
    width: 62,
    height: 38,
    borderRadius: 10,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  colHead: { width: 62, textAlign: 'center' },
  check: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  checkCol: { width: 38 },
});
