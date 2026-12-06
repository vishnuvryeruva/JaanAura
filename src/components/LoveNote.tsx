import { Heart } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { fonts, radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { AppText } from './ui/AppText';

export function LoveNote({ note, from }: { note: string; from: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.primarySoft }]}>
      <View style={[styles.heart, { backgroundColor: colors.primarySoft }]}>
        <Heart size={18} color={colors.primary} fill={colors.primary} />
      </View>
      <AppText style={[styles.note, { fontFamily: fonts.serif }]} color="text">
        {note}
      </AppText>
      {from ? (
        <AppText variant="bodyStrong" color="primary" align="right" style={{ fontFamily: fonts.serif }}>
          — {from}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: 2,
    padding: spacing.xl,
    paddingTop: spacing.xxl + spacing.sm,
    gap: spacing.md,
  },
  heart: {
    position: 'absolute',
    top: -18,
    alignSelf: 'center',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  note: { fontSize: 17, lineHeight: 27, fontStyle: 'italic' },
});
