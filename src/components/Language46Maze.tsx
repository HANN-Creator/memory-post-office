import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import Svg, { Line, Path } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { useQuestionDetail } from './QuestionAudio';
import type { WordMaze } from '../data/illustratedPractice';

type Node = { syllable: string; x: number; y: number };

// Positions and connections follow the two-dimensional word maze in worksheet 46.
const nodes: readonly Node[] = [
  { syllable: '보', x: 85, y: 70 },
  { syllable: '기', x: 190, y: 125 },
  { syllable: '좋', x: 290, y: 95 },
  { syllable: '면', x: 45, y: 220 },
  { syllable: '서', x: 145, y: 245 },
  { syllable: '떡', x: 240, y: 275 },
  { syllable: '은', x: 320, y: 240 },
  { syllable: '먹', x: 75, y: 375 },
  { syllable: '이', x: 185, y: 405 },
  { syllable: '꿈', x: 315, y: 390 },
  { syllable: '도', x: 130, y: 500 },
  { syllable: '기', x: 45, y: 590 },
  { syllable: '좋', x: 190, y: 585 },
  { syllable: '다', x: 290, y: 555 },
];

const edges: readonly (readonly [number, number])[] = [
  [0, 1], [0, 3], [1, 2], [1, 4], [1, 5], [2, 5], [2, 6],
  [3, 4], [3, 7], [4, 5], [4, 7], [5, 6], [5, 8], [6, 9],
  [7, 8], [7, 11], [8, 9], [8, 10], [8, 13], [9, 13],
  [10, 11], [10, 12], [11, 12], [12, 13],
];

const solution = [0, 1, 2, 6, 5, 8, 7, 11, 10, 12, 13] as const;
const completeSentence = '보기 좋은 떡이 먹기도 좋다.';
const originalPuzzle: WordMaze = { nodes: [...nodes], edges, solution, sentence: completeSentence };
const boardBaseWidth = 360;
const boardBaseHeight = 650;
const berrySize = 66;

function Strawberry({ colored }: { colored: boolean }) {
  return <Svg width="100%" height="100%" viewBox="0 0 66 70" accessible={false}>
    <Path d="M 32 18 L 22 6 L 21 18 L 10 12 L 15 25 L 23 25 L 32 20 L 41 25 L 51 22 L 56 11 L 44 17 L 44 5 Z"
      fill="#7DBB65" stroke="#405F3A" strokeWidth={2} strokeLinejoin="round" />
    <Path d="M 15 23 C 7 29 9 44 23 60 Q 32 70 40 60 C 56 43 57 28 49 23 Q 34 16 15 23 Z"
      fill={colored ? '#F04E9D' : '#FFFDF7'} stroke={colored ? '#A62466' : '#4E514D'} strokeWidth={2.5} />
    {colored && <Path d="M 19 29 L 17 34 M 29 28 L 27 33 M 41 30 L 39 35 M 24 41 L 22 46 M 37 43 L 35 48"
      stroke="#FFE0F0" strokeWidth={2} strokeLinecap="round" />}
  </Svg>;
}

