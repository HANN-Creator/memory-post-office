import { useQuestionMistake } from './QuestionOutcomeContext';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { FlowerRound } from '../data/practiceRounds';
import { useActivityLayout, useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { FlowerShape } from './WorksheetShapeIllustrations';

export function FlowerShadowPracticeBoard({ round, disabled, onCorrect }: { round: FlowerRound; disabled?: boolean; onCorrect: () => void }) {
  const reportMistake = useQuestionMistake();
  const { tablet, contentWidth, fontScale } = useActivityLayout();
  const styles = useResponsiveTextStyles(sheet);
  const [selected, setSelected] = useState<number | null>(null);
  const done = selected === round.correctIndex;
  const stacked = contentWidth < 310 || fontScale > 1.25;
  return <View style={styles.wrap}>
    <View style={styles.reference}>
      <Text style={styles.heading}>이 꽃의 그림자를 찾아보세요</Text>
      <FlowerShape kind={round.flowerKind} size={tablet ? 208 : 166} />
    </View>
    <Text style={styles.heading}>같은 모양은 몇 번일까요?</Text>
    <View style={styles.choices}>{round.shadowKinds.map((kind, index) => <Pressable key={index}
      accessibilityRole="button" accessibilityLabel={`${index + 1}번 그림자`}
      accessibilityState={{ selected: selected === index, disabled: !!disabled || done }}
      disabled={disabled || done} onPress={() => { setSelected(index); if (index === round.correctIndex) onCorrect(); else reportMistake(); }}
      style={[styles.choice, { backgroundColor: round.choiceColor, width: stacked ? '100%' : '48%' },
        selected === index && (done ? styles.correct : styles.wrong)]}>
      <Text style={styles.number}>{index + 1}</Text>
      <FlowerShape kind={kind} shadow size={tablet ? 148 : 112} />
    </Pressable>)}</View>
    {selected !== null && <Text accessibilityLiveRegion="polite" style={[styles.feedback, !done && styles.wrongText]}>
      {done ? '맞아요! 꽃과 잎의 모양이 같아요.' : '조금 달라요. 다시 살펴보세요.'}
    </Text>}
  </View>;
}

const sheet = StyleSheet.create({
  wrap: { gap: 14 },
  reference: { minHeight: 204, padding: 14, borderRadius: 22, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', gap: 7 },
  heading: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: colors.ink, textAlign: 'center' },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
  choice: { minHeight: 158, padding: 12, borderRadius: 20, borderWidth: 4, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  number: { position: 'absolute', top: 8, left: 8, width: 32, height: 32, borderRadius: 16, overflow: 'hidden', textAlign: 'center', lineHeight: 32, backgroundColor: '#FFFFFF', fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  correct: { borderColor: '#245E35' },
  wrong: { borderColor: '#A52641' },
  feedback: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#397348' },
  wrongText: { color: '#994254' },
});
