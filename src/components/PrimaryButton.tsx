import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';

type Props = { title: string; onPress: () => void; busy?: boolean; disabled?: boolean; variant?: 'story' | 'form'; style?: StyleProp<ViewStyle>; accessibilityHint?: string };

export function PrimaryButton({ title, onPress, busy = false, disabled = false, variant = 'form', style, accessibilityHint }: Props) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: busy || disabled, busy }} disabled={busy || disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, variant === 'story' && styles.story, style, disabled && styles.disabled, pressed && styles.pressed]}>
      {busy ? <ActivityIndicator color={colors.goldInk} /> : <Text style={[styles.label, variant === 'story' && styles.storyLabel]}>{title}</Text>}
    </Pressable>
  );
}

const baseStyles = StyleSheet.create({
  button: { minHeight: 56, borderRadius: 30, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 10 },
  label: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.goldInk, textAlign: 'center', includeFontPadding: false },
  story: { backgroundColor: colors.storyYellow, minHeight: 51.2 },
  storyLabel: { fontFamily: fonts.medium, fontSize: 19, lineHeight: 29, color: colors.white },
  pressed: { opacity: 0.75 },
  disabled: { backgroundColor: '#E8E4D7' },
});

const tabletStyles = {
  button: { minHeight: 68, paddingVertical: 13, paddingHorizontal: 24 },
  story: { minHeight: 62 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
