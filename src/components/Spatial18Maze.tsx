import { useQuestionMistake } from './QuestionOutcomeContext';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';
import { useQuestionDetail } from './QuestionAudio';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import type { WallMaze } from '../data/illustratedPractice';

type Point = { x: number; y: number };
const boardSize = 300;
const cellSize = 40;
const border = 10;
const base = ['.......', '.###.#.', '...#...', '##.#.##', '...#...', '.#####.', '.......'];
const mazes = [
  base,
  [...base].reverse(),
  base.map(row => [...row].reverse().join('')),
  [...base].reverse().map(row => [...row].reverse().join('')),
];
const starts: Point[] = [{ x: 30, y: 270 }, { x: 30, y: 30 }, { x: 270, y: 270 }, { x: 270, y: 30 }];
const goals: Point[] = [{ x: 270, y: 30 }, { x: 270, y: 270 }, { x: 30, y: 30 }, { x: 30, y: 270 }];
const originalPuzzles = mazes.map((cells, index) => ({ cells, start: starts[index], goal: goals[index] }));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

function touchesWall(cells: string[], point: Point) {
  if (point.x < border || point.x >= boardSize - border || point.y < border || point.y >= boardSize - border) return true;
  const column = Math.floor((point.x - border) / cellSize);
  const row = Math.floor((point.y - border) / cellSize);
  return cells[row]?.[column] === '#';
}

function crossesWall(cells: string[], from: Point, to: Point) {
  const steps = Math.max(1, Math.ceil(distance(from, to) / 3));
  for (let index = 1; index <= steps; index++) {
    const ratio = index / steps;
    if (touchesWall(cells, { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio })) return true;
  }
  return false;
}

