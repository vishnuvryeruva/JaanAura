import { router } from 'expo-router';
import { ChevronLeft, HeartPulse, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const PERMISSIONS = [
  {
    title: 'Steps, Active Calories, Exercise & Stand',
    body: 'Used to automatically update your daily activity goals and reflect your Apple Watch or Galaxy Watch movement.',
  },
  {
    title: 'Sleep & Resting Heart Rate',
    body: 'Used to inform your Morning Readiness score so JaanAura can suggest pushing hard or going lighter.',
  },
  {
    title: 'Strength Workouts (Write)',
    body: 'Saves completed JaanAura training sessions back to Apple Health or Google Health Connect so they count toward your watch rings.',
  },
];

/**
 * Health Connect & Apple Health permission rationale screen (required by Google Play
 * Health Connect policy and recommended for App Store HealthKit review).
 */
export default function HealthPrivacyScreen() {
  const { colors } = useTheme();

  const header = (
    <View style={styles.header}>
      <IconButton icon={ChevronLeft} accessibilityLabel="Back" onPress={() => router.back()} />
      <AppText variant="heading">Health Data & Privacy</AppText>
    </View>
  );

  return (
    <Screen header={header}>
      <Card variant="primary" style={styles.gap}>
        <View style={styles.row}>
          <HeartPulse size={22} color={colors.primary} strokeWidth={2.2} />
          <AppText variant="subheading" color="primary" style={styles.flex}>
            Why JaanAura asks for health data
          </AppText>
        </View>
        <AppText variant="body" color="textMuted">
          Connecting Apple Health or Google Health Connect is completely optional. You stay in full control and can
          revoke access anytime in your phone&apos;s Health settings.
        </AppText>
      </Card>

      {PERMISSIONS.map((p) => (
        <Card key={p.title} style={styles.gapSm}>
          <AppText variant="bodyStrong">{p.title}</AppText>
          <AppText variant="body" color="textMuted">
            {p.body}
          </AppText>
        </Card>
      ))}

      <Card variant="tinted" style={styles.gapSm}>
        <View style={styles.row}>
          <ShieldCheck size={18} color={colors.success} strokeWidth={2.4} />
          <AppText variant="bodyStrong">Our privacy promise</AppText>
        </View>
        <AppText variant="body" color="textMuted">
          JaanAura never sells your health data, never shares it with advertisers, and never uses it for marketing.
          Health metrics are only used inside the app to power your training and recovery insights.
        </AppText>
      </Card>

      <Button label="Got it" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  gap: { gap: spacing.md },
  gapSm: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
});
