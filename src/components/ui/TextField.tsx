import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { AppText } from './AppText';

export interface TextFieldProps extends TextInputProps {
  label?: string;
  hint?: string;
  suffix?: string;
}

export function TextField({ label, hint, suffix, style, multiline, ...rest }: TextFieldProps) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      {label ? (
        <AppText variant="label" color="textMuted">
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.field,
          { backgroundColor: colors.surface, borderColor: colors.border },
          multiline && styles.multiline,
        ]}>
        <TextInput
          placeholderTextColor={colors.textFaint}
          multiline={multiline}
          {...rest}
          style={[styles.input, { color: colors.text }, multiline && styles.inputMultiline, style]}
        />
        {suffix ? (
          <AppText variant="label" color="textMuted">
            {suffix}
          </AppText>
        ) : null}
      </View>
      {hint ? (
        <AppText variant="caption" color="textFaint">
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    gap: spacing.sm,
  },
  multiline: { alignItems: 'flex-start', paddingVertical: spacing.sm },
  input: { flex: 1, fontSize: 16, paddingVertical: 10 },
  inputMultiline: { minHeight: 110, textAlignVertical: 'top' },
});
