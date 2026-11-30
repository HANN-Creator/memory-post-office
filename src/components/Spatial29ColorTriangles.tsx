import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type ViewStyle } from 'react-native';
import Svg, { ClipPath, Defs, Path } from 'react-native-svg';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';

type ColorId = 'orange' | 'yellow' | 'red' | 'blue' | 'green';
type Point = readonly [number, number];
type Stroke = { paths: Point[][]; length: number };
type Feedback = { correct: boolean; message: string };

const boardWidthUnits = 350;
const boardHeightUnits = 420;
const fillDistance = 95;
const palette: { id: ColorId; name: string; fill: string; text: string }[] = [
  { id: 'orange', name: '주황', fill: '#E59A3B', text: '#2E281A' },
  { id: 'yellow', name: '노랑', fill: '#EAEE2A', text: '#2E281A' },
  { id: 'red', name: '빨강', fill: '#EF252F', text: '#FFFFFF' },
  { id: 'blue', name: '파랑', fill: '#4567B0', text: '#FFFFFF' },
  { id: 'green', name: '초록', fill: '#73C838', text: '#20331B' },
];

// The same eleven vertices and ten triangular faces as the original worksheet.
const A: Point = [71, 89], B: Point = [175, 122], C: Point = [279, 89];
const D: Point = [71, 199], E: Point = [175, 231], F: Point = [279, 199];
const G: Point = [8, 287], H: Point = [111, 320], I: Point = [239, 320];
const J: Point = [343, 287], K: Point = [175, 408];
const regions: { points: Point[]; color: ColorId }[] = [
  { points: [A, B, D], color: 'orange' },
  { points: [B, C, F], color: 'yellow' },
  { points: [D, B, E], color: 'red' },
  { points: [B, F, E], color: 'orange' },
  { points: [G, D, H], color: 'red' },
  { points: [D, E, H], color: 'blue' },
  { points: [E, F, I], color: 'yellow' },
  { points: [H, E, I], color: 'green' },
  { points: [F, J, I], color: 'green' },
  { points: [H, I, K], color: 'blue' },
];
const polygonPath = (points: Point[]) => `M ${points.map(([x, y]) => `${x} ${y}`).join(' L ')} Z`;
const pathOf = (points: Point[]) => `M ${points.map(([x, y]) => `${x} ${y}`).join(' L ')}`;

function inside(point: Point, polygon: Point[]) {
  let contained = false;
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const [x1, y1] = polygon[index];
    const [x2, y2] = polygon[previous];
    if ((y1 > point[1]) !== (y2 > point[1]) && point[0] < ((x2 - x1) * (point[1] - y1)) / (y2 - y1) + x1) contained = !contained;
  }
  return contained;
}

function Pattern({ filled, partial, wrong }: {
  filled: (ColorId | null)[];
  partial?: Record<number, Stroke>;
  wrong?: number | null;
}) {
  return <Svg width="100%" height="100%" viewBox={`0 0 ${boardWidthUnits} ${boardHeightUnits}`} accessible={false}>
    <Defs>{regions.map((region, index) => <ClipPath key={index} id={`spatial-29-face-${index}`}><Path d={polygonPath(region.points)} /></ClipPath>)}</Defs>
    {regions.map((region, index) => <Path key={`fill-${index}`} d={polygonPath(region.points)} fill={filled[index] ? palette.find(color => color.id === filled[index])!.fill : '#FFFFFF'} />)}
    {Object.entries(partial ?? {}).flatMap(([key, stroke]) => stroke.paths.map((points, pathIndex) => points.length > 1
      ? <Path key={`${key}-${pathIndex}`} d={pathOf(points)} fill="none" stroke={palette.find(color => color.id === regions[Number(key)].color)!.fill}
          strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" clipPath={`url(#spatial-29-face-${key})`} />
      : null))}
    {regions.map((region, index) => <Path key={`outline-${index}`} d={polygonPath(region.points)} fill="none"
      stroke={wrong === index ? '#DB3830' : '#252321'} strokeWidth={wrong === index ? 6 : 2.4} strokeLinejoin="round" />)}
  </Svg>;
}

