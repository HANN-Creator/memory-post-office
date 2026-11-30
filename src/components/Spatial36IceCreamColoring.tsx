import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type ViewStyle } from 'react-native';
import Svg, { ClipPath, Defs, Line, Path } from 'react-native-svg';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';
import { colors, fonts } from '../theme';

type Point = { x: number; y: number };
type Stroke = { id: number; color: string; points: Point[]; length: number };

const sourceWidth = 400;
const sourceHeight = 800;
const creamPath = 'M 203 8 C 187 3 191 42 167 62 C 126 80 101 105 106 145 C 67 153 43 185 51 240 C 30 246 15 266 16 296 C 16 322 29 343 47 354 C 38 382 47 405 76 416 C 124 439 272 436 321 416 C 347 406 357 383 352 351 C 372 338 385 316 383 289 C 381 260 368 245 346 234 C 361 185 335 150 296 139 C 300 105 276 78 247 64 C 221 51 222 13 203 8 Z';
const conePath = 'M 79 409 L 320 409 L 212 785 Q 202 809 194 785 Z';
const creamOutline: Point[] = [
  {x:203,y:8},{x:221,y:43},{x:247,y:64},{x:278,y:89},{x:296,y:139},{x:333,y:162},
  {x:347,y:201},{x:346,y:234},{x:373,y:252},{x:383,y:289},{x:374,y:327},
  {x:352,y:351},{x:350,y:384},{x:321,y:416},{x:273,y:429},{x:196,y:434},
  {x:123,y:428},{x:76,y:416},{x:47,y:392},{x:47,y:354},{x:20,y:321},
  {x:16,y:289},{x:29,y:252},{x:51,y:240},{x:49,y:198},{x:71,y:164},
  {x:106,y:145},{x:108,y:113},{x:126,y:80},{x:167,y:62},{x:188,y:35},
];
const palette = [
  { name: '딸기', color: '#EC7895' }, { name: '망고', color: '#F2B44F' },
  { name: '바다', color: '#74B5D8' }, { name: '민트', color: '#82C8A5' },
  { name: '포도', color: '#AE91CB' }, { name: '초코', color: '#A57758' },
];

function insideCream(point: Point) {
  let inside = false;
  for (let i = 0, j = creamOutline.length - 1; i < creamOutline.length; j = i++) {
    const first = creamOutline[i];
    const second = creamOutline[j];
    if ((first.y > point.y) !== (second.y > point.y) &&
      point.x < (second.x - first.x) * (point.y - first.y) / (second.y - first.y) + first.x) inside = !inside;
  }
  return inside;
}

const pathOf = (points: Point[]) => `M ${points.map(point => `${point.x} ${point.y}`).join(' L ')}`;

