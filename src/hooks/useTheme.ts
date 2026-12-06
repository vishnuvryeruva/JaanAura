import { useColorScheme } from 'react-native';

import { darkColors, lightColors, type ThemeColors } from '@/constants/theme';
import { useFitnessStore } from '@/store/useFitnessStore';

export interface AppTheme {
  dark: boolean;
  colors: ThemeColors;
}

export function useTheme(): AppTheme {
  const system = useColorScheme();
  const mode = useFitnessStore((s) => s.settings.themeMode);
  const dark = mode === 'system' ? system === 'dark' : mode === 'dark';
  return { dark, colors: dark ? darkColors : lightColors };
}
