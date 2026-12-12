import { useQuestionMistake } from './QuestionOutcomeContext';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { useResponsiveTextStyles } from '../layout';
import { originalColorWordRows, type ColorWordHue, type ColorWordTile } from '../data/colorWordGrid';

const inkColors: Record<ColorWordHue, string> = { 빨강: '#D92930', 주황: '#E9861B', 노랑: '#A58B05', 초록: '#249A43', 파랑: '#157ACD', 보라: '#843CBD', 분홍: '#B83F88', 검정: '#242524' };

export function Attention74ColorWords({ rows = originalColorWordRows, targets, disabled = false, onResponseChange }: { rows?: readonly (readonly ColorWordTile[])[]; targets?: readonly ColorWordTile[]; disabled?: boolean; onResponseChange: (value: string) => void }) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const isTarget = (tile: ColorWordTile) => targets?.length
    ? targets.some(target => target.word === tile.word && target.ink === tile.ink) : tile.word !== tile.ink;
  const mismatchCount = rows.flat().filter(isTarget).length;
  const [found, setFound] = useState<number[]>([]);
  const [wrongTile, setWrongTile] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('조건에 맞는 칸을 찾아 눌러 보세요.');
  function select(tile: ColorWordTile, index: number) {
    if (disabled || found.includes(index)) return;
    if (!isTarget(tile)) {
      reportMistake();
      setWrongTile(index);
      setFeedback(`${tile.word}이라고 쓰여 있고 ${tile.ink}색이에요. 조건을 다시 확인해 보세요.`);
      return;
    }
    setWrongTile(null);
    const next = [...found, index];
    setFound(next);
    setFeedback(next.length === mismatchCount ? '다른 색 단어를 모두 찾았어요!' : `잘 찾았어요! ${next.length} / ${mismatchCount}개 찾았어요.`);
    if (next.length === mismatchCount) onResponseChange(`색깔과 다른 단어 ${mismatchCount}개를 모두 찾음`);
    void playSound('correct');
  }
  return <View style={styles.container}>
    <Text style={styles.heading}>색깔과 다른 단어 찾기</Text>
    <Text style={styles.help}>{targets?.length ? targets.map(target => `‘${target.word}’이 ${target.ink}색`).join(' 또는 ') + '인 글자를 눌러 주세요.'
      : '글자의 뜻과 실제 글자색이 다른 칸을 모두 눌러 주세요.'}</Text>
    <Text style={styles.progress}>{found.length} / {mismatchCount}개 찾았어요</Text>
    <View style={styles.grid}>{rows.map((row, rowIndex) => <View key={rowIndex} style={styles.row}>
      {row.map((tile, columnIndex) => {
        const index = rowIndex * row.length + columnIndex;
        return <Pressable key={columnIndex} accessibilityRole="button" accessibilityLabel={`${rowIndex + 1}행 ${columnIndex + 1}열, ${tile.ink}색 글자 ${tile.word}${found.includes(index) ? ', 찾음' : wrongTile === index ? ', 오답' : ''}`}
          disabled={disabled || found.length === mismatchCount} onPress={() => select(tile, index)} style={[styles.tile, found.includes(index) && styles.found, wrongTile === index && styles.wrongTile]}>
          <Text style={[styles.word, { color: inkColors[tile.ink] }]}>{tile.word}</Text>
          {found.includes(index) && <Text style={styles.check}>✓</Text>}
        </Pressable>;
      })}
    </View>)}</View>
    <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>
  </View>;
}

const baseStyles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  progress: { marginTop: 12, marginBottom: 11, fontFamily: fonts.bold, fontSize: 20, color: '#587D58', includeFontPadding: false },
  grid: { gap: 4, padding: 5, borderWidth: 2, borderColor: '#6A9ECC', borderRadius: 17, backgroundColor: '#FFFFFF' },
  row: { flexDirection: 'row', gap: 4 },
  tile: { flex: 1, minWidth: 0, minHeight: 70, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: '#DADFE1', backgroundColor: '#F8F9FA', alignItems: 'center', justifyContent: 'center' },
  found: { borderColor: '#86B96E', borderWidth: 3, backgroundColor: '#E7F4DC' },
  wrongTile: { borderColor: '#CE3D36', borderWidth: 4, backgroundColor: '#FFF0ED' },
  word: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 28, textAlign: 'center', includeFontPadding: false },
  check: { position: 'absolute', top: 1, right: 2, fontFamily: fonts.bold, fontSize: 14, color: '#3B854A' },
  feedback: { minHeight: 53, marginTop: 12, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.body, includeFontPadding: false },
});

const tabletStyles = { grid: { padding: 8, gap: 6 }, row: { gap: 6 }, tile: { minHeight: 84 } };