export function Language46Maze({ puzzle = originalPuzzle, disabled = false, onResponseChange }: { puzzle?: WordMaze; disabled?: boolean; onResponseChange: (value: string) => void }) {
  const { nodes, edges, solution, sentence } = puzzle;
  const first = solution[0];
  const last = solution[solution.length - 1];
  const { contentWidth, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [path, setPath] = useState<number[]>([first]);
  const [feedback, setFeedback] = useState('');
  const boardWidth = fitActivityBoard(Math.min(availableWidth || contentWidth, contentWidth), tablet ? 650 : 460, 32);
  const scale = boardWidth / boardBaseWidth;
  const boardHeight = boardBaseHeight * scale;
  const finished = path.length === solution.length;
  useQuestionDetail('선으로 연결된 딸기를 차례대로 눌러 속담을 만들어 보세요.');

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function reset() {
    if (disabled) return;
    setPath([first]);
    setFeedback('처음부터 다시 시작해요.');
    onResponseChange('');
  }

  function undo() {
    if (disabled || path.length <= 1) return;
    setPath(path.slice(0, -1));
    setFeedback('한 칸 돌아갔어요.');
    onResponseChange('');
  }

  function choose(index: number) {
    if (disabled || finished) return;
    const previous = path[path.length - 1];
    if (index === previous) return;
    if (index === path[path.length - 2]) { undo(); return; }
    if (!edges.some(([a, b]) => (a === previous && b === index) || (b === previous && a === index))) {
      setFeedback('선으로 연결된 딸기를 눌러주세요.');
      return;
    }
    if (path.includes(index)) {
      setFeedback('이미 지나온 딸기예요. 다른 글자를 골라보세요.');
      return;
    }
    if (index !== solution[path.length]) {
      setFeedback('문장 순서가 맞지 않아요. 다른 글자를 골라보세요.');
      return;
    }
    const next = [...path, index];
    setPath(next);
    if (next.length === solution.length) {
      setFeedback(`정답이에요! ${sentence}`);
      onResponseChange(JSON.stringify({ path: next, sentence }));
      void playSound('correct');
    } else {
      setFeedback('좋아요! 이어진 선을 따라 다음 글자를 골라보세요.');
    }
  }

  return <View style={styles.card} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    <Text style={styles.title}>딸기 글자 미로</Text>
    <Text style={styles.instruction}>분홍색 ‘{nodes[first].syllable}’에서 시작해 선으로 이어진 딸기를 차례로 눌러 문장을 만드세요. 지나간 딸기는 분홍색으로 칠해져요.</Text>
    <View style={[styles.board, { width: boardWidth, height: boardHeight }]}>
      <Svg width={boardWidth} height={boardHeight} viewBox={`0 0 ${boardBaseWidth} ${boardBaseHeight}`} style={styles.connectionLines} pointerEvents="none" accessible={false}>
        {edges.map(([first, second]) => <Line key={`${first}-${second}`} x1={nodes[first].x} y1={nodes[first].y} x2={nodes[second].x} y2={nodes[second].y}
          stroke="#A6A49B" strokeWidth={3} strokeLinecap="round" />)}
        {path.slice(1).map((index, step) => <Line key={`chosen-${index}`} x1={nodes[path[step]].x} y1={nodes[path[step]].y}
          x2={nodes[index].x} y2={nodes[index].y} stroke="#F04E9D" strokeWidth={6} strokeLinecap="round" />)}
      </Svg>
      <Text style={[styles.startLabel, { top: Math.max(8, nodes[first].y - 62) * scale, left: Math.min(nodes[first].x - 22, 280) * scale }]}>시작 ↓</Text>
      {nodes.map((node, index) => <Pressable key={index} accessibilityRole="button"
        accessibilityLabel={`${node.syllable} 딸기${index === first ? ', 시작' : index === last ? ', 도착' : ''}`}
        accessibilityState={{ selected: path.includes(index), disabled: disabled || finished }}
        disabled={disabled || finished} onPress={() => choose(index)}
        style={[styles.berry, { left: (node.x - berrySize / 2) * scale, top: (node.y - berrySize / 2) * scale,
          width: berrySize * scale, height: (berrySize + 4) * scale }]}>
        <Strawberry colored={path.includes(index)} />
        <Text style={[styles.berryText, { top: 28 * scale, fontSize: Math.max(19, 24 * scale), lineHeight: 30 * scale }]}>{node.syllable}</Text>
      </Pressable>)}
      <Text style={[styles.finishLabel, { left: Math.min(nodes[last].x - 22, 280) * scale, top: (nodes[last].y + 39) * scale }]}>도착 ↑</Text>
    </View>
    <View style={styles.statusCard}>
      <Text style={styles.progress}>{path.length} / {solution.length}개 딸기</Text>
      <Text style={styles.currentSentence}>{finished ? sentence : path.map(index => nodes[index].syllable).join('')}</Text>
      {!!feedback && <Text accessibilityLiveRegion="polite" style={[styles.feedback, finished && styles.success]}>{feedback}</Text>}
    </View>
    <View style={styles.actions}>
      <Pressable accessibilityRole="button" disabled={disabled || path.length <= 1} onPress={undo}
        style={[styles.actionButton, (disabled || path.length <= 1) && styles.actionDisabled]}><Text style={styles.actionText}>한 칸 되돌리기</Text></Pressable>
      <Pressable accessibilityRole="button" disabled={disabled || path.length <= 1} onPress={reset}
        style={[styles.actionButton, (disabled || path.length <= 1) && styles.actionDisabled]}><Text style={styles.actionText}>처음부터</Text></Pressable>
    </View>
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { width: '100%', padding: 15, borderRadius: 20, borderWidth: 1, borderColor: '#E9DEBF', backgroundColor: '#FFFAEE', alignItems: 'center' },
  title: { alignSelf: 'stretch', fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  instruction: { alignSelf: 'stretch', marginTop: 6, marginBottom: 14, fontFamily: fonts.regular, fontSize: 23, lineHeight: 35, color: colors.body, includeFontPadding: false },
  board: { position: 'relative', overflow: 'hidden', borderRadius: 16, borderWidth: 1, borderColor: '#E5E0D4', backgroundColor: '#FFFFFF' },
  connectionLines: { position: 'absolute', top: 0, left: 0 },
  berry: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  berryText: { position: 'absolute', width: '100%', textAlign: 'center', fontFamily: fonts.bold, color: '#262523', includeFontPadding: false },
  startLabel: { position: 'absolute', fontFamily: fonts.bold, fontSize: 14, color: '#A62466' },
  finishLabel: { position: 'absolute', fontFamily: fonts.bold, fontSize: 14, color: colors.ink, pointerEvents: 'none' },
  statusCard: { alignSelf: 'stretch', marginTop: 14, padding: 14, borderRadius: 15, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EEE5CF' },
  progress: { fontFamily: fonts.bold, fontSize: 17, color: '#77633A', includeFontPadding: false },
  currentSentence: { marginTop: 5, fontFamily: fonts.bold, fontSize: 23, lineHeight: 35, color: colors.ink, includeFontPadding: false },
  feedback: { marginTop: 5, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: '#9E5346', includeFontPadding: false },
  success: { color: '#397440' },
  actions: { alignSelf: 'stretch', marginTop: 12, flexDirection: 'row', gap: 9 },
  actionButton: { minHeight: 50, flex: 1, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFE5A3' },
  actionDisabled: { opacity: 0.5 },
  actionText: { fontFamily: fonts.bold, fontSize: 16, color: '#5C4928', includeFontPadding: false },
});