export function Spatial29ColorTriangles({ disabled = false, onResponseChange }: {
  disabled?: boolean;
  onResponseChange: (value: string) => void;
}) {
  const drawingTouch = useDrawingScrollLock(!disabled);
  const { width: windowWidth } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(0);
  const [selected, setSelected] = useState<ColorId>('orange');
  const [filled, setFilled] = useState<(ColorId | null)[]>(Array(regions.length).fill(null));
  const filledRef = useRef<(ColorId | null)[]>(Array(regions.length).fill(null));
  const [partial, setPartial] = useState<Record<number, Stroke>>({});
  const partialRef = useRef<Record<number, Stroke>>({});
  const active = useRef<{ index: number; pathIndex: number; outside: boolean } | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const boardWidth = Math.min(510, Math.max(240, availableWidth ? availableWidth - 26 : windowWidth - 100));
  const boardHeight = boardWidth * boardHeightUnits / boardWidthUnits;
  const correctCount = filled.filter((color, index) => color === regions[index].color).length;

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function point(event: GestureResponderEvent): Point {
    return [event.nativeEvent.locationX * boardWidthUnits / boardWidth, event.nativeEvent.locationY * boardHeightUnits / boardHeight];
  }

  function begin(event: GestureResponderEvent) {
    if (disabled) return;
    const start = point(event);
    const index = regions.findIndex(region => inside(start, region.points));
    if (index < 0 || filledRef.current[index]) return;
    if (selected !== regions[index].color) {
      setWrong(index);
      setFeedback({ correct: false, message: '색이 달라요. 빨간 테두리의 칸은 칠해지지 않았어요. 위쪽 예시를 다시 살펴보세요.' });
      return;
    }
    setWrong(null);
    setFeedback(null);
    const previous = partialRef.current[index] ?? { paths: [], length: 0 };
    const next = { paths: [...previous.paths, [start]], length: previous.length };
    const updated = { ...partialRef.current, [index]: next };
    partialRef.current = updated;
    setPartial(updated);
    active.current = { index, pathIndex: next.paths.length - 1, outside: false };
  }

  function move(event: GestureResponderEvent) {
    const drawing = active.current;
    if (!drawing) return;
    const current = point(event);
    if (!inside(current, regions[drawing.index].points)) {
      drawing.outside = true;
      return;
    }
    const stroke = partialRef.current[drawing.index];
    if (!stroke) return;
    if (drawing.outside) {
      const paths = [...stroke.paths, [current]];
      const updated = { ...partialRef.current, [drawing.index]: { ...stroke, paths } };
      partialRef.current = updated;
      setPartial(updated);
      drawing.pathIndex = paths.length - 1;
      drawing.outside = false;
      return;
    }
    const paths = [...stroke.paths];
    const drawnPath = [...paths[drawing.pathIndex]];
    const previous = drawnPath[drawnPath.length - 1];
    const distance = Math.hypot(current[0] - previous[0], current[1] - previous[1]);
    if (distance < 2 || distance > 35) return;
    drawnPath.push(current);
    paths[drawing.pathIndex] = drawnPath;
    if (stroke.length + distance >= fillDistance) {
      const next = [...filledRef.current];
      next[drawing.index] = selected;
      filledRef.current = next;
      setFilled(next);
      const updated = { ...partialRef.current };
      delete updated[drawing.index];
      partialRef.current = updated;
      setPartial(updated);
      active.current = null;
      const allCorrect = next.every((color, index) => color === regions[index].color);
      setFeedback({ correct: true, message: allCorrect ? '정답이에요! 삼각형 10칸을 모두 칠했어요.' : '정답이에요! 이 칸이 채워졌어요.' });
      void playSound(allCorrect ? 'complete' : 'correct');
      onResponseChange(allCorrect ? JSON.stringify({ colored: next, correct: regions.length }) : '');
      return;
    }
    const updated = { ...partialRef.current, [drawing.index]: { paths, length: stroke.length + distance } };
    partialRef.current = updated;
    setPartial(updated);
  }

  function end(event: GestureResponderEvent) {
    if (!active.current) return;
    move(event);
    if (active.current) {
      active.current = null;
      setFeedback({ correct: true, message: '조금 더 칠해 주세요. 그린 부분부터 이어서 칠할 수 있어요.' });
    }
  }

  return <View style={styles.card} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    <Text style={styles.title}>예시처럼 삼각형을 칠해요</Text>
    <Text style={styles.help}>색을 고른 뒤 아래 도형의 알맞은 칸을 손가락으로 칠해 주세요. 어느 정도 칠하면 칸이 자동으로 채워져요.</Text>
    <View style={styles.exampleCard}>
      <Text style={styles.exampleLabel}>색칠 예시</Text>
      <View style={styles.exampleShape}><Pattern filled={regions.map(region => region.color)} /></View>
    </View>
    <Text style={styles.paletteLabel}>칠할 색을 고르세요</Text>
    <View style={styles.palette}>{palette.map(color => <Pressable key={color.id} accessibilityRole="button"
      accessibilityLabel={`${color.name}색 선택`} accessibilityState={{ selected: selected === color.id }} disabled={disabled}
      onPress={() => { setSelected(color.id); setWrong(null); }}
      style={[styles.colorButton, { backgroundColor: color.fill }, selected === color.id && styles.selectedButton]}>
      <Text style={[styles.colorText, { color: color.text }]}>{color.name}</Text>
    </Pressable>)}</View>
    <Text style={styles.boardLabel}>빈 삼각형을 직접 칠해 보세요</Text>
    <DrawingGestureSurface enabled={!disabled}>
      <View {...drawingTouch} accessible accessibilityRole="button" accessibilityLabel="삼각형 색칠판. 손가락으로 칸 안을 칠하세요."
        accessibilityHint="예시와 같은 색을 선택한 뒤 칸 안을 손가락으로 여러 번 그어보세요."
        onStartShouldSetResponder={() => !disabled} onMoveShouldSetResponder={() => !disabled}
        onResponderTerminationRequest={() => false} onResponderGrant={begin} onResponderMove={move} onResponderRelease={end}
        onResponderTerminate={() => { active.current = null; drawingTouch.onTouchCancel(); }}
        style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled ? 'auto' : 'none' } as ViewStyle]}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}><Pattern filled={filled} partial={partial} wrong={wrong} /></View>
      </View>
    </DrawingGestureSurface>
    <Text accessibilityLiveRegion="polite" style={[styles.feedback, feedback?.correct ? styles.correctText : feedback ? styles.wrongText : null]}>
      {feedback?.message ?? '한 칸을 칠할 때마다 정답인지 바로 알려드려요.'}
    </Text>
    <Text style={styles.progress}>{correctCount} / {regions.length}칸 정답</Text>
  </View>;
}

