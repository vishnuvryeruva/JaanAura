import { Platform } from 'react-native';

export const palette = {
  saffron: '#E05A2B',
  saffronBright: '#F06A3A',
  indigo: '#1E293B',
  offWhite: '#FAF8F5',
  sage: '#10B981',
  turmeric: '#F2A93B',
  lotus: '#E86A92',
  peacock: '#3B82F6',
  violet: '#6D5EF0',
};

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  textFaint: string;
  primary: string;
  primarySoft: string;
  onPrimary: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  ink: string;
  onInk: string;
  protein: string;
  carbs: string;
  fat: string;
  water: string;
  waterSoft: string;
  overlay: string;
  shadow: string;
}

export const lightColors: ThemeColors = {
  background: palette.offWhite,
  surface: '#FFFFFF',
  surfaceAlt: '#F3EEE7',
  border: '#ECE4DA',
  text: palette.indigo,
  textMuted: '#5B6578',
  textFaint: '#97A0AF',
  primary: palette.saffron,
  primarySoft: '#FCEBE3',
  onPrimary: '#FFFFFF',
  success: palette.sage,
  successSoft: '#DDF6EC',
  warning: palette.turmeric,
  warningSoft: '#FDF1DC',
  danger: '#DC3545',
  dangerSoft: '#FCE4E6',
  ink: palette.indigo,
  onInk: '#F8F5F0',
  protein: palette.saffron,
  carbs: palette.turmeric,
  fat: palette.violet,
  water: palette.peacock,
  waterSoft: '#E3EEFE',
  overlay: 'rgba(15, 20, 32, 0.45)',
  shadow: '#1E293B',
};

export const darkColors: ThemeColors = {
  background: '#0E131D',
  surface: '#182131',
  surfaceAlt: '#212B3D',
  border: '#2A3447',
  text: '#F5F1EC',
  textMuted: '#A7B0C0',
  textFaint: '#6C7689',
  primary: palette.saffronBright,
  primarySoft: '#3A2219',
  onPrimary: '#FFFFFF',
  success: '#34D399',
  successSoft: '#12342A',
  warning: '#F5B954',
  warningSoft: '#3A2E17',
  danger: '#F06272',
  dangerSoft: '#3B1B21',
  ink: '#243049',
  onInk: '#F8F5F0',
  protein: palette.saffronBright,
  carbs: '#F5B954',
  fat: '#8E83F5',
  water: '#60A5FA',
  waterSoft: '#1A2C47',
  overlay: 'rgba(0, 0, 0, 0.6)',
  shadow: '#000000',
};

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const fonts = {
  /** SF Pro Rounded on iOS — used for numbers and big stats. */
  rounded: Platform.select({ ios: 'ui-rounded', default: undefined }),
  /** Serif used for the love note and quotes. */
  serif: Platform.select({ ios: 'ui-serif', android: 'serif', default: 'Georgia, serif' }),
};

export const SCREEN_PADDING = spacing.xl;
export const MAX_CONTENT_WIDTH = 640;
