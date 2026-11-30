import { Pressable, StyleSheet, Text, View } from 'react-native';
import { numericChoices } from '../data/numericChoices';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';

export function NumericAnswerChoices({ answer, seed = 0, options, selected, incorrect, formatOption, disabled, onChoose }: {
  answer: string | number; seed?: number; options?: readonly string[]; selected?: string; incorrect?: string;
  formatOption?: (value: string) => string; disabled?: boolean; onChoose: (value: string) => void;
}) {
  const styles = useResponsiveTextStyles(sheet);
  const long = String(answer).length > 4;
  return <View style={styles.wrap} accessibilityLabel="정답 보기">
    {(options ?? numericChoices(answer, seed)).map(option => <Pressable key={option} accessibilityRole="button"
      accessibilityLabel={`${option} 선택`} accessibilityState={{ selected: selected === option, disabled: !!disabled }}
      disabled={disabled} onPress={() => onChoose(option)}
      style={({ pressed }) => [styles.choice, long && styles.longChoice, selected === option && styles.selected,
        incorrect === option && styles.incorrect, pressed && styles.pressed]}>
      <Text style={[styles.label, long && styles.longLabel]}>{formatOption?.(option) ?? option}</Text>
    </Pressable>)}
  </View>;
}

const sheet = StyleSheet.create({
  wrap: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 },
  choice: { flexGrow: 1, minWidth: '21%', minHeight: 60, paddingHorizontal: 10, paddingVertical: 8,
    borderRadius: 15, borderWidth: 2, borderColor: '#A9C2A2', backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center' },
  selected: { borderColor: '#2D7544', backgroundColor: '#E8F5E3' },
  incorrect: { borderColor: '#C14940', backgroundColor: '#FFF0EC' },
  longChoice: { minWidth: '45%' },
  pressed: { opacity: .72 },
  label: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 34, color: colors.ink, textAlign: 'center' },
  longLabel: { fontSize: 20, lineHeight: 30 },
});
