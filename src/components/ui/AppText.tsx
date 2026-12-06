import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { fonts, type ThemeColors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type TextVariant =
  | 'display'
  | 'title'
  | 'heading'
  | 'subheading'
  | 'body'
  | 'bodyStrong'
  | 'label'
  | 'caption'
  | 'overline'
  | 'stat'
  | 'statLarge';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: keyof ThemeColors | (string & {});
  align?: TextStyle['textAlign'];
  weight?: TextStyle['fontWeight'];
}

export function AppText({ variant = 'body', color, align, weight, style, ...rest }: AppTextProps) {
  const { colors } = useTheme();
  const resolved = color ? ((colors as unknown as Record<string, string>)[color] ?? color) : colors.text;
  return (
    <Text
      {...rest}
      style={[
        styles[variant],
        { color: resolved },
        align ? { textAlign: align } : null,
        weight ? { fontWeight: weight } : null,
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  display: { fontSize: 32, lineHeight: 38, fontWeight: '800', letterSpacing: -0.6 },
  title: { fontSize: 24, lineHeight: 30, fontWeight: '800', letterSpacing: -0.4 },
  heading: { fontSize: 18, lineHeight: 24, fontWeight: '700', letterSpacing: -0.2 },
  subheading: { fontSize: 16, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 21, fontWeight: '600' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  overline: { fontSize: 11, lineHeight: 14, fontWeight: '700', letterSpacing: 1.1, textTransform: 'uppercase' },
  stat: { fontSize: 20, lineHeight: 24, fontWeight: '700', fontFamily: fonts.rounded, fontVariant: ['tabular-nums'] },
  statLarge: { fontSize: 34, lineHeight: 40, fontWeight: '800', fontFamily: fonts.rounded, fontVariant: ['tabular-nums'], letterSpacing: -0.5 },
});
