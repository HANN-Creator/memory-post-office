import { useQuestionMistake } from './QuestionOutcomeContext';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import Svg, { Circle, Path } from 'react-native-svg';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';
import { useQuestionDetail } from './QuestionAudio';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';

import type { GridPoint } from '../data/spatialPractice';
type Point = { x: number; y: number };
type Feedback = { correct: boolean; message: string };
type Direction = 'forward' | 'reverse';

const boardSize = 400;
const dot = ([column, row]: GridPoint): Point => ({ x: 40 + column * 80, y: 40 + row * 80 });
const originalRoutes: GridPoint[][] = [
  [[0,0],[1,0],[2,0],[3,0],[4,0],[4,1],[4,2],[4,3],[4,4],[3,4],[3,3],[3,2],[3,1],[2,1],[1,1],[0,1],[0,0]],
  [[0,0],[1,0],[1,1],[1,2],[1,3],[2,3],[3,3],[4,3],[4,4],[3,4],[2,4],[1,4],[0,4],[0,3],[0,2],[0,1],[0,0]],
  [[0,0],[1,0],[2,0],[3,0],[4,0],[4,1],[3,1],[2,1],[1,1],[1,2],[1,3],[2,3],[3,3],[4,3],[4,4],[3,4],[2,4],[1,4],[0,4],[0,3],[0,2],[0,1],[0,0]],
];
const gridDots: Point[] = Array.from({ length: 5 }, (_, row) => Array.from({ length: 5 }, (_, column) => dot([column, row]))).flat();
const distance = (first: Point, second: Point) => Math.hypot(first.x - second.x, first.y - second.y);
const pathOf = (points: Point[]) => `M ${points.map(point => `${point.x} ${point.y}`).join(' L ')}`;

function hitRatio(start: Point, end: Point, target: Point, radius: number) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const ratio = lengthSquared ? Math.max(0, Math.min(1, ((target.x - start.x) * dx + (target.y - start.y) * dy) / lengthSquared)) : 0;
  return distance({ x: start.x + dx * ratio, y: start.y + dy * ratio }, target) <= radius ? ratio : null;
}

function nearExpectedEdge(point: Point, start: Point, end: Point) {
  if (start.y === end.y) return Math.abs(point.y - start.y) <= 27 && point.x >= Math.min(start.x, end.x) - 28 && point.x <= Math.max(start.x, end.x) + 28;
  return Math.abs(point.x - start.x) <= 27 && point.y >= Math.min(start.y, end.y) - 28 && point.y <= Math.max(start.y, end.y) + 28;
}

