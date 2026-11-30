import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type ViewStyle } from 'react-native';
import Svg, { Circle, ClipPath, Defs, Path } from 'react-native-svg';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';

type PatternColor = 'blue' | 'orange' | 'red' | 'green';
type Feedback = { status: 'correct' | 'incorrect' | 'waiting'; message: string };
type Point = readonly [number, number];
type BrushStroke = { color: PatternColor; paths: Point[][]; length: number };

const sourceWidth = 1016;
const sourceHeight = 1352;
const exampleCount = 4;
const fillDistance = 280;
// Centers measured from the original 19.jpg. The source image stays unchanged.
const circles: readonly Point[] = [
  [260, 101], [424, 103], [601, 100], [758, 101],
  [919, 93], [917, 248],
  [910, 397], [749, 395], [584, 398], [418, 394], [257, 393], [92, 395],
  [93, 567], [93, 740],
  [256, 633], [421, 632], [585, 633], [749, 633], [913, 633], [913, 781],
  [913, 929], [749, 928], [584, 928], [422, 928], [257, 928], [93, 927],
  [92, 1084],
  [92, 1223], [256, 1222], [421, 1223], [584, 1222], [749, 1223],
];
const palette: { id: PatternColor; name: string; fill: string; text: string }[] = [
  { id: 'blue', name: '파랑', fill: '#5C4DFE', text: '#FFFFFF' },
  { id: 'orange', name: '주황', fill: '#FF8A00', text: '#352512' },
  { id: 'red', name: '빨강', fill: '#FE4A49', text: '#FFFFFF' },
  { id: 'green', name: '초록', fill: '#2BD824', text: '#193D18' },
];
const expectedColor = (index: number) => palette[index % palette.length];

