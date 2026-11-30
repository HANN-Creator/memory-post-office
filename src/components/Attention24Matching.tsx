import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';
import { useQuestionDetail } from './QuestionAudio';
import type { FruitEquationMatch } from '../data/practiceRounds';

type Point = { x: number; y: number };
type Match = { left: number; right: number };

const equations = [
  { text: '1 + 2', answer: 3 },
  { text: '2 + 3', answer: 5 },
  { text: '3 + 4', answer: 7 },
  { text: '4 + 5', answer: 9 },
  { text: '5 + 1', answer: 6 },
] as const;
const mangoNumbers = [6, 9, 7, 5, 3] as const;
const lineColors = ['#D97768', '#6D9AAB', '#72945B', '#A479A6', '#CC963D'] as const;
const rowCenters = [55, 159, 263, 367, 471] as const;
const boardHeight = 530;

function Mango({ number, compact }: { number: number; compact: boolean }) {
  return <Svg width={compact ? 66 : 74} height={86} viewBox="0 0 80 92" accessible={false}>
    <Path d="M43 12c-18-7-31 5-30 23 1 13-5 18-8 30-4 18 10 27 29 25 21-2 36-18 39-41 3-21-10-33-30-37Z" fill="#EA8738" stroke="#75432D" strokeWidth={2.5} />
    <Path d="M15 57c-5 15 2 27 18 26 13-1 24-8 30-19-12 9-28 13-48-7Z" fill="#D87434" />
    <Path d="M22 24c6-9 14-9 20-7" fill="none" stroke="#FFF1CD" strokeWidth={3.5} strokeLinecap="round" />
    <Path d="M47 15c8-15 23-12 30 5-11 3-22 1-30-5Z" fill="#71B367" stroke="#3D774B" strokeWidth={2} />
    <Path d="M47 15c2-8 8-12 13-13" fill="none" stroke="#4B7650" strokeWidth={2} strokeLinecap="round" />
    <Path d="M49 15c9 1 18 4 27 5" fill="none" stroke="#4B8B53" strokeWidth={1.5} />
    <SvgText x={41} y={58} fill="#FFFFFF" stroke="#6B3D2A" strokeWidth={0.9} fontSize={29} fontWeight="700" textAnchor="middle">{number}</SvgText>
  </Svg>;
}

