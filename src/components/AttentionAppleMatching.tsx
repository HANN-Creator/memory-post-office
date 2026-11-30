import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import Svg, { Circle, Line } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { AttentionFruitIcon } from './Attention39FruitCount';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';
import { useQuestionDetail } from './QuestionAudio';
import type { FruitEquationMatch } from '../data/practiceRounds';

type Variant = '45' | '50';
type Point = { x: number; y: number };
type Match = { left: number; right: number };
const source = {
  '45': { equations: [{ text: '19 + 10', answer: 29 }, { text: '17 + 10', answer: 27 }, { text: '15 + 10', answer: 25 }, { text: '18 + 10', answer: 28 }, { text: '16 + 10', answer: 26 }], apples: [25, 26, 28, 27, 29], tone: 'red' as const },
  '50': { equations: [{ text: '35 − 20', answer: 15 }, { text: '38 − 10', answer: 28 }, { text: '32 − 10', answer: 22 }, { text: '34 − 10', answer: 24 }, { text: '37 − 20', answer: 17 }], apples: [24, 17, 28, 22, 15], tone: 'green' as const },
};
const rowCenters = [57, 164, 271, 378, 485] as const;
const boardHeight = 542;
const lineColors = ['#D97768', '#6D9AAB', '#72945B', '#A479A6', '#CC963D'] as const;

export function AttentionAppleMatching({ variant, disabled = false, onResponseChange, round }: { variant: Variant; disabled?: boolean; onResponseChange: (value: string) => void; round?: FruitEquationMatch }) {
  const { contentWidth, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const [availableWidth, setAvailableWidth] = useState(0);
  const boardWidth = fitActivityBoard(Math.min(availableWidth || contentWidth, contentWidth), tablet ? 720 : 520, 26);
  const compact = boardWidth < 320;
  const equationWidth = compact ? 113 : 143;
  const leftDotX = equationWidth + 16;
  const rightDotX = boardWidth - 82;
  const original = source[variant];
  const config = round ? { equations: round.equations, apples: round.fruitNumbers, tone: original.tone } : original;
  useQuestionDetail('계산한 답과 같은 숫자의 사과까지 선을 이으세요.');
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [preview, setPreview] = useState<{ left: number; to: Point } | null>(null);
  const [feedback, setFeedback] = useState('왼쪽 식을 오른쪽 사과의 답과 이어 보세요.');
  const activeLeft = useRef<number | null>(null);
  const tappedRight = useRef<number | null>(null);
  const complete = matches.length === 5;
  const drawingTouch = useDrawingScrollLock(!disabled && !complete);

  function onLayout(event: LayoutChangeEvent) {
    const measured = event.nativeEvent.layout.width;
    if (Math.abs(measured - availableWidth) > 1) setAvailableWidth(measured);
  }
  function point(event: GestureResponderEvent): Point {
    return { x: Math.max(0, Math.min(boardWidth, event.nativeEvent.locationX)), y: Math.max(0, Math.min(boardHeight, event.nativeEvent.locationY)) };
  }
  function rowAt(y: number) {
    const row = rowCenters.findIndex(center => Math.abs(center - y) <= 43);
    return row < 0 ? null : row;
  }
  function tryMatch(left: number, right: number) {
    if (matches.some(match => match.left === left)) return;
    if (matches.some(match => match.right === right)) {
      setFeedback('이미 연결한 사과예요. 다른 사과를 골라보세요.');
      return;
    }
    if (config.equations[left].answer !== config.apples[right]) {
      setFeedback(`${config.equations[left].text}의 답을 다시 생각해 보세요.`);
      setSelectedLeft(left);
      return;
    }
    const next = [...matches, { left, right }];
    setMatches(next);
    setSelectedLeft(null);
    setFeedback(next.length === 5 ? '다섯 쌍을 모두 바르게 이었어요!' : '맞았어요! 다음 식도 이어보세요.');
    if (next.length === 5) onResponseChange(config.equations.map(item => `${item.text}=${item.answer}`).join(', '));
    void playSound('correct');
  }
  function begin(event: GestureResponderEvent) {
    const current = point(event);
    const row = rowAt(current.y);
    if (row === null) return;
    if (current.x <= leftDotX + 10) {
      if (matches.some(match => match.left === row)) return;
      activeLeft.current = row;
      setSelectedLeft(row);
      setPreview({ left: row, to: current });
      setFeedback('같은 답이 적힌 사과까지 이어 보세요.');
    } else if (current.x >= rightDotX - 10 && selectedLeft !== null) {
      tappedRight.current = row;
    }
  }
  function move(event: GestureResponderEvent) {
    if (activeLeft.current !== null) setPreview({ left: activeLeft.current, to: point(event) });
  }
  function end(event: GestureResponderEvent) {
    const current = point(event);
    if (activeLeft.current !== null) {
      const left = activeLeft.current;
      const right = current.x >= rightDotX - 10 ? rowAt(current.y) : null;
      if (right !== null) tryMatch(left, right);
      activeLeft.current = null;
      setPreview(null);
    } else if (tappedRight.current !== null && selectedLeft !== null) {
      tryMatch(selectedLeft, tappedRight.current);
    }
    tappedRight.current = null;
  }
  function reset() {
    activeLeft.current = null;
    tappedRight.current = null;
    setPreview(null);
    setSelectedLeft(null);
    setMatches([]);
    setFeedback('처음부터 다시 이어보세요.');
    onResponseChange('');
  }

  return <View style={styles.container} onLayout={onLayout}>
    <Text style={styles.heading}>같은 수끼리 선을 이어보세요</Text>
    <Text style={styles.help}>식을 끌어서 사과에 연결하거나, 식과 사과를 차례로 눌러도 돼요.</Text>
    <Text accessibilityLiveRegion="polite" style={styles.progress}>{matches.length} / 5쌍 연결했어요</Text>
    <DrawingGestureSurface enabled={!disabled && !complete}>
    <View style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled || complete ? 'auto' : 'none', userSelect: 'none' } as ViewStyle]}
      {...drawingTouch}
      accessible accessibilityLabel="계산식 다섯 개를 같은 답의 사과와 연결하는 활동판"
      onStartShouldSetResponder={() => !disabled && !complete}
      onMoveShouldSetResponder={() => !disabled && !complete}
      onResponderTerminationRequest={() => false}
      onResponderGrant={begin} onResponderMove={move} onResponderRelease={end}
      onResponderTerminate={() => { activeLeft.current = null; tappedRight.current = null; setPreview(null); drawingTouch.onTouchCancel(); }}>
      <Svg width={boardWidth} height={boardHeight} style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
        {matches.map(match => <Line key={match.left} x1={leftDotX} y1={rowCenters[match.left]} x2={rightDotX} y2={rowCenters[match.right]} stroke={lineColors[match.left]} strokeWidth={5} strokeLinecap="round" />)}
        {preview && <Line x1={leftDotX} y1={rowCenters[preview.left]} x2={preview.to.x} y2={preview.to.y} stroke="#D89656" strokeWidth={4} strokeDasharray="9 6" strokeLinecap="round" />}
        {rowCenters.map((center, index) => <Circle key={`l-${index}`} cx={leftDotX} cy={center} r={5} fill={matches.some(match => match.left === index) ? lineColors[index] : '#3E3935'} />)}
        {rowCenters.map((center, index) => <Circle key={`r-${index}`} cx={rightDotX} cy={center} r={5} fill={matches.some(match => match.right === index) ? '#5A8E60' : '#3E3935'} />)}
      </Svg>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {config.equations.map((item, index) => <View key={index} style={[styles.equation, variant === '50' && styles.subtraction, { top: rowCenters[index] - 31, width: equationWidth }, selectedLeft === index && styles.selected, matches.some(match => match.left === index) && styles.matched]}>
          <Text style={[styles.equationText, compact && styles.compactEquation]}>{item.text}</Text>
        </View>)}
        {config.apples.map((number, index) => <View key={index} style={[styles.apple, { top: rowCenters[index] - 39 }]}>
          <AttentionFruitIcon kind="apple" tone={config.tone} size={76} />
          <Text style={styles.appleNumber}>{number}</Text>
        </View>)}
      </View>
    </View>
    </DrawingGestureSurface>
    <Text accessibilityLiveRegion="polite" style={[styles.feedback, complete && styles.complete]}>{feedback}</Text>
    {!disabled && matches.length > 0 && <Pressable accessibilityRole="button" onPress={reset} style={({ pressed }) => [styles.reset, pressed && styles.pressed]}><Text style={styles.resetText}>연결 다시 하기</Text></Pressable>}
  </View>;
}

