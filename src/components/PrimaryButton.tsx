import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { colors, fonts } from '../theme';

type Props = { title: string; onPress: () => void; busy?: boolean; disabled?: boolean; variant?: 'story' | 'form'; style?: StyleProp<ViewStyle>; accessibilityHint?: string };

export function PrimaryButton({ title, onPress, busy = false, disabled = false, variant = 'form', style, accessibilityHint }: Props) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: busy || disabled, busy }} disabled={busy || disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, variant === 'story' && styles.story, style, disabled && styles.disabled, pressed && styles.pressed]}>
      {busy ? <ActivityIndicator color={colors.goldInk} /> : <Text style={[styles.label, variant === 'story' && styles.storyLabel]}>{title}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 53, borderRadius: 30, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 10 },
  label: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: colors.goldInk, textAlign: 'center', includeFontPadding: false },
  story: { backgroundColor: colors.storyYellow, minHeight: 51.2 },
  storyLabel: { fontFamily: fonts.medium, fontSize: 16.4, lineHeight: 25, color: colors.white },
  pressed: { opacity: 0.75 },
  disabled: { backgroundColor: '#E8E4D7' },
});
