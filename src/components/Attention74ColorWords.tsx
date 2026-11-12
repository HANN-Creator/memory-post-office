import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';

type Hue = '빨강' | '주황' | '노랑' | '초록' | '파랑' | '보라' | '분홍';
type Tile = { word: Hue; ink: Hue };
const inkColors: Record<Hue, string> = { 빨강: '#D92930', 주황: '#E9861B', 노랑: '#E2B916', 초록: '#249A43', 파랑: '#157ACD', 보라: '#843CBD', 분홍: '#D96AAD' };
const rows: Tile[][] = [
  [{ word: '빨강', ink: '빨강' }, { word: '주황', ink: '주황' }, { word: '빨강', ink: '빨강' }, { word: '보라', ink: '보라' }, { word: '노랑', ink: '노랑' }],
  [{ word: '분홍', ink: '보라' }, { word: '파랑', ink: '초록' }, { word: '노랑', ink: '파랑' }, { word: '파랑', ink: '파랑' }, { word: '파랑', ink: '초록' }],
  [{ word: '파랑', ink: '파랑' }, { word: '파랑', ink: '주황' }, { word: '분홍', ink: '주황' }, { word: '노랑', ink: '노랑' }, { word: '빨강', ink: '빨강' }],
  [{ word: '주황', ink: '주황' }, { word: '파랑', ink: '분홍' }, { word: '주황', ink: '파랑' }, { word: '보라', ink: '노랑' }, { word: '파랑', ink: '파랑' }],
  [{ word: '보라', ink: '보라' }, { word: '초록', ink: '파랑' }, { word: '빨강', ink: '빨강' }, { word: '빨강', ink: '빨강' }, { word: '초록', ink: '초록' }],
  [{ word: '빨강', ink: '노랑' }, { word: '파랑', ink: '파랑' }, { word: '분홍', ink: '분홍' }, { word: '초록', ink: '보라' }, { word: '초록', ink: '초록' }],
];
const mismatchCount = rows.flat().filter(tile => tile.word !== tile.ink).length;

export function Attention74ColorWords({ disabled = false, onResponseChange }: { disabled?: boolean; onResponseChange: (value: string) => void }) {
  const [found, setFound] = useState<number[]>([]);
  const [feedback, setFeedback] = useState('글자의 뜻과 실제 글자색이 다른 칸을 찾아 눌러 보세요.');
  function select(tile: Tile, index: number) {
    if (disabled || found.includes(index)) return;
    if (tile.word === tile.ink) {
      setFeedback(`${tile.word}이라고 쓰여 있고 ${tile.ink}색이에요. 같은 칸이에요.`);
      return;
    }
    const next = [...found, index];
    setFound(next);
    setFeedback(next.length === mismatchCount ? '다른 색 단어를 모두 찾았어요!' : `잘 찾았어요! ${next.length} / ${mismatchCount}개 찾았어요.`);
    if (next.length === mismatchCount) onResponseChange('74번 색깔과 다른 단어 12개를 모두 찾음');
    void playSound('correct');
  }
  return <View style={styles.container}>
    <Text style={styles.heading}>색깔과 다른 단어 찾기</Text>
    <Text style={styles.help}>‘빨강’이라고 적혀 있는데 글자가 파란색이면 눌러 주세요.</Text>
    <Text style={styles.progress}>{found.length} / {mismatchCount}개 찾았어요</Text>
    <View style={styles.grid}>{rows.flat().map((tile, index) => <Pressable key={index} accessibilityRole="button" accessibilityLabel={`${Math.floor(index / 5) + 1}행 ${index % 5 + 1}열, ${tile.ink}색 글자 ${tile.word}${found.includes(index) ? ', 찾음' : ''}`}
      disabled={disabled || found.length === mismatchCount} onPress={() => select(tile, index)} style={[styles.tile, found.includes(index) && styles.found]}>
      <Text style={[styles.word, { color: inkColors[tile.ink] }]}>{tile.word}</Text>
      {found.includes(index) && <Text style={styles.check}>✓</Text>}
    </Pressable>)}</View>
    <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>
  </View>;
}

const styles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  progress: { marginTop: 12, marginBottom: 11, fontFamily: fonts.bold, fontSize: 18, color: '#587D58', includeFontPadding: false },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, justifyContent: 'space-between', padding: 5, borderWidth: 2, borderColor: '#6A9ECC', borderRadius: 17, backgroundColor: '#FFFFFF' },
  tile: { width: '19%', minHeight: 70, borderRadius: 8, borderWidth: 1, borderColor: '#DADFE1', backgroundColor: '#F8F9FA', alignItems: 'center', justifyContent: 'center' },
  found: { borderColor: '#86B96E', borderWidth: 3, backgroundColor: '#E7F4DC' },
  word: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 28, includeFontPadding: false },
  check: { position: 'absolute', top: 1, right: 2, fontFamily: fonts.bold, fontSize: 14, color: '#3B854A' },
  feedback: { minHeight: 53, marginTop: 12, fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
});
