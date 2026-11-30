import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';

type Point = { x: number; y: number };
type Stroke = { id: number; points: Point[] };
const rows = [
  { name: '지그재그', left: '🐤', right: '🐔' },
  { name: '물결', left: '🐥', right: '🦆' },
  { name: 'X자 점선', left: '🐘', right: '🐘' },
  { name: '빙글빙글', left: '🐠', right: '🐠' },
  { name: '동그란 산', left: '🧚', right: '🧚' },
  { name: '긴 물결', left: '🧚', right: '🧚' },
  { name: '고리', left: '🐼', right: '🐼' },
  { name: '작은 고리', left: '🦌', right: '🦌' },
] as const;
const boardHeight = 190;
const sourceWidth = 640;
const sourceHeight = 190;
const spiralCount = 6;

function pattern(index: number): Point[] {
  if (index === 4) {
    const arches: Point[] = [];
    for (let arch = 0; arch < 11; arch++) {
      const startX = 100 + arch * 40;
      // The source row has a high arch followed by a small loop at its foot.
      for (let step = 0; step <= 16; step++) {
        const t = step / 16;
        arches.push({ x: startX + t * 44, y: 119 - Math.sin(Math.PI * t) * 55 });
      }
      for (let step = 1; step <= 8; step++) {
        const t = step / 8;
        arches.push({ x: startX + 44 - t * 4 + Math.sin(Math.PI * t) * 5, y: 119 + Math.sin(Math.PI * t) * 15 });
      }
    }
    return arches;
  }
  const result: Point[] = [];
  for (let x = 54; x <= 586; x += 3) {
    const t = (x - 54) / 532;
    let y = 94;
    if (index === 0) y = 94 + (Math.abs(((x - 54) / 27) % 2 - 1) * 2 - 1) * 29;
    if (index === 1) y = 94 + Math.sin(t * Math.PI * 18) * 24;
    if (index === 5) y = 94 + Math.sin(t * Math.PI * 22) * 23;
    if (index === 6) y = 95 + Math.sin(t * Math.PI * 18) * 24;
    if (index === 7) y = 95 + Math.sin(t * Math.PI * 21) * 23;
    result.push({ x, y });
  }
  if (index === 3) {
    const spiral: Point[] = [];
    for (let circle = 0; circle < spiralCount; circle++) {
      const centerX = 132 + circle * 76;
      for (let step = 0; step <= 30; step++) {
        const angle = step / 30 * Math.PI * 2.2;
        const radius = 26 - step / 30 * 16;
        spiral.push({ x: centerX + Math.cos(angle) * radius, y: 94 + Math.sin(angle) * radius });
      }
    }
    return spiral;
  }
  return result;
}
const xGuides: Point[][] = Array.from({ length: 8 }, (_, index) => {
  // Leave room for the elephant illustrations at both ends of the row.
  const startX = 108 + index * 54;
  return [
    Array.from({ length: 16 }, (_, step) => ({ x: startX + step * 3, y: 59 + step * 5 })),
    Array.from({ length: 16 }, (_, step) => ({ x: startX + step * 3, y: 134 - step * 5 })),
  ];
}).flat();
const guides = rows.map((_, index) => index === 2 ? xGuides.flat() : pattern(index));
function pathFor(points: readonly Point[]) {
  return points.map((point, index) => `${index ? 'L' : 'M'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
}
function distanceToSegment(point: Point, start: Point, end: Point) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const fraction = lengthSquared ? Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared)) : 0;
  return Math.hypot(point.x - start.x - fraction * dx, point.y - start.y - fraction * dy);
}
function score(strokes: readonly Stroke[], index: number) {
  const segments = strokes.flatMap(stroke => stroke.points.slice(1).map((end, i) => [stroke.points[i], end] as const));
  const drawnLength = segments.reduce((total, [start, end]) => total + Math.hypot(end.x - start.x, end.y - start.y), 0);
  if (drawnLength < 370) return 0;
  const expected = guides[index].filter((_, i) => i % 2 === 0);
  return expected.filter(point => segments.some(([start, end]) => distanceToSegment(point, start, end) <= 18)).length / expected.length;
}

export function Attention65Tracing({ disabled = false, onResponseChange }: { disabled?: boolean; onResponseChange: (value: string) => void }) {
  const { width } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(0);
  const boardWidth = Math.max(220, Math.min((availableWidth || width - 48) - 24, 520));
  const [rowIndex, setRowIndex] = useState(0);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const strokesRef = useRef<Stroke[]>([]);
  const active = useRef<Point[] | null>(null);
  const nextId = useRef(1);
  const [passed, setPassed] = useState(false);
  const drawingTouch = useDrawingScrollLock(!disabled && !passed);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState('왼쪽 그림에서 오른쪽 그림까지 점선을 따라 그려 보세요.');

  useEffect(() => {
    if (!passed || finished) return;
    const timer = setTimeout(() => {
      if (rowIndex === rows.length - 1) {
        setFinished(true);
        onResponseChange('65번 점선 여덟 줄을 모두 따라 그림');
      } else {
        strokesRef.current = [];
        active.current = null;
        setStrokes([]);
        setFeedback('다음 점선을 따라 그려 보세요.');
        setPassed(false);
        setRowIndex(rowIndex + 1);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [passed, finished, rowIndex, onResponseChange]);

  function onLayout(event: LayoutChangeEvent) {
    const measured = event.nativeEvent.layout.width;
    if (Math.abs(measured - availableWidth) > 1) setAvailableWidth(measured);
  }
  function point(event: GestureResponderEvent): Point {
    return { x: event.nativeEvent.locationX / boardWidth * sourceWidth, y: event.nativeEvent.locationY / boardHeight * sourceHeight };
  }
  function begin(event: GestureResponderEvent) {
    active.current = [point(event)];
    strokesRef.current = [...strokesRef.current, { id: nextId.current++, points: active.current }];
    setStrokes(strokesRef.current);
  }
  function move(event: GestureResponderEvent) {
    if (!active.current) return;
    active.current = [...active.current, point(event)];
    const id = nextId.current - 1;
    strokesRef.current = strokesRef.current.map(stroke => stroke.id === id ? { ...stroke, points: active.current! } : stroke);
    setStrokes(strokesRef.current);
  }
  function end(event: GestureResponderEvent) {
    move(event);
    active.current = null;
    if (score(strokesRef.current, rowIndex) >= 0.72) {
      setPassed(true);
      setFeedback(rowIndex === 7 ? '여덟 줄을 모두 마쳤어요!' : '잘하셨어요! 다음 줄로 넘어갈게요.');
      void playSound('correct');
    } else {
      setFeedback('점선을 조금 더 천천히 따라 그려 보세요. 여러 번 나누어 그려도 돼요.');
    }
  }
  function clear() {
    active.current = null;
    strokesRef.current = [];
    setStrokes([]);
    setFeedback('지웠어요. 다시 천천히 따라 그려 보세요.');
  }

  return <View style={styles.container} onLayout={onLayout}>
    <Text style={styles.progress}>{finished ? '8 / 8 완료' : `${rowIndex + 1} / 8 줄`}</Text>
    <Text style={styles.heading}>{finished ? '점선 여덟 줄을 모두 그렸어요!' : `${rowIndex + 1}번째 · ${rows[rowIndex].name}`}</Text>
    <Text style={styles.help}>왼쪽 그림에서 오른쪽 그림까지 점선을 손가락으로 따라 그려 보세요.</Text>
    {!finished && <>
      <DrawingGestureSurface enabled={!disabled && !passed}>
      <View style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled || passed ? 'auto' : 'none', userSelect: 'none' } as ViewStyle]}
        {...drawingTouch}
        accessible accessibilityLabel={`${rowIndex + 1}번째 ${rows[rowIndex].name} 점선을 따라 그리는 칸`}
        onStartShouldSetResponder={() => !disabled && !passed} onMoveShouldSetResponder={() => !disabled && !passed}
        onResponderTerminationRequest={() => false} onResponderGrant={begin} onResponderMove={move} onResponderRelease={end}
        onResponderTerminate={() => { active.current = null; drawingTouch.onTouchCancel(); }}>
        <Svg width={boardWidth} height={boardHeight} viewBox="0 0 640 190" preserveAspectRatio="none" style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
          {rowIndex === 2 ? xGuides.map((guide, index) => <Path key={index} d={pathFor(guide)} fill="none" stroke="#929994" strokeWidth={2.5} strokeDasharray="8 7" strokeLinecap="round" />)
            : rowIndex === 3 ? Array.from({ length: spiralCount }, (_, index) => <Path key={index} d={pathFor(guides[3].slice(index * 31, (index + 1) * 31))} fill="none" stroke="#929994" strokeWidth={2.5} strokeDasharray="8 7" strokeLinecap="round" />)
              : <Path d={pathFor(pattern(rowIndex))} fill="none" stroke="#929994" strokeWidth={2.5} strokeDasharray="8 7" strokeLinecap="round" />}
          {strokes.map(stroke => <Path key={stroke.id} d={pathFor(stroke.points)} fill="none" stroke="#EA8261" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />)}
        </Svg>
        <View pointerEvents="none" style={styles.leftIcon}><Text style={styles.icon}>{rows[rowIndex].left}</Text></View>
        <View pointerEvents="none" style={styles.rightIcon}><Text style={styles.icon}>{rows[rowIndex].right}</Text></View>
      </View>
      </DrawingGestureSurface>
      <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>
      {!disabled && !passed && <Pressable accessibilityRole="button" onPress={clear} style={({ pressed }) => [styles.clear, pressed && styles.pressed]}><Text style={styles.clearText}>현재 줄 다시 그리기</Text></Pressable>}
    </>}
  </View>;
}

const styles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  progress: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 14, backgroundColor: '#FFE49B', fontFamily: fonts.bold, fontSize: 20, color: '#695627', includeFontPadding: false },
  heading: { marginTop: 13, fontFamily: fonts.bold, fontSize: 25, lineHeight: 37, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 4, fontFamily: fonts.regular, fontSize: 20, lineHeight: 32, color: colors.body, includeFontPadding: false },
  board: { alignSelf: 'center', marginTop: 18, overflow: 'hidden', borderRadius: 22, borderWidth: 2, borderColor: '#E2D6B8', backgroundColor: '#FFFFFF' },
  leftIcon: { position: 'absolute', top: 55, left: 1 },
  rightIcon: { position: 'absolute', top: 55, right: 1 },
  icon: { fontSize: 37, lineHeight: 52 },
  feedback: { minHeight: 54, marginTop: 16, fontFamily: fonts.medium, fontSize: 20, lineHeight: 32, color: colors.body, includeFontPadding: false },
  clear: { minHeight: 56, borderRadius: 17, backgroundColor: '#EDEFE8', alignItems: 'center', justifyContent: 'center' },
  clearText: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27, color: '#61705C', includeFontPadding: false },
  pressed: { opacity: 0.75 },
});
