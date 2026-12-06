import { useEffect } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/hooks/useTheme';

export interface ProgressBarProps {
  progress: number;
  color: string;
  trackColor?: string;
  height?: number;
  style?: StyleProp<ViewStyle>;
}

export function ProgressBar({ progress, color, trackColor, height = 8, style }: ProgressBarProps) {
  const { colors } = useTheme();
  const value = useSharedValue(0);

  useEffect(() => {
    value.set(withTiming(Math.max(0, Math.min(progress, 1)), { duration: 700, easing: Easing.out(Easing.cubic) }));
  }, [progress, value]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${value.get() * 100}%` }));

  return (
    <View
      style={[
        { height, borderRadius: height / 2, backgroundColor: trackColor ?? colors.surfaceAlt, overflow: 'hidden' },
        style,
      ]}>
      <Animated.View style={[{ height: '100%', borderRadius: height / 2, backgroundColor: color }, fillStyle]} />
    </View>
  );
}
