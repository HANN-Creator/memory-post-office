import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { colors, fonts } from '../theme';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';

type Point = { x: number; y: number };
type Stroke = { id: number; points: Point[] };
type Petal = { cx: number; cy: number; rx: number; ry: number; angle: number };
const guideBox = { x: 125, y: 125, width: 490, height: 800 };
const flowers = [
  { cx: 254, cy: 307, radius: 48, rx: 23, ry: 32, center: 18 },
  { cx: 450, cy: 280, radius: 77, rx: 36, ry: 59, center: 31 },
  { cx: 476, cy: 523, radius: 44, rx: 21, ry: 30, center: 18 },
] as const;
const petals: Petal[] = flowers.flatMap(flower => Array.from({ length: 6 }, (_, index) => {
  const angle = index * 60;
  const radians = (angle - 90) * Math.PI / 180;
  return { cx: flower.cx + Math.cos(radians) * flower.radius, cy: flower.cy + Math.sin(radians) * flower.radius, rx: flower.rx, ry: flower.ry, angle };
}));
const stems = [
  'M 254 331 C 316 451 354 676 360 900',
  'M 451 310 C 404 460 367 673 360 900',
  'M 476 545 C 425 658 387 795 369 900',
  'M 183 455 C 248 500 307 704 360 900',
  'M 183 455 C 212 578 279 799 360 900',
  'M 582 603 C 477 651 403 798 369 900',
  'M 582 603 C 504 738 443 832 369 900',
] as const;

function ellipseSamples(petal: Petal): Point[] {
  const radians = petal.angle * Math.PI / 180;
  return Array.from({ length: 24 }, (_, index) => {
    const t = index / 24 * Math.PI * 2;
    const localX = Math.cos(t) * petal.rx;
    const localY = Math.sin(t) * petal.ry;
    return { x: petal.cx + localX * Math.cos(radians) - localY * Math.sin(radians), y: petal.cy + localX * Math.sin(radians) + localY * Math.cos(radians) };
  });
}
const guidePoints = [
  ...petals.flatMap(ellipseSamples),
  ...flowers.flatMap(flower => Array.from({ length: 20 }, (_, index) => {
    const angle = index / 20 * Math.PI * 2;
    return { x: flower.cx + Math.cos(angle) * flower.center, y: flower.cy + Math.sin(angle) * flower.center };
  })),
  ...Array.from({ length: 80 }, (_, index) => ({ x: 254 + (360 - 254) * index / 79, y: 331 + (900 - 331) * index / 79 })),
  ...Array.from({ length: 80 }, (_, index) => ({ x: 450 + (360 - 450) * index / 79, y: 310 + (900 - 310) * index / 79 })),
  ...Array.from({ length: 60 }, (_, index) => ({ x: 476 + (369 - 476) * index / 59, y: 545 + (900 - 545) * index / 59 })),
];

function distanceToSegment(point: Point, start: Point, end: Point) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const denominator = dx * dx + dy * dy;
  const t = denominator ? Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / denominator)) : 0;
  return Math.hypot(point.x - start.x - dx * t, point.y - start.y - dy * t);
}

function traceCoverage(strokes: readonly Stroke[]) {
  const segments = strokes.flatMap(stroke => stroke.points.slice(1).map((end, index) => [stroke.points[index], end] as const));
  if (!segments.length) return 0;
  return guidePoints.filter(target => segments.some(([start, end]) => distanceToSegment(target, start, end) < 24)).length / guidePoints.length;
}

function pathFor(points: Point[]) {
  return points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
}

