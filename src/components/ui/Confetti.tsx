import { StyleSheet, useWindowDimensions, View } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';

import { palette } from '@/constants/theme';

const COLORS = [palette.saffron, palette.turmeric, palette.sage, palette.lotus, palette.peacock, '#FFD166', '#FFFFFF'];

/**
 * Full-screen confetti burst. Change `fireKey` to a new non-zero value to fire again.
 */
export function Confetti({ fireKey, count = 160 }: { fireKey: number; count?: number }) {
  const { width } = useWindowDimensions();
  if (!fireKey) return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer]}>
      <ConfettiCannon
        key={fireKey}
        count={count}
        origin={{ x: width / 2, y: -20 }}
        explosionSpeed={380}
        fallSpeed={3200}
        fadeOut
        colors={COLORS}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { pointerEvents: 'none', zIndex: 50 },
});
