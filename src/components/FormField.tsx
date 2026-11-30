import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';

type Props = TextInputProps & { label: string; error?: string; password?: boolean; showLabel?: boolean };

export const FormField = forwardRef<TextInput, Props>(function FormField(
  { label, error, password = false, showLabel = false, style, ...inputProps }, ref,
) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View>
      {showLabel && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.field, focused && styles.focused, !!error && styles.invalid]}>
        <TextInput ref={ref} accessibilityLabel={label} accessibilityHint={error} placeholder={label}
          placeholderTextColor={colors.placeholder} autoCapitalize="none" autoCorrect={false}
          selectionColor={colors.goldInk} {...inputProps} secureTextEntry={password && !visible}
          onFocus={(event) => { setFocused(true); inputProps.onFocus?.(event); }}
          onBlur={(event) => { setFocused(false); inputProps.onBlur?.(event); }}
          style={[styles.input, password && styles.passwordInput, style]} />
        {password && (
          <Pressable accessibilityRole="button" accessibilityLabel={visible ? '비밀번호 숨기기' : '비밀번호 보기'}
            onPress={() => setVisible((value) => !value)} style={({ pressed }) => [styles.eye, pressed && { opacity: 0.55 }]}>
            <Svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke="#818B72" strokeWidth={1.7}>
              <Path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
              <Circle cx={12} cy={12} r={3} />
              {visible && <Path d="m4 3 16 18" />}
            </Svg>
          </Pressable>
        )}
      </View>
      {!!error && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
    </View>
  );
});

const baseStyles = StyleSheet.create({
  label: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, marginBottom: 8, color: colors.ink },
  field: { flexDirection: 'row', alignItems: 'center', minHeight: 52, borderRadius: 28, backgroundColor: colors.white, borderWidth: 1.5, borderColor: 'transparent' },
  focused: { borderColor: '#95814A' }, invalid: { borderColor: colors.error },
  input: { flex: 1, minWidth: 0, minHeight: 49, paddingHorizontal: 19.5, paddingVertical: 10, fontFamily: fonts.regular, fontSize: 19, color: colors.ink, includeFontPadding: false },
  passwordInput: { paddingRight: 5 },
  eye: { width: 48, minHeight: 48, marginRight: 4, alignItems: 'center', justifyContent: 'center' },
  error: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, marginTop: 6, paddingHorizontal: 12, color: colors.error },
});

const tabletStyles = {
  field: { minHeight: 64 },
  input: { minHeight: 61 },
  eye: { width: 55, minHeight: 56 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
