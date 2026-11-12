import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';
import vectorGuides from '../data/attention21VectorGuides.json';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { Attention21Icon, type Attention21IconKind } from './Attention21Icon';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';

type Point = { x: number; y: number };
type Stroke = { id: number; points: Point[] };
type Row = { name: string; kind: Attention21IconKind; leftLabel: string; rightLabel: string; leftTone?: 'blue' | 'pink'; rightTone?: 'blue' | 'pink' };

const rows: readonly Row[] = [
  { name: '네모 계단', kind: 'duck', leftLabel: '아기 오리', rightLabel: '오리' },
  { name: '둥근 산', kind: 'panda', leftLabel: '아기 판다', rightLabel: '판다' },
  { name: '세모 산', kind: 'rabbit', leftLabel: '아기 토끼', rightLabel: '토끼' },
  { name: '엇갈린 선', kind: 'penguin', leftLabel: '아기 펭귄', rightLabel: '펭귄' },
  { name: '네모 칸', kind: 'fairy', leftLabel: '파란 옷 요정', rightLabel: '분홍 옷 요정', leftTone: 'blue' },
  { name: '동그라미', kind: 'fairy', leftLabel: '분홍 옷 요정', rightLabel: '왕관 쓴 요정' },
  { name: '곧은 선', kind: 'elephant', leftLabel: '아기 코끼리', rightLabel: '코끼리' },
  { name: '둥근 고리', kind: 'deer', leftLabel: '아기 사슴', rightLabel: '사슴' },
];

const boardHeight = 260;
const guideTop = 60;
const guideHeight = 140;
const guideMargin = 49;
const sectionCounts = [10, 12, 9, 9, 8, 10, 10, 9] as const;
const sourceGuideWidth = 640;
const sourceGuideHeight = 80;
const vectorSamples = vectorGuides.map(segments => segments.flatMap(([x1, y1, x2, y2]) => {
  const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 3));
  return Array.from({ length: steps + 1 }, (_, index) => {
    const fraction = index / steps;
    return [x1 + (x2 - x1) * fraction, y1 + (y2 - y1) * fraction] as const;
  });
}));