export function Spatial19ColorPattern({ disabled = false, onResponseChange }: {
  disabled?: boolean;
  onResponseChange: (value: string) => void;
}) {
  const drawingTouch = useDrawingScrollLock(!disabled);
  const { width: windowWidth } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(0);
  const [selected, setSelected] = useState<PatternColor>('blue');
  const [filled, setFilled] = useState<(PatternColor | null)[]>(Array(circles.length).fill(null));
  const filledRef = useRef<(PatternColor | null)[]>(Array(circles.length).fill(null));
  const [partial, setPartial] = useState<Record<number, BrushStroke>>({});
  const partialRef = useRef<Record<number, BrushStroke>>({});
  const activeRef = useRef<{ index: number; pathIndex: number } | null>(null);
  const [wrongCircle, setWrongCircle] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const boardWidth = Math.min(560, Math.max(240, availableWidth ? availableWidth - 24 : windowWidth - 80));
  const scale = boardWidth / sourceWidth;
  const boardHeight = sourceHeight * scale;
  const correctCount = filled.reduce<number>((count, color, index) =>
    count + (index >= exampleCount && color === expectedColor(index).id ? 1 : 0), 0);

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function finishCircle(index: number) {
    if (selected !== expectedColor(index).id) return;
    setWrongCircle(current => current === index ? null : current);
    const next = [...filledRef.current];
    next[index] = selected;
    filledRef.current = next;
    setFilled(next);
    const updatedPartial = { ...partialRef.current };
    delete updatedPartial[index];
    partialRef.current = updatedPartial;
    setPartial(updatedPartial);
    activeRef.current = null;
    const allCorrect = next.every((color, circleIndex) => circleIndex < exampleCount || color === expectedColor(circleIndex).id);
    setFeedback({ status: 'correct', message: allCorrect ? '정답이에요! 모든 원을 알맞은 색으로 채웠어요.' : '정답이에요! 이 원이 가득 채워졌어요.' });
    void playSound(allCorrect ? 'complete' : 'correct');
    onResponseChange(allCorrect ? JSON.stringify({ colors: next, correct: circles.length - exampleCount }) : '');
  }

  function pointInCircle(index: number, event: GestureResponderEvent, clamp: boolean): Point | null {
    const [centerX, centerY] = circles[index];
    const dx = event.nativeEvent.locationX / scale - 66;
    const dy = event.nativeEvent.locationY / scale - 66;
    const distance = Math.hypot(dx, dy);
    if (!clamp && distance > 63) return null;
    const ratio = distance > 61 ? 61 / distance : 1;
    return [centerX + dx * ratio, centerY + dy * ratio];
  }

  function beginStroke(index: number, event: GestureResponderEvent) {
    if (disabled || filledRef.current[index] === expectedColor(index).id) return;
    const point = pointInCircle(index, event, false);
    if (!point) return;
    if (selected !== expectedColor(index).id) {
      activeRef.current = null;
      setWrongCircle(index);
      setFeedback({ status: 'incorrect', message: '오답이에요. 빨간 테두리의 원은 색칠되지 않았어요. 위쪽 색 순서를 다시 살펴보세요.' });
      return;
    }
    setWrongCircle(current => current === index ? null : current);
    const existing = partialRef.current[index];
    const previous = existing?.color === selected ? existing : { color: selected, paths: [], length: 0 };
    const nextStroke = { ...previous, paths: [...previous.paths, [point]] };
    const updatedPartial = { ...partialRef.current, [index]: nextStroke };
    partialRef.current = updatedPartial;
    setPartial(updatedPartial);
    activeRef.current = { index, pathIndex: nextStroke.paths.length - 1 };
    if (filledRef.current[index]) {
      const nextFilled = [...filledRef.current];
      nextFilled[index] = null;
      filledRef.current = nextFilled;
      setFilled(nextFilled);
    }
    setFeedback(null);
  }

  function moveStroke(index: number, event: GestureResponderEvent) {
    const active = activeRef.current;
    if (!active || active.index !== index) return;
    const point = pointInCircle(index, event, true);
    const stroke = partialRef.current[index];
    if (!point || !stroke) return;
    const paths = [...stroke.paths];
    const path = [...paths[active.pathIndex]];
    const previous = path[path.length - 1];
    const segment = Math.hypot(point[0] - previous[0], point[1] - previous[1]);
    if (segment < 1) return;
    path.push(point);
    paths[active.pathIndex] = path;
    const nextStroke = { ...stroke, paths, length: stroke.length + segment };
    if (nextStroke.length >= fillDistance) {
      finishCircle(index);
      return;
    }
    const updatedPartial = { ...partialRef.current, [index]: nextStroke };
    partialRef.current = updatedPartial;
    setPartial(updatedPartial);
  }

  function endStroke(index: number, event: GestureResponderEvent) {
    if (activeRef.current?.index !== index) return;
    moveStroke(index, event);
    if (activeRef.current?.index === index) {
      activeRef.current = null;
      setFeedback({ status: 'waiting', message: '조금 더 칠해 주세요. 그린 부분부터 이어서 칠할 수 있어요.' });
    }
  }

  return <View style={styles.card} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    <Text style={styles.title}>원본 그림에 직접 색칠해요</Text>
    <Text style={styles.help}>위쪽 네 가지 예시 색을 보고, 빈 원 안을 손가락으로 칠해 보세요. 어느 정도 칠하면 원 안이 자동으로 채워져요.</Text>
    <View style={styles.palette}>{palette.map(color => <Pressable key={color.id} accessibilityRole="button"
      accessibilityLabel={`${color.name}색 선택`} accessibilityState={{ selected: selected === color.id }}
      disabled={disabled} onPress={() => setSelected(color.id)}
      style={[styles.colorButton, { backgroundColor: color.fill }, selected === color.id && styles.colorButtonSelected]}>
      <Text style={[styles.colorButtonText, { color: color.text }]}>{color.name}</Text>
    </Pressable>)}</View>

    <View style={[styles.board, { width: boardWidth, height: boardHeight }]}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image source={require('../../assets/images/worksheet-source/19.jpg')}
          style={{ width: boardWidth, height: boardHeight }} resizeMode="stretch"
          accessibilityLabel="원본 그림. 토끼와 꽃, 색칠할 빈 원이 보입니다." />
        <Svg width={boardWidth} height={boardHeight} style={StyleSheet.absoluteFill} accessible={false}>
          <Defs>{circles.map(([x, y], index) => index < exampleCount ? null :
            <ClipPath key={index} id={`spatial-19-circle-${index}`}>
              <Circle cx={x * scale} cy={y * scale} r={62 * scale} />
            </ClipPath>)}</Defs>
          {circles.map(([x, y], index) => {
            const color = filled[index] === expectedColor(index).id ? expectedColor(index) : undefined;
            return index >= exampleCount && color
              ? <Circle key={index} cx={x * scale} cy={y * scale} r={62 * scale} fill={color.fill} />
              : null;
          })}
          {Object.entries(partial).flatMap(([key, stroke]) => stroke.paths.map((points, pathIndex) => {
            const index = Number(key);
            if (stroke.color !== expectedColor(index).id) return null;
            const color = expectedColor(index);
            const clipPath = `url(#spatial-19-circle-${index})`;
            return points.length > 1
              ? <Path key={`${index}-${pathIndex}`} d={`M ${points.map(([x, y]) => `${x * scale} ${y * scale}`).join(' L ')}`}
                  fill="none" stroke={color.fill} strokeWidth={14 * scale} strokeLinecap="round" strokeLinejoin="round" clipPath={clipPath} />
              : <Circle key={`${index}-${pathIndex}`} cx={points[0][0] * scale} cy={points[0][1] * scale}
                  r={7 * scale} fill={color.fill} clipPath={clipPath} />;
          }))}
          {wrongCircle !== null && <Circle cx={circles[wrongCircle][0] * scale} cy={circles[wrongCircle][1] * scale}
            r={66 * scale} fill="none" stroke="#D93F38" strokeWidth={14 * scale} />}
        </Svg>
      </View>
      {circles.map(([x, y], index) => {
        if (index < exampleCount) return null;
        const color = filled[index] === expectedColor(index).id ? expectedColor(index) : undefined;
        const correct = !!color && color.id === expectedColor(index).id;
        return <DrawingGestureSurface key={index} enabled={!disabled && !correct}><View {...drawingTouch} accessible accessibilityRole="button"
          accessibilityLabel={`${index + 1}번째 원, ${color ? `${color.name}색 정답` : wrongCircle === index ? '오답, 빨간 테두리의 빈 원' : '빈 원'}`}
          accessibilityHint="원 안에 손가락으로 선을 그려 색칠하세요."
          accessibilityState={{ disabled: disabled || correct }}
          onStartShouldSetResponder={() => !disabled && !correct}
          onMoveShouldSetResponder={() => !disabled && !correct}
          onResponderTerminationRequest={() => false}
          onResponderGrant={event => beginStroke(index, event)}
          onResponderMove={event => moveStroke(index, event)}
          onResponderRelease={event => endStroke(index, event)}
          onResponderTerminate={() => { activeRef.current = null; drawingTouch.onTouchCancel(); }}
          style={[styles.touchCircle, { left: (x - 66) * scale, top: (y - 66) * scale,
            width: 132 * scale, height: 132 * scale, borderRadius: 66 * scale, touchAction: 'none' } as ViewStyle]} /></DrawingGestureSurface>;
      })}
    </View>

    <Text accessibilityLiveRegion="polite" style={[styles.feedback, feedback?.status === 'correct' ? styles.correctFeedback : feedback?.status === 'incorrect' ? styles.incorrectFeedback : null]}>
      {feedback?.message ?? '원을 칠할 때마다 정답인지 바로 알려드려요.'}
    </Text>
    <Text style={styles.progress}>{correctCount} / {circles.length - exampleCount}개 원 정답</Text>
  </View>;
}