function DotBoard({ route, width, completed, current, wrong, reference = false }: {
  route: Point[]; width: number; completed: number; current?: Point | null; wrong?: Point | null; reference?: boolean;
}) {
  return <Svg width={width} height={width} viewBox="0 0 400 400" accessible={false}>
    {reference && <Path d={pathOf(route)} fill="none" stroke="#242424" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
    {!reference && completed > 0 && <Path d={pathOf(route.slice(0, completed + 1))} fill="none" stroke="#3D7245" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
    {!reference && current && completed < route.length - 1 && <Path d={pathOf([route[completed], current])} fill="none" stroke="#72A47B" strokeWidth={6} strokeLinecap="round" />}
    {!reference && completed < route.length - 1 && <Circle cx={route[completed].x} cy={route[completed].y} r={21} fill="none" stroke="#E5B948" strokeWidth={5} />}
    {wrong && <Circle cx={wrong.x} cy={wrong.y} r={24} fill="none" stroke="#D6483D" strokeWidth={6} />}
    {gridDots.map((point, index) => <Circle key={index} cx={point.x} cy={point.y} r={8} fill="#292727" />)}
  </Svg>;
}

export function Spatial33DotTracing({ routes = originalRoutes, disabled = false, onResponseChange, onPageChange }: {
  routes?: readonly GridPoint[][];
  disabled?: boolean;
  onResponseChange: (value: string) => void;
  onPageChange?: () => void;
}) {
  const reportMistake = useQuestionMistake();
  const drawingTouch = useDrawingScrollLock(!disabled);
  const { contentWidth, drawingHeight, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [puzzle, setPuzzle] = useState(0);
  useQuestionDetail('위 그림을 보고 아래 점판에 같은 선을 그려 주세요.', puzzle);
  const [nextIndex, setNextIndex] = useState(1);
  const nextRef = useRef(1);
  const [direction, setDirection] = useState<Direction | null>(null);
  const directionRef = useRef<Direction | null>(null);
  const [current, setCurrent] = useState<Point | null>(null);
  const previousRef = useRef<Point | null>(null);
  const drawingRef = useRef(false);
  const [wrong, setWrong] = useState<Point | null>(null);
  const [completed, setCompleted] = useState(() => routes.map(() => false));
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const boardWidth = fitActivityBoard(Math.min(availableWidth || contentWidth, contentWidth), Math.min(drawingHeight, tablet ? 560 : 450), 26);
  const forwardRoute = routes[puzzle].map(dot);
  const reverseRoute = [forwardRoute[0], ...forwardRoute.slice(1, -1).reverse(), forwardRoute[0]];
  const route = direction === 'reverse' ? reverseRoute : forwardRoute;
  const done = completed[puzzle];
  const completedCount = completed.filter(Boolean).length;

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function point(event: GestureResponderEvent): Point {
    return { x: Math.max(0, Math.min(boardSize, event.nativeEvent.locationX * boardSize / boardWidth)),
      y: Math.max(0, Math.min(boardSize, event.nativeEvent.locationY * boardSize / boardWidth)) };
  }

  function start(event: GestureResponderEvent) {
    if (disabled || done) return;
    const at = point(event);
    const origin = route[nextRef.current - 1];
    if (distance(at, origin) > 34) {
      setWrong(at);
      setFeedback({ correct: false, message: '노란 원이 있는 선 끝에서 시작해 주세요.' });
      return;
    }
    drawingRef.current = true;
    previousRef.current = at;
    setCurrent(at);
    setWrong(null);
    setFeedback(null);
  }

  function move(event: GestureResponderEvent) {
    if (!drawingRef.current || disabled || done) return;
    const end = point(event);
    let activeRoute = directionRef.current === 'reverse' ? reverseRoute : forwardRoute;
    if (directionRef.current === null) {
      const origin = forwardRoute[0];
      if (distance(end, origin) <= 22) {
        previousRef.current = end;
        setCurrent(end);
        return;
      }
      const forward = nearExpectedEdge(end, origin, forwardRoute[1]);
      const reverse = nearExpectedEdge(end, origin, reverseRoute[1]);
      if (forward && reverse) {
        previousRef.current = end;
        setCurrent(end);
        return;
      }
      if (!forward && !reverse) {
        drawingRef.current = false;
        previousRef.current = null;
        setCurrent(null);
        reportMistake();
        setWrong(end);
        setFeedback({ correct: false, message: '노란 원에서 오른쪽 또는 아래쪽 선을 따라 시작해 주세요.' });
        return;
      }
      const chosen: Direction = reverse ? 'reverse' : 'forward';
      directionRef.current = chosen;
      setDirection(chosen);
      activeRoute = chosen === 'reverse' ? reverseRoute : forwardRoute;
    }
    let from = previousRef.current ?? activeRoute[nextRef.current - 1];
    for (let attempts = 0; attempts < activeRoute.length; attempts++) {
      const origin = activeRoute[nextRef.current - 1];
      const target = activeRoute[nextRef.current];
      if (!target) break;
      const targetHit = hitRatio(from, end, target, 22);
      const wrongDot = gridDots.map(other => ({ point: other, ratio: hitRatio(from, end, other, 17) }))
        .filter(candidate => candidate.ratio !== null && distance(candidate.point, origin) > 1 && distance(candidate.point, target) > 1)
        .sort((first, second) => first.ratio! - second.ratio!)[0];
      if (wrongDot && (targetHit === null || wrongDot.ratio! < targetHit)) {
        drawingRef.current = false;
        previousRef.current = null;
        setCurrent(null);
        reportMistake();
        setWrong(wrongDot.point);
        setFeedback({ correct: false, message: '다른 점을 지났어요. 원본 모양을 보고 노란 원에서 다시 이어주세요.' });
        return;
      }
      if (targetHit === null) {
        if (!nearExpectedEdge(end, origin, target)) {
          drawingRef.current = false;
          previousRef.current = null;
          setCurrent(null);
          reportMistake();
          setWrong(end);
          setFeedback({ correct: false, message: '선이 원본 모양에서 벗어났어요. 가로·세로 선을 따라 다시 그려주세요.' });
          return;
        }
        previousRef.current = end;
        setCurrent(end);
        return;
      }
      nextRef.current += 1;
      setNextIndex(nextRef.current);
      from = target;
      setWrong(null);
      if (nextRef.current >= activeRoute.length) {
        drawingRef.current = false;
        previousRef.current = null;
        setCurrent(null);
        const nextCompleted = [...completed];
        nextCompleted[puzzle] = true;
        setCompleted(nextCompleted);
        const allDone = nextCompleted.every(Boolean);
        setFeedback({ correct: true, message: allDone ? '정답이에요! 세 모양을 모두 따라 그렸어요.' : '정답이에요! 다음 모양으로 넘어가세요.' });
        void playSound(allDone ? 'complete' : 'correct');
        onResponseChange(allDone ? JSON.stringify({ traced: nextCompleted, correct: routes.length }) : '');
        return;
      }
    }
    previousRef.current = end;
    setCurrent(end);
  }

  function end(event: GestureResponderEvent) {
    if (!drawingRef.current) return;
    move(event);
    if (drawingRef.current) {
      drawingRef.current = false;
      previousRef.current = null;
      setCurrent(null);
      setFeedback({ correct: true, message: '좋아요. 노란 원이 있는 선 끝에서 이어 그려보세요.' });
    }
  }

  function nextPuzzle() {
    if (disabled || !done || puzzle >= routes.length - 1) return;
    setPuzzle(value => value + 1);
    nextRef.current = 1;
    setNextIndex(1);
    directionRef.current = null;
    setDirection(null);
    previousRef.current = null;
    drawingRef.current = false;
    setCurrent(null);
    setWrong(null);
    setFeedback(null);
    onPageChange?.();
  }

  return <View style={styles.card} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    <Text style={styles.title}>같은 모양을 그려보세요</Text>
    <Text style={styles.help}>위 모양을 보고 아래 점판에 손가락으로 그려보세요. 노란 원에서 오른쪽이나 아래쪽, 어느 방향으로 시작해도 돼요.</Text>
    <View style={styles.referenceCard}><Text style={styles.label}>따라 그릴 모양</Text>
      <DotBoard route={forwardRoute} width={190} completed={forwardRoute.length - 1} reference /></View>
    <Text style={styles.boardTitle}>여기에 직접 그려보세요</Text>
    <DrawingGestureSurface enabled={!disabled && !done}>
      <View {...drawingTouch} accessible accessibilityRole="button" accessibilityLabel="노란 원에서 원본 모양을 따라 손가락으로 그리세요."
        onStartShouldSetResponder={() => !disabled && !done} onMoveShouldSetResponder={() => !disabled && !done}
        onResponderTerminationRequest={() => false} onResponderGrant={start} onResponderMove={move} onResponderRelease={end}
        onResponderTerminate={() => { drawingRef.current = false; previousRef.current = null; setCurrent(null); drawingTouch.onTouchCancel(); }}
        style={[styles.board, { width: boardWidth, height: boardWidth, touchAction: disabled ? 'auto' : 'none' } as ViewStyle]}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <DotBoard route={route} width={boardWidth} completed={nextIndex - 1} current={current} wrong={wrong} />
        </View>
      </View>
    </DrawingGestureSurface>
    <Text accessibilityLiveRegion="polite" style={[styles.feedback, feedback?.correct ? styles.correctText : feedback ? styles.wrongText : null]}>
      {feedback?.message ?? '노란 원에서 오른쪽 또는 아래쪽으로 시작해 선을 이어보세요.'}
    </Text>
    <View style={styles.footer}><Text style={styles.progress}>{completedCount} / {routes.length}개 모양 완성</Text>
      {done && puzzle < routes.length - 1 && <Pressable accessibilityRole="button" onPress={nextPuzzle} style={styles.nextButton}><Text style={styles.nextText}>다음 모양 →</Text></Pressable>}
    </View>
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { width: '100%', padding: 12, borderRadius: 22, borderWidth: 1, borderColor: '#E9DEBF', backgroundColor: '#FFF9EB', alignItems: 'center' },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { width: '100%', marginTop: 5, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  referenceCard: { width: '100%', marginTop: 14, padding: 10, borderRadius: 17, borderWidth: 1, borderColor: '#E1DDCE', backgroundColor: '#FFFFFF', alignItems: 'center' },
  label: { alignSelf: 'flex-start', fontFamily: fonts.bold, fontSize: 17, color: colors.ink, includeFontPadding: false },
  boardTitle: { alignSelf: 'stretch', marginTop: 18, marginBottom: 9, fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  board: { overflow: 'hidden', borderRadius: 16, borderWidth: 2, borderColor: '#B8B9AF', backgroundColor: '#FFFFFF' },
  feedback: { width: '100%', minHeight: 56, marginTop: 13, fontFamily: fonts.bold, fontSize: 18, lineHeight: 28, color: '#675E46', includeFontPadding: false },
  correctText: { color: '#356F3A' },
  wrongText: { color: '#AA443A' },
  footer: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  progress: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  nextButton: { minHeight: 48, paddingHorizontal: 14, borderRadius: 13, backgroundColor: '#FFDA70', alignItems: 'center', justifyContent: 'center' },
  nextText: { fontFamily: fonts.bold, fontSize: 16, color: '#5C4A24', includeFontPadding: false },
});
