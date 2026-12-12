import { useQuestionMistake } from './QuestionOutcomeContext';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import Svg, { Line } from 'react-native-svg';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { AntInstrumentIcon } from './AntInstrumentIcon';

const originalAnts = [0, 1, 2, 3] as const;
const originalShadows = [1, 3, 0, 2] as const;
const lineColors = ['#6E9E71', '#DCA64D', '#BA789B', '#6D8CB8'] as const;

export function Spatial15Matching({ ants = originalAnts, shadows = originalShadows, disabled = false, onResponseChange }: {
  ants?: readonly number[]; shadows?: readonly number[]; disabled?: boolean; onResponseChange: (value: string) => void;
}) {
  const reportMistake = useQuestionMistake();
  const drawingTouch = useDrawingScrollLock(!disabled);
  const { contentWidth, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [selectedAnt, setSelectedAnt] = useState<number | null>(null);
  const [matches, setMatches] = useState<(number | null)[]>([null, null, null, null]);
  const [feedback, setFeedback] = useState('');
  const [isCorrect, setIsCorrect] = useState(false);
  const [dragPoint, setDragPoint] = useState<{ x: number; y: number } | null>(null);
  const boardRef = useRef<View>(null);
  const dragFrom = useRef<number | null>(null);
  const touchStart = useRef({ x: 0, y: 0 });
  const boardOrigin = useRef({ x: 0, y: 0 });
  const boardWidth = fitActivityBoard(Math.min(availableWidth || contentWidth, contentWidth), tablet ? 640 : 480, 30);
  const rowHeight = Math.max(104, Math.min(tablet ? 140 : 128, boardWidth * 0.28));
  const boardHeight = rowHeight * 4;
  const columnWidth = boardWidth * 0.37;
  const matchedCount = matches.filter(value => value !== null).length;

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function selectAnt(index: number) {
    if (disabled) return;
    if (matches[index] !== null) {
      setFeedback('이 개미는 이미 그림자와 연결했어요.');
      setIsCorrect(true);
      return;
    }
    setSelectedAnt(index);
    setFeedback(`${index + 1}번째 개미를 골랐어요. 맞는 그림자까지 직선을 그어보세요.`);
    setIsCorrect(true);
  }

  function connect(antIndex: number, shadowIndex: number) {
    if (disabled) return;
    if (matches[antIndex] !== null || matches.includes(shadowIndex)) {
      setFeedback('이미 연결한 그림이에요. 다른 그림자를 골라주세요.');
      setIsCorrect(false);
      return;
    }
    if (ants[antIndex] !== shadows[shadowIndex]) {
      reportMistake();
      setFeedback('오답이에요. 악기 모양을 다시 살펴보고 이어보세요.');
      setIsCorrect(false);
      return;
    }
    const next = [...matches];
    next[antIndex] = shadowIndex;
    setMatches(next);
    setSelectedAnt(null);
    const finished = next.every(value => value !== null);
    setFeedback(finished ? '정답이에요! 네 개미의 그림자를 모두 찾았어요.' : '정답이에요! 직선으로 연결됐어요. 다음 개미도 이어보세요.');
    setIsCorrect(true);
    onResponseChange(finished ? JSON.stringify({ matches: next }) : '');
    void playSound(finished ? 'complete' : 'correct');
  }

  function startLine(index: number, event: GestureResponderEvent) {
    if (disabled || matches[index] !== null) return;
    dragFrom.current = index;
    touchStart.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
    boardRef.current?.measureInWindow((x, y) => { boardOrigin.current = { x, y }; });
    setSelectedAnt(index);
  }

  function startFromBoard(event: GestureResponderEvent) {
    const { locationX, locationY } = event.nativeEvent;
    if (locationX < columnWidth && locationY >= 0 && locationY < boardHeight) {
      startLine(Math.floor(locationY / rowHeight), event);
    }
  }

  function moveLine(event: GestureResponderEvent) {
    if (dragFrom.current === null) return;
    setDragPoint({
      x: Math.max(columnWidth, Math.min(boardWidth - columnWidth, event.nativeEvent.pageX - boardOrigin.current.x)),
      y: Math.max(0, Math.min(boardHeight, event.nativeEvent.pageY - boardOrigin.current.y)),
    });
  }

  function finishLine(event: GestureResponderEvent) {
    const antIndex = dragFrom.current;
    dragFrom.current = null;
    setDragPoint(null);
    const finishAt = (x: number, y: number) => {
      if (antIndex === null) {
        if (selectedAnt !== null && x >= boardWidth - columnWidth && y >= 0 && y < boardHeight)
          connect(selectedAnt, Math.floor(y / rowHeight));
        return;
      }
      if (x < columnWidth + 12) {
        selectAnt(antIndex);
        return;
      }
      if (x < boardWidth - columnWidth - 12 || x > boardWidth + 12 || y < 0 || y >= boardHeight) {
        setFeedback('오른쪽 그림자 칸까지 직선을 이어주세요.');
        setIsCorrect(false);
        return;
      }
      connect(antIndex, Math.floor(y / rowHeight));
    };
    if (boardRef.current) boardRef.current.measureInWindow((x, y) => finishAt(event.nativeEvent.pageX - x, event.nativeEvent.pageY - y));
    else finishAt(event.nativeEvent.pageX - boardOrigin.current.x, event.nativeEvent.pageY - boardOrigin.current.y);
  }

  function reset() {
    if (disabled) return;
    dragFrom.current = null;
    setDragPoint(null);
    setSelectedAnt(null);
    setMatches([null, null, null, null]);
    setFeedback('처음부터 다시 이어보세요.');
    setIsCorrect(true);
    onResponseChange('');
  }

  return <View style={styles.card} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    <Text style={styles.title}>개미와 그림자를 직선으로 이어요</Text>
    <Text style={styles.help}>왼쪽 개미에서 같은 악기를 연주하는 오른쪽 그림자까지 손가락으로 직선을 그어보세요.</Text>
    <View style={[styles.labels, { width: boardWidth }]}><Text style={styles.label}>개미</Text><Text style={styles.label}>그림자</Text></View>
    <DrawingGestureSurface enabled={!disabled}>
      <View ref={boardRef} {...drawingTouch} style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled ? 'auto' : 'none' } as ViewStyle]}
        onResponderGrant={startFromBoard}
        onMoveShouldSetResponderCapture={event => dragFrom.current !== null && Math.hypot(
          event.nativeEvent.pageX - touchStart.current.x, event.nativeEvent.pageY - touchStart.current.y) > 10}
        onResponderMove={moveLine} onResponderRelease={finishLine}
        onResponderTerminate={() => { dragFrom.current = null; setDragPoint(null); drawingTouch.onTouchCancel(); }}
        onResponderTerminationRequest={() => false}>
        <Svg width={boardWidth} height={boardHeight} style={styles.lines} pointerEvents="none" accessible={false}>
          {matches.map((target, index) => target === null ? null : <Line key={index}
            x1={columnWidth} y1={rowHeight * (index + 0.5)}
            x2={boardWidth - columnWidth} y2={rowHeight * (target + 0.5)}
            stroke={lineColors[index]} strokeWidth={5} strokeLinecap="round" />)}
          {selectedAnt !== null && <Line x1={columnWidth} y1={rowHeight * (selectedAnt + 0.5)}
            x2={dragPoint?.x ?? boardWidth / 2} y2={dragPoint?.y ?? rowHeight * (selectedAnt + 0.5)}
            stroke={lineColors[selectedAnt]} strokeWidth={4} strokeDasharray={dragPoint ? undefined : '7 6'} strokeLinecap="round" />}
        </Svg>
        <View style={styles.columns}>
          <View style={{ width: columnWidth }}>
            {ants.map((picture, index) => <Pressable key={index} accessibilityRole="button"
              accessibilityLabel={`${index + 1}번째 개미${matches[index] !== null ? ', 연결 완료' : ''}`}
              accessibilityState={{ selected: selectedAnt === index, disabled }} disabled={disabled}
              onPressIn={event => startLine(index, event)} onPress={() => { dragFrom.current = null; selectAnt(index); }}
              style={[styles.pictureButton, { height: rowHeight - 8 }, selectedAnt === index && styles.selected, matches[index] !== null && styles.matched]}>
              <AntInstrumentIcon kind={picture} size={90} />
              <View style={[styles.leftDot, matches[index] !== null && { backgroundColor: lineColors[index] }]} />
            </Pressable>)}
          </View>
          <View style={{ width: columnWidth }}>
            {shadows.map((picture, index) => <Pressable key={index} accessibilityRole="button"
              accessibilityLabel={`${index + 1}번째 그림자${matches.includes(index) ? ', 연결 완료' : ''}`}
              accessibilityState={{ selected: matches.includes(index), disabled }} disabled={disabled}
              onPress={() => selectedAnt === null ? (setFeedback('먼저 왼쪽 개미를 골라주세요.'), setIsCorrect(false)) : connect(selectedAnt, index)}
              style={[styles.pictureButton, { height: rowHeight - 8 }, matches.includes(index) && styles.matched]}>
              <View style={[styles.rightDot, matches.includes(index) && { backgroundColor: lineColors[matches.indexOf(index)] }]} />
              <AntInstrumentIcon kind={picture} shadow size={90} />
            </Pressable>)}
          </View>
        </View>
      </View>
    </DrawingGestureSurface>
    <View style={styles.footer}><Text style={styles.progress}>{matchedCount} / 4개 연결</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="연결 처음부터 다시 하기" disabled={disabled || matchedCount === 0}
        onPress={reset} style={[styles.reset, (disabled || matchedCount === 0) && styles.resetDisabled]}>
        <Text style={styles.resetText}>다시 하기</Text>
      </Pressable></View>
    {!!feedback && <Text accessibilityLiveRegion="polite" style={[styles.feedback, isCorrect ? styles.correct : styles.incorrect]}>{feedback}</Text>}
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { width: '100%', padding: 14, borderRadius: 20, borderWidth: 1, borderColor: '#E9DEBF', backgroundColor: '#FFFAEE', alignItems: 'center' },
  title: { alignSelf: 'stretch', fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { alignSelf: 'stretch', marginTop: 5, marginBottom: 14, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 },
  label: { width: '37%', textAlign: 'center', fontFamily: fonts.bold, fontSize: 17, color: colors.ink, includeFontPadding: false },
  board: { position: 'relative', borderRadius: 16, borderWidth: 1, borderColor: '#E5DFC9', backgroundColor: '#FFFFFF' },
  lines: { position: 'absolute', top: 0, left: 0 },
  columns: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'space-between' },
  pictureButton: { position: 'relative', margin: 4, padding: 4, alignItems: 'center', justifyContent: 'center', borderRadius: 13, borderWidth: 2, borderColor: '#DCDDCB', backgroundColor: '#FFFFFF' },
  picture: { width: '100%', height: '100%' },
  selected: { borderColor: '#D59E32', backgroundColor: '#FFF1CB' },
  matched: { borderColor: '#76A36B', backgroundColor: '#EFF8EB' },
  leftDot: { position: 'absolute', right: -9, top: '50%', marginTop: -8, width: 16, height: 16, borderRadius: 8, backgroundColor: '#D0B964', borderWidth: 2, borderColor: '#FFFFFF' },
  rightDot: { position: 'absolute', left: -9, top: '50%', marginTop: -8, width: 16, height: 16, borderRadius: 8, backgroundColor: '#D0B964', borderWidth: 2, borderColor: '#FFFFFF' },
  footer: { alignSelf: 'stretch', marginTop: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progress: { fontFamily: fonts.bold, fontSize: 18, color: '#5E683E', includeFontPadding: false },
  reset: { minHeight: 46, paddingHorizontal: 15, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFE7AA' },
  resetDisabled: { opacity: 0.5 },
  resetText: { fontFamily: fonts.bold, fontSize: 15, color: '#634E28', includeFontPadding: false },
  feedback: { alignSelf: 'stretch', marginTop: 11, fontFamily: fonts.bold, fontSize: 20, lineHeight: 32, includeFontPadding: false },
  correct: { color: '#3D7041' },
  incorrect: { color: '#A3443A' },
});

const tabletStyles = {
  reset: { minHeight: 54 },
};