export function Spatial36IceCreamColoring({ disabled = false, onResponseChange }: {
  disabled?: boolean;
  onResponseChange: (value: string) => void;
}) {
  const drawingTouch = useDrawingScrollLock(!disabled);
  const { width: windowWidth } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(0);
  const [selected, setSelected] = useState(palette[0].color);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const strokesRef = useRef<Stroke[]>([]);
  const active = useRef<number | null>(null);
  const nextId = useRef(1);
  const [notice, setNotice] = useState('아이스크림 안을 손가락으로 칠해 주세요.');
  const boardWidth = Math.min(420, Math.max(240, availableWidth ? availableWidth - 26 : windowWidth - 100));
  const boardHeight = boardWidth * sourceHeight / sourceWidth;
  const meaningfulStrokes = strokes.filter(stroke => stroke.length >= 20);

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function report(next: Stroke[]) {
    const painted = next.filter(stroke => stroke.length >= 20);
    onResponseChange(painted.length ? JSON.stringify({ decorated: true, strokes: painted.length }) : '');
  }

  function point(event: GestureResponderEvent): Point {
    return { x: Math.max(0, Math.min(sourceWidth, event.nativeEvent.locationX * sourceWidth / boardWidth)),
      y: Math.max(0, Math.min(sourceHeight, event.nativeEvent.locationY * sourceHeight / boardHeight)) };
  }

  function begin(event: GestureResponderEvent) {
    if (disabled) return;
    const start = point(event);
    if (!insideCream(start)) {
      active.current = null;
      setNotice('아이스크림의 하얀 부분 안에서 색칠해 주세요.');
      return;
    }
    const stroke = { id: nextId.current++, color: selected, points: [start], length: 0 };
    const next = [...strokesRef.current, stroke];
    strokesRef.current = next;
    setStrokes(next);
    active.current = stroke.id;
    setNotice('좋아요! 아이스크림 안에서 색을 더해보세요.');
  }

  function move(event: GestureResponderEvent) {
    if (active.current === null) return;
    const current = point(event);
    if (!insideCream(current)) return;
    const index = strokesRef.current.findIndex(stroke => stroke.id === active.current);
    if (index < 0) return;
    const stroke = strokesRef.current[index];
    const previous = stroke.points[stroke.points.length - 1];
    const distance = Math.hypot(current.x - previous.x, current.y - previous.y);
    if (distance < 2 || distance > 50) return;
    const next = [...strokesRef.current];
    next[index] = { ...stroke, points: [...stroke.points, current], length: stroke.length + distance };
    strokesRef.current = next;
    setStrokes(next);
  }

  function end(event: GestureResponderEvent) {
    if (active.current === null) return;
    move(event);
    active.current = null;
    report(strokesRef.current);
    setNotice('다른 색도 골라 꾸며보세요. 마음에 들면 아래에서 활동을 기록할 수 있어요.');
  }

  function undo() {
    if (disabled || !strokesRef.current.length) return;
    const next = strokesRef.current.slice(0, -1);
    strokesRef.current = next;
    setStrokes(next);
    report(next);
    setNotice('마지막 색칠을 지웠어요. 다시 칠해보세요.');
  }

  return <View style={styles.card} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    <Text style={styles.title}>아이스크림을 알록달록 꾸며요</Text>
    <Text style={styles.help}>좋아하는 색을 고르고 하얀 아이스크림 안을 손가락으로 칠해 보세요. 검은 테두리 밖으로 색이 나오지 않아요.</Text>
    <Text style={styles.paletteTitle}>칠할 색 고르기</Text>
    <View style={styles.palette}>{palette.map(item => <Pressable key={item.name} accessibilityRole="button" accessibilityLabel={`${item.name}색 선택`}
      accessibilityState={{ selected: selected === item.color }} disabled={disabled} onPress={() => setSelected(item.color)}
      style={[styles.colorButton, { backgroundColor: item.color }, selected === item.color && styles.selectedColor]}>
      <Text style={styles.colorName}>{item.name}</Text>
    </Pressable>)}</View>
    <DrawingGestureSurface enabled={!disabled}>
      <View {...drawingTouch} accessible accessibilityRole="button" accessibilityLabel="아이스크림 색칠판. 손가락으로 하얀 부분을 칠하세요."
        onStartShouldSetResponder={() => !disabled} onMoveShouldSetResponder={() => !disabled}
        onResponderTerminationRequest={() => false} onResponderGrant={begin} onResponderMove={move} onResponderRelease={end}
        onResponderTerminate={() => { active.current = null; drawingTouch.onTouchCancel(); }}
        style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled ? 'auto' : 'none' } as ViewStyle]}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width={boardWidth} height={boardHeight} viewBox="0 0 400 800" accessible={false}>
            <Defs>
              <ClipPath id="spatial-36-cream"><Path d={creamPath} /></ClipPath>
              <ClipPath id="spatial-36-cone"><Path d={conePath} /></ClipPath>
            </Defs>
            <Path d={conePath} fill="#F9D092" stroke="#27211E" strokeWidth={10} strokeLinejoin="round" />
            {Array.from({ length: 15 }, (_, index) => <Line key={`down-${index}`} x1={-160 + index * 55} y1={390} x2={260 + index * 55} y2={810}
              stroke="#DCAF70" strokeWidth={2} clipPath="url(#spatial-36-cone)" />)}
            {Array.from({ length: 15 }, (_, index) => <Line key={`up-${index}`} x1={-160 + index * 55} y1={810} x2={260 + index * 55} y2={390}
              stroke="#DCAF70" strokeWidth={2} clipPath="url(#spatial-36-cone)" />)}
            <Path d={creamPath} fill="#FFFFFF" />
            {strokes.map(stroke => stroke.points.length > 1
              ? <Path key={stroke.id} d={pathOf(stroke.points)} fill="none" stroke={stroke.color} strokeWidth={30}
                  strokeLinecap="round" strokeLinejoin="round" clipPath="url(#spatial-36-cream)" />
              : null)}
            <Path d={creamPath} fill="none" stroke="#27211E" strokeWidth={10} strokeLinejoin="round" />
            <Path d="M 77 412 Q 200 431 323 412" fill="none" stroke="#27211E" strokeWidth={10} strokeLinecap="round" />
          </Svg>
        </View>
      </View>
    </DrawingGestureSurface>
    <Text accessibilityLiveRegion="polite" style={styles.notice}>{notice}</Text>
    <View style={styles.footer}><Text style={styles.progress}>{meaningfulStrokes.length}번 색칠했어요</Text>
      <Pressable accessibilityRole="button" accessibilityState={{ disabled: disabled || !strokes.length }} disabled={disabled || !strokes.length}
        onPress={undo} style={[styles.undo, !strokes.length && styles.undoDisabled]}><Text style={styles.undoText}>마지막 색 지우기</Text></Pressable>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  card: { width: '100%', padding: 12, borderRadius: 22, borderWidth: 1, borderColor: '#E9D9AC', backgroundColor: '#FFF8E7', alignItems: 'center' },
  title: { alignSelf: 'stretch', fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  help: { alignSelf: 'stretch', marginTop: 5, fontFamily: fonts.regular, fontSize: 20, lineHeight: 32, color: colors.body, includeFontPadding: false },
  paletteTitle: { alignSelf: 'stretch', marginTop: 15, fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  palette: { alignSelf: 'stretch', marginTop: 8, marginBottom: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colorButton: { width: '31%', minHeight: 51, borderRadius: 14, borderWidth: 3, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  selectedColor: { borderColor: '#292724' },
  colorName: { fontFamily: fonts.bold, fontSize: 17, color: '#282623', includeFontPadding: false },
  board: { overflow: 'hidden', backgroundColor: '#FFFFFF' },
  notice: { alignSelf: 'stretch', minHeight: 54, marginTop: 12, fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, color: '#516A4F', includeFontPadding: false },
  footer: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  progress: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  undo: { minHeight: 46, paddingHorizontal: 14, borderRadius: 13, backgroundColor: '#F1E2B6', alignItems: 'center', justifyContent: 'center' },
  undoDisabled: { opacity: 0.5 },
  undoText: { fontFamily: fonts.bold, fontSize: 15, color: '#5F5032', includeFontPadding: false },
});
