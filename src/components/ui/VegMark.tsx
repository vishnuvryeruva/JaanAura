import { View } from 'react-native';

import type { Diet } from '@/lib/types';

const COLORS: Record<Diet, string> = {
  veg: '#1B9E4B',
  egg: '#E3A21A',
  nonveg: '#9B3B1F',
};

/** The familiar Indian food-label square: dot for veg/egg, triangle for non-veg. */
export function VegMark({ diet, size = 14 }: { diet: Diet; size?: number }) {
  const color = COLORS[diet];
  const inner = size * 0.45;
  return (
    <View
      accessibilityLabel={diet === 'veg' ? 'Vegetarian' : diet === 'egg' ? 'Contains egg' : 'Non-vegetarian'}
      style={{
        width: size,
        height: size,
        borderWidth: 1.5,
        borderColor: color,
        borderRadius: 3,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      {diet === 'nonveg' ? (
        <View
          style={{
            width: 0,
            height: 0,
            borderLeftWidth: inner / 2,
            borderRightWidth: inner / 2,
            borderBottomWidth: inner * 0.9,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderBottomColor: color,
          }}
        />
      ) : (
        <View style={{ width: inner, height: inner, borderRadius: inner / 2, backgroundColor: color }} />
      )}
    </View>
  );
}