export function Attention40Flowers({ disabled = false, onResponseChange }: { disabled?: boolean; onResponseChange: (value: string) => void }) {
  const drawingTouch = useDrawingScrollLock(!disabled);
  const { width } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(0);
  const boardWidth = Math.max(220, Math.min((availableWidth || width - 48) - 24, 520));
  const boardHeight = boardWidth * guideBox.height / guideBox.width;
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const strokesRef = useRef<Stroke[]>([]);
  const active = useRef<Point[] | null>(null);
  const nextId = useRef(1);
  const [coverage, setCoverage] = useState(0);
  const complete = coverage >= 0.55;

  function onLayout(event: LayoutChangeEvent) {
    const measured = event.nativeEvent.layout.width;
    if (Math.abs(measured - availableWidth) > 1) setAvailableWidth(measured);
  }
  function point(event: GestureResponderEvent): Point {
    return { x: guideBox.x + event.nativeEvent.locationX / boardWidth * guideBox.width, y: guideBox.y + event.nativeEvent.locationY / boardHeight * guideBox.height };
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
    const nextCoverage = traceCoverage(strokesRef.current);
    setCoverage(nextCoverage);
    if (nextCoverage >= 0.55) onResponseChange('40번 꽃 점선을 따라 그림을 완성함');
  }
  function clear() {
    active.current = null;
    strokesRef.current = [];
    setStrokes([]);
    setCoverage(0);
    onResponseChange('');
  }

  return <View style={styles.container} onLayout={onLayout}>
    <Text style={styles.heading}>꽃 점선을 따라 그려요</Text>
    <Text style={styles.help}>꽃 세 송이와 잎, 줄기를 손가락으로 천천히 따라 그려 보세요.</Text>
    <Text accessibilityLiveRegion="polite" style={styles.progress}>점선 따라간 부분 {Math.round(coverage * 100)}%</Text>
    <DrawingGestureSurface enabled={!disabled}>
    <View style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled ? 'auto' : 'none', userSelect: 'none' } as ViewStyle]}
      {...drawingTouch}
      accessible accessibilityLabel="점선으로 그린 꽃 세 송이와 줄기, 잎을 손가락으로 따라 그리는 칸"
      onStartShouldSetResponder={() => !disabled} onMoveShouldSetResponder={() => !disabled}
      onResponderTerminationRequest={() => false} onResponderGrant={begin} onResponderMove={move} onResponderRelease={end}
      onResponderTerminate={() => { active.current = null; drawingTouch.onTouchCancel(); }}>
      <Svg width={boardWidth} height={boardHeight} viewBox={`${guideBox.x} ${guideBox.y} ${guideBox.width} ${guideBox.height}`} preserveAspectRatio="none" pointerEvents="none" accessible={false}>
        {petals.map((petal, index) => <Ellipse key={index} cx={petal.cx} cy={petal.cy} rx={petal.rx} ry={petal.ry} rotation={petal.angle} origin={`${petal.cx}, ${petal.cy}`} fill="none" stroke="#777E79" strokeWidth={2.5} strokeDasharray="8 8" />)}
        {flowers.map((flower, index) => <Circle key={index} cx={flower.cx} cy={flower.cy} r={flower.center} fill="#FFFFFF" stroke="#777E79" strokeWidth={2.5} strokeDasharray="8 8" />)}
        {stems.map((stem, index) => <Path key={index} d={stem} fill="none" stroke="#777E79" strokeWidth={2.5} strokeDasharray="9 9" />)}
        {strokes.map(stroke => <Path key={stroke.id} d={pathFor(stroke.points)} fill="none" stroke="#E58662" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />)}
      </Svg>
    </View>
    </DrawingGestureSurface>
    <Text style={styles.feedback}>{complete ? '잘하셨어요! 꽃 그림을 완성했어요.' : '가까운 점선을 여러 번 나누어 따라 그려도 돼요.'}</Text>
    {!disabled && strokes.length > 0 && <Pressable accessibilityRole="button" onPress={clear} style={({ pressed }) => [styles.clear, pressed && styles.pressed]}><Text style={styles.clearText}>다시 그리기</Text></Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  progress: { marginTop: 12, marginBottom: 9, fontFamily: fonts.bold, fontSize: 18, color: '#66845A', includeFontPadding: false },
  board: { alignSelf: 'center', overflow: 'hidden', borderRadius: 18, borderWidth: 2, borderColor: '#DDD6C7', backgroundColor: '#FFFFFF' },
  feedback: { marginTop: 12, fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  clear: { marginTop: 12, minHeight: 53, borderRadius: 15, backgroundColor: '#EDEFE8', alignItems: 'center', justifyContent: 'center' },
  clearText: { fontFamily: fonts.bold, fontSize: 17, color: '#61705C', includeFontPadding: false },
  pressed: { opacity: 0.76 },
});