const styles = StyleSheet.create({
  card: { padding: 12, borderRadius: 22, borderWidth: 1, borderColor: '#E9D9AC', backgroundColor: '#FFF8E7', alignItems: 'center' },
  title: { alignSelf: 'stretch', fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  help: { alignSelf: 'stretch', marginTop: 5, fontFamily: fonts.regular, fontSize: 20, lineHeight: 32, color: colors.body, includeFontPadding: false },
  palette: { alignSelf: 'stretch', marginTop: 13, marginBottom: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colorButton: { minWidth: 67, minHeight: 52, flex: 1, borderRadius: 13, borderWidth: 3, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  colorButtonSelected: { borderColor: '#2C3331' },
  colorButtonText: { fontFamily: fonts.bold, fontSize: 17, includeFontPadding: false },
  board: { overflow: 'hidden', borderRadius: 12, backgroundColor: '#FFFFFF' },
  touchCircle: { position: 'absolute', backgroundColor: 'transparent' },
  feedback: { alignSelf: 'stretch', minHeight: 56, marginTop: 15, fontFamily: fonts.bold, fontSize: 20, lineHeight: 32, color: '#695B3A', includeFontPadding: false },
  correctFeedback: { color: '#315F32' },
  incorrectFeedback: { color: '#A33C31' },
  progress: { alignSelf: 'stretch', marginTop: 4, fontFamily: fonts.bold, fontSize: 18, color: '#516943', includeFontPadding: false },
});