export function Attention24Matching({ disabled = false, onResponseChange, round }: { disabled?: boolean; onResponseChange: (value: string) => void; round?: FruitEquationMatch }) {
  const { contentWidth, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const [availableWidth, setAvailableWidth] = useState(0);
  const boardWidth = fitActivityBoard(Math.min(availableWidth || contentWidth, contentWidth), tablet ? 720 : 520, 26);
  const compact = boardWidth < 320;
  const equationWidth = compact ? 96 : 112;
  const leftDotX = equationWidth + 17;
  const rightDotX = boardWidth - (compact ? 77 : 88);
  const shownEquations = round?.equations ?? equations;
  const shownMangoNumbers = round?.fruitNumbers ?? mangoNumbers;
  const [matches, setMatches] = useState<Match[]>([]);
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  useQuestionDetail('계산한 답과 같은 숫자의 망고까지 선을 이으세요.');
  const [preview, setPreview] = useState<{ left: number; to: Point } | null>(null);
  const [feedback, setFeedback] = useState('왼쪽 식에서 오른쪽 망고까지 선을 이으세요.');
  const activeLeft = useRef<number | null>(null);
  const tappedRight = useRef<number | null>(null);
  const complete = matches.length === shownEquations.length;
  const drawingTouch = useDrawingScrollLock(!disabled && !complete);

  function onLayout(event: LayoutChangeEvent) {
    const measured = event.nativeEvent.layout.width;
    if (Math.abs(measured - availableWidth) > 1) setAvailableWidth(measured);
  }

  function point(event: GestureResponderEvent): Point {
    return { x: Math.max(0, Math.min(boardWidth, event.nativeEvent.locationX)), y: Math.max(0, Math.min(boardHeight, event.nativeEvent.locationY)) };
  }

  function rowAt(y: number) {
    const index = rowCenters.findIndex(center => Math.abs(center - y) <= 43);
    return index < 0 ? null : index;
  }

  function tryMatch(left: number, right: number) {
    if (matches.some(match => match.left === left)) return;
    if (matches.some(match => match.right === right)) {
      setFeedback('이미 연결한 망고예요. 다른 망고를 골라보세요.');
      return;
    }
    if (shownEquations[left].answer !== shownMangoNumbers[right]) {
      setFeedback(`${shownEquations[left].text}의 답을 다시 생각해 보세요.`);
      setSelectedLeft(left);
      return;
    }
    const next = [...matches, { left, right }];
    setMatches(next);
    setSelectedLeft(null);
    setFeedback(next.length === shownEquations.length ? '다섯 쌍을 모두 바르게 이었어요!' : '맞았어요! 다음 식도 이어보세요.');
    if (next.length === shownEquations.length) onResponseChange(shownEquations.map(item => `${item.text}=${item.answer}`).join(', '));
    void playSound('correct');
  }

  function begin(event: GestureResponderEvent) {
    const current = point(event);
    const rowIndex = rowAt(current.y);
    if (rowIndex === null) return;
    if (current.x <= leftDotX + 9) {
      if (matches.some(match => match.left === rowIndex)) return;
      activeLeft.current = rowIndex;
      setSelectedLeft(rowIndex);
      setPreview({ left: rowIndex, to: current });
      setFeedback('오른쪽에서 답이 적힌 망고까지 이어보세요.');
    } else if (current.x >= rightDotX - 9 && selectedLeft !== null) {
      tappedRight.current = rowIndex;
    }
  }

  function move(event: GestureResponderEvent) {
    if (activeLeft.current !== null) setPreview({ left: activeLeft.current, to: point(event) });
  }

  function end(event: GestureResponderEvent) {
    const current = point(event);
    if (activeLeft.current !== null) {
      const left = activeLeft.current;
      const right = current.x >= rightDotX - 9 ? rowAt(current.y) : null;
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
    <Text style={styles.help}>식을 터치해 망고까지 끌거나, 식과 망고를 차례로 눌러도 돼요.</Text>
    <Text accessibilityLiveRegion="polite" style={styles.progress}>{matches.length} / {shownEquations.length}쌍 연결했어요</Text>
    <DrawingGestureSurface enabled={!disabled && !complete}>
    <View style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled || complete ? 'auto' : 'none', userSelect: 'none' } as ViewStyle]}
      {...drawingTouch}
      accessible accessibilityLabel="덧셈 다섯 개를 같은 수가 적힌 망고와 연결하는 활동판"
      onStartShouldSetResponder={() => !disabled && !complete}
      onMoveShouldSetResponder={() => !disabled && !complete}
      onResponderTerminationRequest={() => false}
      onResponderGrant={begin} onResponderMove={move} onResponderRelease={end}
      onResponderTerminate={() => { activeLeft.current = null; tappedRight.current = null; setPreview(null); drawingTouch.onTouchCancel(); }}>
      <Svg width={boardWidth} height={boardHeight} style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
        {matches.map(match => <Line key={match.left} x1={leftDotX} y1={rowCenters[match.left]} x2={rightDotX} y2={rowCenters[match.right]} stroke={lineColors[match.left]} strokeWidth={5} strokeLinecap="round" />)}
        {preview && <Line x1={leftDotX} y1={rowCenters[preview.left]} x2={preview.to.x} y2={preview.to.y} stroke="#D89656" strokeWidth={4} strokeDasharray="9 6" strokeLinecap="round" />}
        {rowCenters.map((center, index) => <Circle key={`left-${index}`} cx={leftDotX} cy={center} r={5} fill={matches.some(match => match.left === index) ? lineColors[index] : '#3E3935'} />)}
        {rowCenters.map((center, index) => <Circle key={`right-${index}`} cx={rightDotX} cy={center} r={5} fill={matches.some(match => match.right === index) ? '#5A8E60' : '#3E3935'} />)}
      </Svg>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {shownEquations.map((equation, index) => <View key={equation.text} style={[styles.equation, { top: rowCenters[index] - 31, width: equationWidth }, selectedLeft === index && styles.selected, matches.some(match => match.left === index) && styles.matched]}>
          <Text style={[styles.equationText, (compact || equation.text.length > 5) && styles.compactEquationText]}>{equation.text}</Text>
        </View>)}
        {shownMangoNumbers.map((number, index) => <View key={`${number}-${index}`} style={[styles.mango, { top: rowCenters[index] - 43, width: compact ? 66 : 74 }]}><Mango number={number} compact={compact} /></View>)}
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
  equation: { position: 'absolute', left: 6, height: 62, borderRadius: 17, backgroundColor: '#F4B9C3', borderWidth: 2, borderColor: '#E5909D', alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: '#FFE19A', borderColor: '#D6A84A' },
  matched: { backgroundColor: '#E7F1DF', borderColor: '#9EBA8D' },
  equationText: { fontFamily: fonts.bold, fontSize: 27, lineHeight: 36, color: '#332E2B', includeFontPadding: false },
  compactEquationText: { fontSize: 23, lineHeight: 32 },
  mango: { position: 'absolute', right: 1, height: 86, alignItems: 'center', justifyContent: 'center' },
  feedback: { minHeight: 52, marginTop: 14, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.body, includeFontPadding: false },
  complete: { color: '#397254' },
  reset: { minHeight: 54, borderRadius: 16, backgroundColor: '#EDEFE8', alignItems: 'center', justifyContent: 'center' },
  resetText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: '#61705C', includeFontPadding: false },
  pressed: { opacity: 0.76 },
});
