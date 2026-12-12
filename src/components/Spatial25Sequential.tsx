import { useQuestionMistake } from './QuestionOutcomeContext';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';
import { useQuestionDetail } from './QuestionAudio';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';

type Point = { x: number; y: number };
type Feedback = { correct: boolean; message: string };
const boardSize = 600;
const dotColors = ['#2667FF', '#2E2A4F', '#FF4900', '#2C6E4A', '#D90267', '#820263', '#FFD401'];
// Original worksheet 25's three answer panels, in number order (1 to 7).
const originalPuzzles: Point[][] = [
  [{ x: 185, y: 87 }, { x: 525, y: 480 }, { x: 501, y: 383 }, { x: 528, y: 191 }, { x: 250, y: 229 }, { x: 107, y: 179 }, { x: 69, y: 417 }],
  [{ x: 166, y: 107 }, { x: 106, y: 378 }, { x: 494, y: 217 }, { x: 363, y: 417 }, { x: 526, y: 431 }, { x: 254, y: 107 }, { x: 370, y: 143 }],
  [{ x: 411, y: 498 }, { x: 404, y: 381 }, { x: 323, y: 511 }, { x: 91, y: 205 }, { x: 113, y: 489 }, { x: 257, y: 103 }, { x: 147, y: 81 }],
];
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const line = (points: Point[]) => `M ${points.map(point => `${point.x} ${point.y}`).join(' L ')}`;

function segmentHit(start: Point, end: Point, center: Point, radius: number) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const ratio = lengthSquared ? Math.max(0, Math.min(1, ((center.x - start.x) * dx + (center.y - start.y) * dy) / lengthSquared)) : 0;
  return distance({ x: start.x + dx * ratio, y: start.y + dy * ratio }, center) <= radius ? ratio : null;
}

