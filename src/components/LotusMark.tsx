import Svg, { Circle, Ellipse, G } from 'react-native-svg';

import { palette } from '@/constants/theme';

/** Rangoli-style lotus emblem used as the JaanAura logo. */
export function LotusMark({ size = 96, centerColor = palette.indigo }: { size?: number; centerColor?: string }) {
  const c = size / 2;
  const r = size / 2;
  const outer = Array.from({ length: 8 }, (_, i) => i * 45);
  const inner = Array.from({ length: 8 }, (_, i) => i * 45 + 22.5);

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {outer.map((deg) => (
        <G key={`o${deg}`} transform={`rotate(${deg} ${c} ${c})`}>
          <Ellipse cx={c} cy={c - r * 0.52} rx={r * 0.2} ry={r * 0.44} fill={palette.saffron} opacity={0.9} />
        </G>
      ))}
      {inner.map((deg) => (
        <G key={`i${deg}`} transform={`rotate(${deg} ${c} ${c})`}>
          <Ellipse cx={c} cy={c - r * 0.36} rx={r * 0.14} ry={r * 0.3} fill={palette.turmeric} opacity={0.95} />
        </G>
      ))}
      <Circle cx={c} cy={c} r={r * 0.26} fill={centerColor} />
      <Circle cx={c} cy={c} r={r * 0.12} fill={palette.lotus} />
      <Circle cx={c} cy={c} r={r * 0.05} fill="#FFFFFF" />
    </Svg>
  );
}
