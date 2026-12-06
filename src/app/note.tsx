import { router } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LotusMark } from '@/components/LotusMark';
import { LoveNote } from '@/components/LoveNote';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Confetti } from '@/components/ui/Confetti';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { haptics } from '@/lib/haptics';
import { useFitnessStore } from '@/store/useFitnessStore';

export default function BirthdayNoteScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const name = useFitnessStore((s) => s.profile?.name);
  const settings = useFitnessStore((s) => s.settings);
  const [fire, setFire] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      setFire(1);
      haptics.success();
    }, 250);
    return () => clearTimeout(t);
  }, []);

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={styles.root}>
      <Pressable style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]} onPress={close} accessibilityLabel="Close" />
      <Animated.View
        entering={ZoomIn.springify().damping(15)}
        style={[
          styles.card,
          { backgroundColor: colors.background, marginTop: insets.top + spacing.xl, marginBottom: insets.bottom + spacing.xl },
        ]}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.logo}>
            <LotusMark size={84} />
          </View>
          <Animated.View entering={FadeIn.delay(200)} style={styles.center}>
            <AppText variant="overline" color="primary">
              A note for you
            </AppText>
            <AppText variant="title" align="center">
              Happy Birthday{name ? `, ${name}` : ''}!
            </AppText>
          </Animated.View>
          <View style={styles.noteWrap}>
            <LoveNote note={settings.giftNote} from={settings.giftFrom} />
          </View>
          <View style={styles.actions}>
            <Button
              label="Celebrate again"
              variant="secondary"
              icon={Heart}
              onPress={() => {
                haptics.success();
                setFire((n) => n + 1);
              }}
              style={styles.flex}
            />
            <Button label="Close" onPress={close} style={styles.flex} />
          </View>
        </ScrollView>
      </Animated.View>
      <Confetti fireKey={fire} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.xl },
  card: { borderRadius: 28, maxHeight: '90%', maxWidth: 520, width: '100%', alignSelf: 'center', overflow: 'hidden' },
  content: { padding: spacing.xl, gap: spacing.lg },
  logo: { alignSelf: 'center' },
  center: { alignItems: 'center', gap: spacing.xs },
  noteWrap: { marginTop: spacing.md },
  actions: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
