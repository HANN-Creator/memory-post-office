import { useResponsiveTextStyles } from '../layout';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { TreeShape } from './WorksheetShapeIllustrations';
import { useQuestionDetail } from './QuestionAudio';
import type { TreeRow } from '../data/illustratedPractice';

// Worksheet row 1 is the worked example. The next five rows are scored.
const answers = [3, 3, 2, 0, 2, 0];
const shadows = answers.map((answer, row) => {
  const distractors = [0, 1, 2, 3, 4, 5].filter(kind => kind !== row);
  return Array.from({ length: 4 }, (_, index) => index === answer
    ? row : distractors[index < answer ? index : index - 1]);
});
const tileColors = ['#A37CAC', '#73AD9F', '#85B65F', '#C9879C', '#76B0CF', '#86B367'];

export function Spatial27TreeShadow({ practiceRows, disabled = false, onResponseChange, onPageChange }: {
  practiceRows?: TreeRow[];
  disabled?: boolean;
  onResponseChange: (value: string) => void;
  onPageChange?: () => void;
}) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const [row, setRow] = useState(0);
  useQuestionDetail('왼쪽 나무를 보고 같은 그림자를 골라 주세요.', row);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const example = !practiceRows && row === 0;
  const tree = practiceRows?.[row].tree ?? row;
  const choices = practiceRows?.[row].shadows ?? shadows[row];
  const answer = choices.indexOf(tree);
  const final = row === (practiceRows?.length ?? shadows.length) - 1;
  const correct = example || feedback === 'correct';

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function choose(index: number) {
    if (disabled || example || feedback === 'correct') return;
    const isCorrect = index === answer;
    setSelected(index);
    setFeedback(isCorrect ? 'correct' : 'wrong');
    if (isCorrect) void playSound('correct');
    if (isCorrect && final) onResponseChange(JSON.stringify({ matchedRows: practiceRows ? [1, 2, 3, 4, 5] : [2, 3, 4, 5, 6] }));
  }

  function next() {
    if (disabled || !correct || final) return;
    setRow(value => value + 1);
    setSelected(null);
    setFeedback(null);
    onPageChange?.();
  }

  return <View style={styles.card}>
    <View style={styles.heading}>
      <Text style={styles.title}>나무와 같은 그림자 찾기</Text>
      {example && <Text style={styles.progress}>예시</Text>}
    </View>
    <Text style={styles.help}>{example ? '첫 번째 나무는 4번 그림자와 같아요. 모양을 살펴본 뒤 문제를 시작해 보세요.' : '나무의 모양을 살펴보고 같은 그림자를 눌러주세요.'}</Text>

    <View style={styles.treeCard}>
      <Text style={styles.treeLabel}>{example ? '예시 나무' : '기준 나무'}</Text>
      <TreeShape kind={tree} size={150} />
    </View>

    <Text style={styles.choiceTitle}>어느 그림자가 같을까요?</Text>
    <View style={styles.grid}>
      {choices.map((shadowKind, index) => {
        const isExampleAnswer = example && index === answer;
        const isSelected = selected === index;
        const isRight = isExampleAnswer || isSelected && feedback === 'correct';
        const isWrong = isSelected && feedback === 'wrong';
        return <Pressable key={`${row}-${index}`} accessibilityRole="button"
          accessibilityLabel={`${index + 1}번 그림자${isRight ? ', 정답' : isWrong ? ', 오답' : ''}`}
          accessibilityState={{ selected: isRight || isSelected, disabled: disabled || example || feedback === 'correct' }}
          disabled={disabled || example || feedback === 'correct'} onPress={() => choose(index)}
          style={({ pressed }) => [styles.tile, { backgroundColor: tileColors[tree % tileColors.length] }, isRight && styles.rightTile, isWrong && styles.wrongTile, pressed && styles.pressed]}>
          <View style={styles.numberBadge}><Text style={styles.numberText}>{index + 1}</Text></View>
          <TreeShape kind={shadowKind} shadow size={110} />
          {isRight && <View style={styles.resultBadge}><Text style={styles.resultBadgeText}>정답 ✓</Text></View>}
          {isWrong && <View style={[styles.resultBadge, styles.wrongBadge]}><Text style={styles.resultBadgeText}>다시</Text></View>}
        </Pressable>;
      })}
    </View>

    <Text accessibilityLiveRegion="polite" style={[styles.feedback, feedback === 'correct' && styles.correctText, feedback === 'wrong' && styles.wrongText]}>
      {example ? '4번 그림자와 나무의 바깥 모양을 비교해 보세요.'
        : feedback === 'correct' ? final ? '정답이에요! 다섯 문제를 모두 맞혔어요.' : '정답이에요! 다음 나무로 넘어가세요.'
          : feedback === 'wrong' ? '모양이 달라요. 나뭇잎의 윤곽을 다시 살펴보세요.' : '그림자 네 개 중 하나를 눌러보세요.'}
    </Text>
    {!final && correct && <Pressable accessibilityRole="button" onPress={next} style={styles.nextButton}>
      <Text style={styles.nextText}>{example ? '문제 시작하기' : '다음 나무 보기'} →</Text>
    </Pressable>}
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { width: '100%', padding: 14, borderRadius: 22, borderWidth: 1, borderColor: '#E9DEBF', backgroundColor: '#FFF9EB', alignItems: 'center' },
  heading: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  progress: { fontFamily: fonts.bold, fontSize: 20, color: '#6D633E', includeFontPadding: false },
  help: { width: '100%', marginTop: 6, fontFamily: fonts.regular, fontSize: 23, lineHeight: 35, color: colors.body, includeFontPadding: false },
  treeCard: { width: '100%', minHeight: 190, marginTop: 14, borderRadius: 18, borderWidth: 1, borderColor: '#DCE6D1', backgroundColor: '#F4F9ED', alignItems: 'center', justifyContent: 'center' },
  treeLabel: { position: 'absolute', top: 10, left: 12, fontFamily: fonts.bold, fontSize: 16, color: '#405D38', includeFontPadding: false },
  treeImage: { width: 145, height: 170, marginTop: 10 },
  choiceTitle: { width: '100%', marginTop: 16, marginBottom: 10, fontFamily: fonts.bold, fontSize: 19, color: colors.ink, includeFontPadding: false },
  grid: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  tile: { width: '47%', maxWidth: 232, aspectRatio: 1.22, overflow: 'hidden', borderRadius: 16, borderWidth: 3, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  rightTile: { borderColor: '#2D723B', borderWidth: 4 },
  wrongTile: { borderColor: '#CE423A', borderWidth: 4 },
  pressed: { opacity: 0.8 },
  numberBadge: { position: 'absolute', top: 8, left: 8, zIndex: 1, width: 33, height: 33, borderRadius: 17, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  numberText: { fontFamily: fonts.bold, fontSize: 18, color: '#28352B', includeFontPadding: false },
  shadowImage: { width: '82%', height: '82%' },
  resultBadge: { position: 'absolute', right: 7, bottom: 7, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 9, backgroundColor: '#286B37' },
  wrongBadge: { backgroundColor: '#B53932' },
  resultBadgeText: { fontFamily: fonts.bold, fontSize: 14, color: '#FFFFFF', includeFontPadding: false },
  feedback: { width: '100%', minHeight: 54, marginTop: 14, fontFamily: fonts.bold, fontSize: 20, lineHeight: 31, color: '#645B43', includeFontPadding: false },
  correctText: { color: '#2F6837' },
  wrongText: { color: '#A83A33' },
  nextButton: { width: '100%', minHeight: 54, borderRadius: 16, backgroundColor: '#FFDA70', alignItems: 'center', justifyContent: 'center' },
  nextText: { fontFamily: fonts.bold, fontSize: 18, color: '#59461E', includeFontPadding: false },
});

const tabletStyles = { tile: { maxWidth: 310 }, treeCard: { minHeight: 245 }, treeImage: { width: 183, height: 215 } };