export function Spatial25Sequential({ puzzles = originalPuzzles, disabled = false, onResponseChange }: {
  puzzles?: Point[][];
  disabled?: boolean;
  onResponseChange: (value: string) => void;
}) {
  const reportMistake = useQuestionMistake();
  const drawingTouch = useDrawingScrollLock(!disabled);
  const { contentWidth, drawingHeight, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  useQuestionDetail('1번 점부터 7번 점까지 숫자 순서대로 이어 주세요.', puzzleIndex);
  const [nextNumber, setNextNumber] = useState(2);
  const nextNumberRef = useRef(2);
  const [segments, setSegments] = useState<Point[][]>([]);
  const segmentsRef = useRef<Point[][]>([]);
  const [currentPath, setCurrentPath] = useState<Point[]>([]);
  const pathRef = useRef<Point[]>([]);
  const drawing = useRef(false);
  const connectedInStroke = useRef(false);
  const [completed, setCompleted] = useState([false, false, false]);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [wrongDot, setWrongDot] = useState<number | null>(null);
  const boardWidth = fitActivityBoard(Math.min(availableWidth || contentWidth, contentWidth), Math.min(drawingHeight, tablet ? 600 : 520), 26);
  const dots = puzzles[puzzleIndex];
  const done = completed[puzzleIndex];
  const completedCount = completed.filter(Boolean).length;

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function pointFrom(event: GestureResponderEvent): Point {
    return {
      x: Math.max(0, Math.min(boardSize, event.nativeEvent.locationX * boardSize / boardWidth)),
      y: Math.max(0, Math.min(boardSize, event.nativeEvent.locationY * boardSize / boardWidth)),
    };
  }

  function start(event: GestureResponderEvent) {
    if (disabled || done) return;
    const point = pointFrom(event);
    const origin = dots[nextNumberRef.current - 2];
    const previous = pathRef.current;
    const tip = previous.length ? previous[previous.length - 1] : origin;
    if (distance(point, tip) > (previous.length ? 43 : 49)) {
      const other = dots.findIndex(dot => distance(point, dot) <= 43);
      setWrongDot(other >= 0 ? other : null);
      setFeedback({ correct: false, message: previous.length ? '그려둔 선의 끝에서 이어주세요.' : `${nextNumberRef.current - 1}번 점에서 시작해 주세요.` });
      return;
    }
    if (!previous.length) {
      pathRef.current = [origin, point];
      setCurrentPath(pathRef.current);
    }
    drawing.current = true;
    connectedInStroke.current = false;
    setWrongDot(null);
    setFeedback(null);
  }

  function move(event: GestureResponderEvent) {
    if (!drawing.current || disabled || done) return;
    const point = pointFrom(event);
    const previousPath = pathRef.current;
    const tip = previousPath[previousPath.length - 1];
    if (!tip || distance(point, tip) < 2) return;

    const originIndex = nextNumberRef.current - 2;
    const targetIndex = nextNumberRef.current - 1;
    let hit: { index: number; ratio: number } | null = null;
    dots.forEach((dot, index) => {
      if (index === originIndex) return;
      const ratio = segmentHit(tip, point, dot, index === targetIndex ? 43 : 34);
      if (ratio !== null && (!hit || ratio < hit.ratio)) hit = { index, ratio };
    });
    if (hit) {
      const hitIndex = (hit as { index: number; ratio: number }).index;
      if (hitIndex !== targetIndex) {
        drawing.current = false;
        pathRef.current = [];
        setCurrentPath([]);
        reportMistake();
        setWrongDot(hitIndex);
        setFeedback({ correct: false, message: `순서가 달라요. 다음은 ${nextNumberRef.current}번 점을 이어주세요.` });
        return;
      }
      const finishedPath = [...previousPath, dots[targetIndex]];
      connectedInStroke.current = true;
      const nextSegments = [...segmentsRef.current, finishedPath];
      segmentsRef.current = nextSegments;
      setSegments(nextSegments);
      setWrongDot(null);
      void playSound(targetIndex === 6 ? 'complete' : 'correct');
      if (targetIndex === 6) {
        drawing.current = false;
        pathRef.current = [];
        setCurrentPath([]);
        const nextCompleted = [...completed];
        nextCompleted[puzzleIndex] = true;
        setCompleted(nextCompleted);
        const allDone = nextCompleted.every(Boolean);
        setFeedback({ correct: true, message: allDone ? '정답이에요! 세 그림을 모두 순서대로 이었어요.' : '정답이에요! 1번부터 7번까지 모두 이었어요. 다음 그림으로 가세요.' });
        onResponseChange(allDone ? JSON.stringify({ connected: nextCompleted }) : '');
      } else {
        const following = nextNumberRef.current + 1;
        nextNumberRef.current = following;
        setNextNumber(following);
        pathRef.current = [dots[targetIndex]];
        setCurrentPath(pathRef.current);
        setFeedback({ correct: true, message: `좋아요! 다음은 ${following}번 점으로 이어주세요.` });
      }
      return;
    }
    pathRef.current = [...previousPath, point];
    setCurrentPath(pathRef.current);
  }

  function end(event: GestureResponderEvent) {
    if (!drawing.current) return;
    move(event);
    if (drawing.current) {
      drawing.current = false;
      if (!connectedInStroke.current)
        setFeedback({ correct: true, message: `선을 이어서 ${nextNumberRef.current}번 점까지 그려보세요.` });
    }
    connectedInStroke.current = false;
  }

  function resetLine() {
    drawing.current = false;
    connectedInStroke.current = false;
    pathRef.current = [];
    setCurrentPath([]);
    setWrongDot(null);
    setFeedback(null);
  }

  function nextPuzzle() {
    if (!done || puzzleIndex >= puzzles.length - 1) return;
    setPuzzleIndex(index => index + 1);
    nextNumberRef.current = 2;
    setNextNumber(2);
    segmentsRef.current = [];
    setSegments([]);
    pathRef.current = [];
    setCurrentPath([]);
    drawing.current = false;
    connectedInStroke.current = false;
    setWrongDot(null);
    setFeedback(null);
  }

  return <View style={styles.card} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    <Text style={styles.title}>색 점을 순서대로 이어요</Text>
    <Text style={styles.help}>1번 점에서 손가락으로 선을 그어 2번, 3번… 7번까지 이어주세요. 손을 떼면 선 끝에서 이어 그릴 수 있어요.</Text>
    <View style={styles.stepRow}>
      <Text style={styles.next}>{done ? '이 그림 완성!' : `${nextNumber - 1} → ${nextNumber} 연결`}</Text></View>
    <DrawingGestureSurface enabled={!disabled && !done}>
      <View {...drawingTouch} accessible accessibilityRole="button"
        accessibilityLabel={done ? '1번부터 7번까지 연결 완료' : `${nextNumber - 1}번에서 ${nextNumber}번까지 직접 선을 그으세요.`}
        style={[styles.board, { width: boardWidth, height: boardWidth, touchAction: disabled ? 'auto' : 'none' } as ViewStyle]}
        onStartShouldSetResponder={() => !disabled && !done}
        onMoveShouldSetResponder={() => !disabled && !done}
        onResponderTerminationRequest={() => false}
        onResponderGrant={start} onResponderMove={move} onResponderRelease={end}
        onResponderTerminate={() => { drawing.current = false; drawingTouch.onTouchCancel(); }}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Svg width={boardWidth} height={boardWidth} viewBox="0 0 600 600" accessible={false}>
            {segments.map((path, index) => <Path key={index} d={line(path)} fill="none" stroke="#535B56" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />)}
            {currentPath.length > 1 && <Path d={line(currentPath)} fill="none" stroke="#687A70" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
            {!done && <Circle cx={dots[nextNumber - 1].x} cy={dots[nextNumber - 1].y} r={49} fill="none" stroke="#F3BB48" strokeWidth={7} />}
            {wrongDot !== null && <Circle cx={dots[wrongDot].x} cy={dots[wrongDot].y} r={50} fill="none" stroke="#D94E43" strokeWidth={8} />}
            {dots.map((dot, index) => <Circle key={`dot-${index}`} cx={dot.x} cy={dot.y} r={36} fill={dotColors[index]} />)}
            {dots.map((dot, index) => <SvgText key={`number-${index}`} x={dot.x} y={dot.y + 15}
              textAnchor="middle" fontSize={44} fontWeight="bold" fill={index === 6 ? '#3A3020' : '#FFFFFF'}>{index + 1}</SvgText>)}
          </Svg>
        </View>
      </View>
    </DrawingGestureSurface>
    <Text accessibilityLiveRegion="polite" style={[styles.feedback, feedback?.correct ? styles.correct : feedback ? styles.incorrect : null]}>
      {feedback?.message ?? '노란 테두리의 다음 번호까지 선을 그려보세요.'}
    </Text>
    <View style={styles.footer}><Text style={styles.progress}>{completedCount} / {puzzles.length}개 그림 완성</Text>
      {done && puzzleIndex < puzzles.length - 1
        ? <Pressable accessibilityRole="button" onPress={nextPuzzle} style={styles.action}><Text style={styles.actionText}>다음 그림 →</Text></Pressable>
        : !done && currentPath.length > 1
          ? <Pressable accessibilityRole="button" onPress={resetLine} style={styles.action}><Text style={styles.actionText}>현재 선 다시 그리기</Text></Pressable>
          : null}
    </View>
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { width: '100%', padding: 12, borderRadius: 20, borderWidth: 1, borderColor: '#E9DEBF', backgroundColor: '#FFFAEE', alignItems: 'center' },
  title: { alignSelf: 'stretch', fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { alignSelf: 'stretch', marginTop: 5, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  stepRow: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginTop: 15, marginBottom: 10 },
  next: { fontFamily: fonts.bold, fontSize: 18, color: '#866124', includeFontPadding: false },
  board: { borderWidth: 2, borderColor: '#BABCB6', borderRadius: 17, backgroundColor: '#FFFFFF', overflow: 'hidden' },
  feedback: { alignSelf: 'stretch', minHeight: 54, marginTop: 12, fontFamily: fonts.bold, fontSize: 20, lineHeight: 32, color: '#665C40', includeFontPadding: false },
  correct: { color: '#3D7041' },
  incorrect: { color: '#A3443A' },
  footer: { alignSelf: 'stretch', minHeight: 48, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  progress: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  action: { minHeight: 48, paddingHorizontal: 14, borderRadius: 13, backgroundColor: '#FFDC7A', justifyContent: 'center' },
  actionText: { fontFamily: fonts.bold, fontSize: 16, color: '#654F25', includeFontPadding: false },
});