function VectorGuide({ rowIndex, width }: { rowIndex: number; width: number }) {
  return <Svg width={width} height={guideHeight} viewBox={`0 0 ${sourceGuideWidth} ${sourceGuideHeight}`} preserveAspectRatio="none" accessible={false}>
    {vectorGuides[rowIndex].map(([x1, y1, x2, y2, strokeWidth], index) =>
      <Line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#79817E" strokeWidth={strokeWidth} strokeLinecap="round" vectorEffect="non-scaling-stroke" />)}
  </Svg>;
}

function pathFor(points: readonly Point[]) {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y} l 0.1 0.1`;
  return `M ${points.map(point => `${point.x} ${point.y}`).join(' L ')}`;
}

function distanceToSegment(point: Point, start: Point, end: Point) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const fraction = lengthSquared === 0 ? 0 : Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared));
  return Math.hypot(point.x - start.x - fraction * dx, point.y - start.y - fraction * dy);
}

function traceScore(strokes: readonly Stroke[], rowIndex: number, boardWidth: number) {
  const guideWidth = boardWidth - guideMargin * 2;
  const expected: Point[] = vectorSamples[rowIndex].map(([x, y]) => ({ x: guideMargin + x / sourceGuideWidth * guideWidth, y: guideTop + y / sourceGuideHeight * guideHeight }));
  const segments = strokes.flatMap(stroke => stroke.points.slice(1).map((end, index) => [stroke.points[index], end] as const));
  const drawnLength = segments.reduce((sum, [start, end]) => sum + Math.hypot(end.x - start.x, end.y - start.y), 0);
  if (segments.length === 0 || drawnLength < guideWidth * 0.65) return { coverage: 0, accuracy: 0, completeSections: 0, enoughLength: false };

  // The source dots have gaps. A generous touch radius lets a slow finger stroke follow them naturally.
  const tolerance = 16;
  const sections = Array.from({ length: sectionCounts[rowIndex] }, () => ({ total: 0, covered: 0 }));
  let covered = 0;
  expected.forEach(point => {
    const sectionIndex = Math.min(sections.length - 1, Math.floor((point.x - guideMargin) / guideWidth * sections.length));
    sections[sectionIndex].total += 1;
    if (segments.some(([start, end]) => distanceToSegment(point, start, end) <= tolerance)) {
      covered += 1;
      sections[sectionIndex].covered += 1;
    }
  });
  const completeSections = sections.filter(section => section.total > 0 && section.covered / section.total >= 0.67).length;
  const drawnPoints = strokes.flatMap(stroke => stroke.points.filter((_, index) => index % 2 === 0));
  const nearby = drawnPoints.filter(point => expected.some(target => Math.hypot(point.x - target.x, point.y - target.y) <= tolerance + 5)).length;
  return { coverage: covered / expected.length, accuracy: nearby / Math.max(1, drawnPoints.length), completeSections, enoughLength: true };
}

export function Attention21Tracing({ disabled = false, onResponseChange }: { disabled?: boolean; onResponseChange: (value: string) => void }) {
  const { width } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(0);
  const boardWidth = Math.max(220, Math.min((availableWidth || width - 48) - 24, 520));
  const [rowIndex, setRowIndex] = useState(0);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const strokesRef = useRef<Stroke[]>([]);
  const active = useRef<Point[] | null>(null);
  const nextId = useRef(1);
  const [feedback, setFeedback] = useState('');
  const [passed, setPassed] = useState(false);
  const drawingTouch = useDrawingScrollLock(!disabled && !passed);
  const [finished, setFinished] = useState(false);
  const row = rows[rowIndex];

  useEffect(() => {
    if (!passed || finished) return;
    const timer = setTimeout(() => {
      if (rowIndex === rows.length - 1) {
        setFinished(true);
        onResponseChange('점선 8줄을 모두 따라 그렸어요.');
      } else {
        strokesRef.current = [];
        active.current = null;
        setStrokes([]);
        setFeedback('');
        setPassed(false);
        setRowIndex(rowIndex + 1);
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [passed, finished, rowIndex, onResponseChange]);

  function onLayout(event: LayoutChangeEvent) {
    const measured = event.nativeEvent.layout.width;
    if (Math.abs(measured - availableWidth) > 1) setAvailableWidth(measured);
  }

  function point(event: GestureResponderEvent): Point {
    return { x: Math.max(0, Math.min(boardWidth, event.nativeEvent.locationX)), y: Math.max(0, Math.min(boardHeight, event.nativeEvent.locationY)) };
  }

  function begin(event: GestureResponderEvent) {
    active.current = [point(event)];
    strokesRef.current = [...strokesRef.current, { id: nextId.current++, points: active.current }];
    setStrokes(strokesRef.current);
    setFeedback('');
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
    const score = traceScore(strokesRef.current, rowIndex, boardWidth);
    if (score.coverage >= 0.82 && score.accuracy >= 0.62 && score.completeSections >= sectionCounts[rowIndex] - 1) {
      setPassed(true);
      setFeedback(rowIndex === rows.length - 1 ? '잘하셨어요! 여덟 줄을 모두 마쳤어요.' : '잘하셨어요! 다음 줄로 넘어갈게요.');
      void playSound('correct');
    } else if (!score.enoughLength) {
      setFeedback('왼쪽 그림부터 오른쪽 그림까지 점선을 따라 그려 보세요.');
    } else if (score.accuracy < 0.62) {
      setFeedback('점선 가까이에서 천천히 그려 보세요. 필요하면 다시 그리기를 눌러주세요.');
    } else {
      setFeedback('조금 남았어요. 점선을 끝까지 더 따라 그려 보세요.');
    }
  }

  function clear() {
    active.current = null;
    strokesRef.current = [];
    setStrokes([]);
    setFeedback('지웠어요. 다시 천천히 따라 그려 보세요.');
  }

  return <View style={styles.container} onLayout={onLayout}>
    <Text style={styles.progress}>{finished ? '8 / 8 완료' : `${rowIndex + 1} / ${rows.length} 줄`}</Text>
    <Text style={styles.heading}>{finished ? '모든 점선을 따라 그렸어요!' : `${rowIndex + 1}번째 · ${row.name}`}</Text>
    <Text style={styles.help}>{finished ? '아래 버튼을 눌러 활동을 기록해 주세요.' : '왼쪽 그림에서 오른쪽 그림까지 점선을 손가락으로 따라 그려 보세요.'}</Text>
    {!finished && <>
      <DrawingGestureSurface enabled={!disabled && !passed}>
      <View style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled || passed ? 'auto' : 'none' } as ViewStyle]}
        {...drawingTouch}
        accessible accessibilityLabel={`${rowIndex + 1}번째 ${row.name}. ${row.leftLabel}에서 ${row.rightLabel}까지 점선을 따라 그리는 칸`}
        onStartShouldSetResponder={() => !disabled && !passed}
        onMoveShouldSetResponder={() => !disabled && !passed}
        onResponderTerminationRequest={() => false}
        onResponderGrant={begin} onResponderMove={move} onResponderRelease={end}
        onResponderTerminate={() => { active.current = null; drawingTouch.onTouchCancel(); }}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View style={[styles.guide, { left: guideMargin, width: boardWidth - guideMargin * 2 }]}><VectorGuide rowIndex={rowIndex} width={boardWidth - guideMargin * 2} /></View>
          <View style={[styles.icon, styles.leftIcon]}><Attention21Icon kind={row.kind} small tone={row.leftTone} /></View>
          <View style={[styles.icon, styles.rightIcon]}><Attention21Icon kind={row.kind} tone={row.rightTone} /></View>
        </View>
        <Svg width={boardWidth} height={boardHeight} style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
          {strokes.map(stroke => <Path key={stroke.id} d={pathFor(stroke.points)} fill="none" stroke="#EA8261" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />)}
        </Svg>
      </View>
      </DrawingGestureSurface>
      <Text accessibilityLiveRegion="polite" style={[styles.feedback, passed && styles.success]}>{feedback || '점선을 천천히 따라 그려 보세요.'}</Text>
      {!disabled && !passed && <Pressable accessibilityRole="button" accessibilityLabel="현재 줄 다시 그리기" onPress={clear} style={({ pressed }) => [styles.clear, pressed && styles.pressed]}><Text style={styles.clearText}>다시 그리기</Text></Pressable>}
    </>}
  </View>;
}

const styles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  progress: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 5, borderRadius: 14, backgroundColor: '#FFE49B', fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: '#695627', includeFontPadding: false },
  heading: { marginTop: 13, fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 4, fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.body, includeFontPadding: false },
  board: { alignSelf: 'center', marginTop: 20, overflow: 'hidden', borderRadius: 22, borderWidth: 2, borderColor: '#E2D6B8', backgroundColor: '#FFFFFF' },
  guide: { position: 'absolute', top: guideTop, height: guideHeight },
  icon: { position: 'absolute', top: 91, width: 42, height: 78 },
  leftIcon: { left: 3 },
  rightIcon: { right: 3 },
  feedback: { minHeight: 54, marginTop: 16, fontFamily: fonts.medium, fontSize: 17, lineHeight: 27, color: colors.body, includeFontPadding: false },
  success: { color: '#397254' },
  clear: { minHeight: 56, borderRadius: 17, backgroundColor: '#EDEFE8', alignItems: 'center', justifyContent: 'center' },
  clearText: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27, color: '#61705C', includeFontPadding: false },
  pressed: { opacity: 0.75 },
});