export function Spatial18Maze({ puzzles = originalPuzzles, disabled = false, onResponseChange }: { puzzles?: WallMaze[]; disabled?: boolean; onResponseChange: (value: string) => void }) {
  const reportMistake = useQuestionMistake();
  const drawingTouch = useDrawingScrollLock(!disabled);
  const { contentWidth, drawingHeight, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [mazeIndex, setMazeIndex] = useState(0);
  const { cells, start, goal } = puzzles[mazeIndex];
  useQuestionDetail('출발 그림에서 도착 그림까지 벽을 건드리지 않고 선을 그어 보세요.', mazeIndex);
  const [completed, setCompleted] = useState([false, false, false, false]);
  const [path, setPath] = useState<Point[]>([]);
  const [feedback, setFeedback] = useState('출발 그림에서 손가락으로 길을 따라 그려보세요.');
  const [feedbackCorrect, setFeedbackCorrect] = useState(true);
  const pathRef = useRef<Point[]>([]);
  const drawing = useRef(false);
  const maze = { width: boardSize, height: boardSize };
  const boardWidth = fitActivityBoard(Math.min(availableWidth || contentWidth, contentWidth), Math.min(drawingHeight, tablet ? 600 : 500), 30);
  const boardHeight = Math.round(boardWidth * maze.height / maze.width);
  const completedCount = completed.filter(Boolean).length;

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function sourcePoint(event: GestureResponderEvent): Point {
    return {
      x: Math.max(0, Math.min(maze.width, event.nativeEvent.locationX * maze.width / boardWidth)),
      y: Math.max(0, Math.min(maze.height, event.nativeEvent.locationY * maze.height / boardHeight)),
    };
  }

  function begin(event: GestureResponderEvent) {
    if (disabled || completed[mazeIndex]) return;
    const point = sourcePoint(event);
    const previous = pathRef.current;
    const tip = previous.length ? previous[previous.length - 1] : start;
    if (distance(point, tip) > (previous.length ? 32 : 48) || crossesWall(cells, tip, point)) {
      setFeedback(previous.length ? '그려둔 선의 끝에서 이어주세요.' : '노란색 출발 그림에서 시작해 주세요.');
      setFeedbackCorrect(false);
      return;
    }
    drawing.current = true;
    if (!previous.length) {
      pathRef.current = [start, point];
      setPath(pathRef.current);
    }
    setFeedback('벽을 피하며 도착 그림까지 이어보세요.');
    setFeedbackCorrect(true);
  }

  function move(event: GestureResponderEvent) {
    if (!drawing.current || disabled || completed[mazeIndex]) return;
    const next = sourcePoint(event);
    const previous = pathRef.current;
    const tip = previous[previous.length - 1];
    if (distance(next, tip) < 2) return;
    if (crossesWall(cells, tip, next)) {
      drawing.current = false;
      reportMistake();
      setFeedback('벽에 닿았어요. 선 끝에서 다시 이어보세요.');
      setFeedbackCorrect(false);
      return;
    }
    pathRef.current = [...previous, next];
    setPath(pathRef.current);
    if (distance(next, goal) <= 17) {
      drawing.current = false;
      const updated = [...completed]; updated[mazeIndex] = true;
      setCompleted(updated);
      const finished = updated.every(Boolean);
      setFeedback(finished ? '정답이에요! 네 미로를 모두 통과했어요.' : '정답이에요! 도착 그림에 닿았어요. 다음 미로로 가세요.');
      setFeedbackCorrect(true);
      onResponseChange(finished ? JSON.stringify({ mazes: updated }) : '');
      void playSound(finished ? 'complete' : 'correct');
    }
  }

  function end(event: GestureResponderEvent) {
    if (!drawing.current) return;
    move(event);
    if (drawing.current) {
      drawing.current = false;
      setFeedback('도착 그림까지 선 끝에서 이어 그려보세요.');
      setFeedbackCorrect(true);
    }
  }

  function nextMaze() {
    if (!completed[mazeIndex] || mazeIndex === 3) return;
    setMazeIndex(value => value + 1);
    pathRef.current = [];
    setPath([]);
    setFeedback('출발 그림에서 손가락으로 길을 따라 그려보세요.');
    setFeedbackCorrect(true);
  }

  function clearPath() {
    if (disabled || completed[mazeIndex]) return;
    drawing.current = false;
    pathRef.current = [];
    setPath([]);
    setFeedback('출발 그림에서 다시 시작해 보세요.');
    setFeedbackCorrect(true);
  }

  const route = path.length ? `M ${path.map(point => `${point.x} ${point.y}`).join(' L ')}` : '';
  return <View style={styles.card} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    <Text style={styles.title}>미로 따라가기</Text>
    <Text style={styles.help}>출발 그림에서 도착 그림까지 벽을 건드리지 않고 길을 따라가세요. 손을 떼어도 선 끝에서 계속할 수 있어요.</Text>
    <DrawingGestureSurface enabled={!disabled && !completed[mazeIndex]}>
      <View {...drawingTouch} accessible accessibilityLabel="미로. 출발에서 도착까지 선을 그리세요."
        style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled ? 'auto' : 'none' } as ViewStyle]}
        onStartShouldSetResponder={() => !disabled && !completed[mazeIndex]}
        onMoveShouldSetResponder={() => !disabled && !completed[mazeIndex]}
        onResponderTerminationRequest={() => false}
        onResponderGrant={begin} onResponderMove={move} onResponderRelease={end}
        onResponderTerminate={() => { drawing.current = false; drawingTouch.onTouchCancel(); }}>
        <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={boardWidth} height={boardHeight} viewBox="0 0 300 300" style={StyleSheet.absoluteFill} accessible={false}>
          <Rect width={300} height={300} rx={12} fill="#F8F3E7" />
          {cells.flatMap((row, rowIndex) => [...row].map((cell, columnIndex) => <Rect
            key={`${rowIndex}-${columnIndex}`} x={border + columnIndex * cellSize + 1} y={border + rowIndex * cellSize + 1}
            width={cellSize - 2} height={cellSize - 2} rx={cell === '#' ? 7 : 2}
            fill={cell === '#' ? '#8FB084' : '#FFFFFF'} stroke={cell === '#' ? '#5F8661' : '#EFE9DC'} strokeWidth={1} />))}
          <Circle cx={start.x} cy={start.y}
            r={15} fill="#FFE08C" stroke="#B78238" strokeWidth={3} />
          <Circle cx={goal.x} cy={goal.y}
            r={15} fill="#F3A7A0" stroke="#BF6256" strokeWidth={3} />
          {!!route && <Path d={route} fill="none" stroke={completed[mazeIndex] ? '#4E9B5B' : '#EE7C57'}
            strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
        </Svg>
        </View>
      </View>
    </DrawingGestureSurface>
    <Text accessibilityLiveRegion="polite" style={[styles.feedback, feedbackCorrect ? styles.correct : styles.incorrect]}>{feedback}</Text>
    <View style={styles.footer}>
      <Text style={styles.progress}>{completedCount} / 4개 미로 정답</Text>
      {completed[mazeIndex] && mazeIndex < 3
        ? <Pressable accessibilityRole="button" onPress={nextMaze} style={styles.action}><Text style={styles.actionText}>다음 미로 →</Text></Pressable>
        : !completed[mazeIndex] && path.length > 0
          ? <Pressable accessibilityRole="button" onPress={clearPath} style={styles.action}><Text style={styles.actionText}>다시 그리기</Text></Pressable>
          : null}
    </View>
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { width: '100%', padding: 14, borderRadius: 20, borderWidth: 1, borderColor: '#E9DEBF', backgroundColor: '#FFFAEE', alignItems: 'center' },
  title: { alignSelf: 'stretch', fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { alignSelf: 'stretch', marginTop: 5, marginBottom: 13, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  board: { overflow: 'hidden', borderRadius: 16, borderWidth: 2, borderColor: '#D5D0BC', backgroundColor: '#FFFFFF' },
  feedback: { alignSelf: 'stretch', minHeight: 54, marginTop: 13, fontFamily: fonts.bold, fontSize: 20, lineHeight: 32, includeFontPadding: false },
  correct: { color: '#3D7041' },
  incorrect: { color: '#A3443A' },
  footer: { alignSelf: 'stretch', minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  progress: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  action: { minHeight: 46, paddingHorizontal: 14, borderRadius: 13, backgroundColor: '#FFDC7A', justifyContent: 'center' },
  actionText: { fontFamily: fonts.bold, fontSize: 16, color: '#654F25', includeFontPadding: false },
});