const styles = StyleSheet.create({
  card: { width: '100%', padding: 12, borderRadius: 22, borderWidth: 1, borderColor: '#E9D9AC', backgroundColor: '#FFF8E7', alignItems: 'center' },
  title: { alignSelf: 'stretch', fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  help: { alignSelf: 'stretch', marginTop: 5, fontFamily: fonts.regular, fontSize: 20, lineHeight: 32, color: colors.body, includeFontPadding: false },
  exampleCard: { alignSelf: 'stretch', marginTop: 15, padding: 10, borderRadius: 18, borderWidth: 1, borderColor: '#E3D9BA', backgroundColor: '#FFFFFF', alignItems: 'center' },
  exampleLabel: { alignSelf: 'flex-start', fontFamily: fonts.bold, fontSize: 17, color: colors.ink, includeFontPadding: false },
  exampleShape: { width: 150, height: 180, marginTop: 4 },
  paletteLabel: { alignSelf: 'stretch', marginTop: 17, fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  palette: { alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 9 },
  colorButton: { minWidth: 70, minHeight: 52, flexGrow: 1, paddingHorizontal: 8, borderRadius: 13, borderWidth: 3, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  selectedButton: { borderColor: '#2B2B27' },
  colorText: { fontFamily: fonts.bold, fontSize: 17, includeFontPadding: false },
  boardLabel: { alignSelf: 'stretch', marginTop: 20, marginBottom: 10, fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  board: { overflow: 'hidden', backgroundColor: '#FFFFFF' },
  feedback: { alignSelf: 'stretch', minHeight: 56, marginTop: 14, fontFamily: fonts.bold, fontSize: 20, lineHeight: 32, color: '#695B3A', includeFontPadding: false },
  correctText: { color: '#315F32' },
  wrongText: { color: '#A33C31' },
  progress: { alignSelf: 'stretch', marginTop: 3, fontFamily: fonts.bold, fontSize: 20, color: '#516943', includeFontPadding: false },
});
