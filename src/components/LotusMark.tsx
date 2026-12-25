import { Image } from 'react-native';

/**
 * JaanAura in-app logo: the dumbbell-and-lotus mark, matching the app icon.
 * Uses the transparent artwork so it sits cleanly on light and dark backgrounds.
 */
export function LotusMark({ size = 96 }: { size?: number }) {
  return (
    <Image
      source={require('../../assets/images/android-icon-foreground.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="JaanAura logo"
      accessibilityIgnoresInvertColors
    />
  );
}