const baseStyles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  progress: { marginTop: 11, marginBottom: 6, fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#6A815C', includeFontPadding: false },
  board: { alignSelf: 'center', overflow: 'hidden', borderRadius: 22, borderWidth: 2, borderColor: '#E5D8B7', backgroundColor: '#FFFFFF' },
  equation: { position: 'absolute', left: 5, height: 62, borderRadius: 15, backgroundColor: '#F4B9C3', borderWidth: 2, borderColor: '#E5909D', alignItems: 'center', justifyContent: 'center' },
  subtraction: { backgroundColor: '#D2EFF3', borderColor: '#76B8C5' },
  selected: { backgroundColor: '#FFE19A', borderColor: '#D6A84A' },
  matched: { backgroundColor: '#E7F1DF', borderColor: '#9EBA8D' },
  equationText: { fontFamily: fonts.bold, fontSize: 25, lineHeight: 36, color: '#332E2B', includeFontPadding: false },
  compactEquation: { fontSize: 21, lineHeight: 31 },
  apple: { position: 'absolute', right: 0, width: 76, height: 76, alignItems: 'center', justifyContent: 'center' },
  appleNumber: { position: 'absolute', top: 27, fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, color: '#FFFFFF', textShadowColor: '#562F2F', textShadowRadius: 2, includeFontPadding: false },
  feedback: { minHeight: 52, marginTop: 14, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.body, includeFontPadding: false },
  complete: { color: '#397254' },
  reset: { minHeight: 54, borderRadius: 16, backgroundColor: '#EDEFE8', alignItems: 'center', justifyContent: 'center' },
  resetText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: '#61705C', includeFontPadding: false },
  pressed: { opacity: 0.76 },
});
