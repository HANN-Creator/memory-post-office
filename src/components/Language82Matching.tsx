import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import Svg, { Line } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';
import { wordChoiceGlyphs, worksheetAtlases } from '../data/worksheetAtlases';
import { ingredientMatchInstruction, originalIngredientMatch, type IngredientMatch } from '../data/ingredientMatching';
import { WorksheetAtlasPiece } from './WorksheetAtlasPiece';
import { useQuestionDetail } from './QuestionAudio';

const lineColors = ['#71A96C', '#DDAA44', '#C5789A', '#E38758'] as const;

export function Language82Matching({ disabled = false, onResponseChange, round }: {
  disabled?: boolean; onResponseChange: (value: string) => void; round?: IngredientMatch;
}) {
  const { pictures, names } = round ?? originalIngredientMatch;
  const drawingTouch = useDrawingScrollLock(!disabled);
  const { contentWidth, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [selectedPicture, setSelectedPicture] = useState<number | null>(null);
  const [matches, setMatches] = useState<(number | null)[]>(() => pictures.map(() => null));
  const [feedback, setFeedback] = useState('');
  const [feedbackCorrect, setFeedbackCorrect] = useState(false);
  const [dragPoint, setDragPoint] = useState<{ x: number; y: number } | null>(null);
  const boardRef = useRef<View>(null);
  const dragFrom = useRef<number | null>(null);
  const touchStart = useRef({ x: 0, y: 0 });
  const boardOrigin = useRef({ x: 0, y: 0 });
  const boardWidth = fitActivityBoard(Math.min(availableWidth || contentWidth, contentWidth), tablet ? 640 : 470, 30);
  const rowHeight = Math.max(110, Math.min(tablet ? 140 : 124, boardWidth * 0.27));
  const boardHeight = rowHeight * pictures.length;
  const columnWidth = boardWidth * 0.32;
  const matchedCount = matches.filter(value => value !== null).length;
  const canReset = !disabled && (!round || matchedCount < pictures.length) && (matchedCount > 0 || selectedPicture !== null);
  useQuestionDetail(ingredientMatchInstruction);

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function selectPicture(index: number) {
    if (disabled) return;
    if (matches[index] !== null) {
      setFeedback('이 그림은 이미 알맞은 이름과 연결했어요.');
      setFeedbackCorrect(true);
      return;
    }
    setSelectedPicture(index);
    setFeedback(`${index + 1}번째 그림을 골랐어요. 오른쪽 이름을 눌러 선으로 이어보세요.`);
    setFeedbackCorrect(true);
  }

  function connect(pictureIndex: number, nameIndex: number) {
    if (disabled) return false;
    if (matches.includes(nameIndex)) {
      setFeedback('이 이름은 이미 다른 그림과 연결했어요.');
      setFeedbackCorrect(false);
      return false;
    }
    if (pictures[pictureIndex].name !== names[nameIndex]) {
      setFeedback('오답이에요. 그림을 다시 보고 다른 이름으로 이어보세요.');
      setFeedbackCorrect(false);
      return false;
    }
    const next = [...matches];
    next[pictureIndex] = nameIndex;
    setMatches(next);
    setSelectedPicture(null);
    const finished = next.every(value => value !== null);
    setFeedback(finished ? '정답이에요! 네 가지 재료를 모두 알맞게 이었어요.' : '정답이에요! 선이 이어졌어요. 다음 그림도 골라보세요.');
    setFeedbackCorrect(true);
    onResponseChange(finished ? JSON.stringify({ matches: next.map(target => names[target!]) }) : '');
    void playSound('correct');
    return true;
  }

  function selectName(index: number) {
    if (selectedPicture === null) {
      setFeedback('먼저 왼쪽 그림을 골라주세요.');
      setFeedbackCorrect(false);
      return;
    }
    connect(selectedPicture, index);
  }

  function startLine(index: number, event: GestureResponderEvent) {
    if (disabled || matches[index] !== null) return;
    dragFrom.current = index;
    touchStart.current = { x: event.nativeEvent.pageX, y: event.nativeEvent.pageY };
    boardRef.current?.measureInWindow((x, y) => { boardOrigin.current = { x, y }; });
    setSelectedPicture(index);
  }

  function moveLine(event: GestureResponderEvent) {
    if (dragFrom.current === null) return;
    const x = event.nativeEvent.pageX - boardOrigin.current.x;
    const y = event.nativeEvent.pageY - boardOrigin.current.y;
    setDragPoint({
      x: Math.max(columnWidth, Math.min(boardWidth - columnWidth / 2, x)),
      y: Math.max(0, Math.min(boardHeight, y)),
    });
  }

  function finishLine(event: GestureResponderEvent) {
    const pictureIndex = dragFrom.current;
    dragFrom.current = null;
    setDragPoint(null);
    if (pictureIndex === null) return;
    const pageX = event.nativeEvent.pageX;
    const pageY = event.nativeEvent.pageY;
    const finishAt = (x: number, y: number) => {
      if (x < boardWidth - columnWidth - 20 || x > boardWidth + 12 || y < 0 || y >= boardHeight) {
        setFeedback('오른쪽 이름 칸까지 선을 이어주세요.');
        setFeedbackCorrect(false);
        setSelectedPicture(null);
        return;
      }
      if (!connect(pictureIndex, Math.floor(y / rowHeight))) setSelectedPicture(null);
    };
    if (boardRef.current) boardRef.current.measureInWindow((x, y) => finishAt(pageX - x, pageY - y));
    else finishAt(pageX - boardOrigin.current.x, pageY - boardOrigin.current.y);
  }

  function reset() {
    if (!canReset) return;
    dragFrom.current = null;
    setDragPoint(null);
    setSelectedPicture(null);
    setMatches(pictures.map(() => null));
    setFeedback('처음부터 다시 이어보세요.');
    setFeedbackCorrect(true);
    onResponseChange('');
  }

  return <View style={styles.card} onLayout={event => setAvailableWidth(event.nativeEvent.layout.width)}>
    <Text style={styles.title}>그림과 이름을 선으로 이어요</Text>
    <Text style={styles.help}>왼쪽 그림에서 오른쪽 이름까지 손가락으로 선을 그어보세요. 그림과 이름을 차례로 눌러도 연결할 수 있어요.</Text>
    <View style={[styles.columnLabels, { width: boardWidth }]}><Text style={styles.columnLabel}>재료 그림</Text><Text style={styles.columnLabel}>재료 이름</Text></View>
    <DrawingGestureSurface enabled={!disabled}>
    <View ref={boardRef} {...drawingTouch} style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled ? 'auto' : 'none' } as ViewStyle]}
      onMoveShouldSetResponderCapture={event => dragFrom.current !== null && Math.hypot(
        event.nativeEvent.pageX - touchStart.current.x, event.nativeEvent.pageY - touchStart.current.y) > 10}
      onResponderMove={moveLine} onResponderRelease={finishLine}
      onResponderTerminate={() => { dragFrom.current = null; setDragPoint(null); setSelectedPicture(null); drawingTouch.onTouchCancel(); }}
      onResponderTerminationRequest={() => false}>
      <Svg width={boardWidth} height={boardHeight} style={styles.lines} pointerEvents="none" accessible={false}>
        {matches.map((target, pictureIndex) => target === null ? null : <Line key={pictureIndex}
          x1={columnWidth} y1={rowHeight * (pictureIndex + 0.5)}
          x2={boardWidth - columnWidth} y2={rowHeight * (target + 0.5)}
          stroke={lineColors[pictureIndex]} strokeWidth={5} strokeLinecap="round" />)}
        {selectedPicture !== null && <Line x1={columnWidth} y1={rowHeight * (selectedPicture + 0.5)}
          x2={dragPoint?.x ?? boardWidth / 2} y2={dragPoint?.y ?? rowHeight * (selectedPicture + 0.5)}
          stroke={lineColors[selectedPicture]} strokeWidth={4} strokeDasharray={dragPoint ? undefined : '7 6'} strokeLinecap="round" />}
      </Svg>
      <View style={styles.columns}>
        <View style={{ width: columnWidth }}>
          {pictures.map(({ name, symbol }, index) => <Pressable key={name} accessibilityRole="button"
            accessibilityLabel={`${index + 1}번째 재료 그림${matches[index] !== null ? ', 연결 완료' : ''}`}
            accessibilityState={{ selected: selectedPicture === index, disabled }} disabled={disabled}
            onPressIn={event => startLine(index, event)}
            onPress={() => { dragFrom.current = null; selectPicture(index); }}
            style={[styles.pictureButton, { height: rowHeight - 8 }, selectedPicture === index && styles.selectedButton, matches[index] !== null && styles.matchedButton]}>
            <View style={styles.picture} pointerEvents="none">
              <WorksheetAtlasPiece atlas={worksheetAtlases[symbol ? 'word-icons' : '82']}
                index={symbol ? wordChoiceGlyphs[symbol] : index} label={`${name} 그림`} size={Math.min(74, columnWidth - 14)} />
            </View>
            <View style={[styles.leftDot, matches[index] !== null && { backgroundColor: lineColors[index] }]} />
          </Pressable>)}
        </View>
        <View style={{ width: columnWidth }}>
          {names.map((name, index) => <Pressable key={name} accessibilityRole="button"
            accessibilityLabel={`${name} 이름${matches.includes(index) ? ', 연결 완료' : ''}`}
            accessibilityState={{ selected: matches.includes(index), disabled }} disabled={disabled}
            onPress={() => selectName(index)} style={[styles.nameButton, { height: rowHeight - 8 }, matches.includes(index) && styles.matchedButton]}>
            <View style={[styles.rightDot, matches.includes(index) && { backgroundColor: lineColors[matches.indexOf(index)] }]} />
            <Text style={styles.nameText}>{name}</Text>
          </Pressable>)}
        </View>
      </View>
    </View>
    </DrawingGestureSurface>
    <View style={styles.footerRow}>
      <Text style={styles.progress}>{matchedCount} / {pictures.length}개 연결</Text>
      <Pressable accessibilityRole="button" disabled={!canReset} onPress={reset}
        style={[styles.resetButton, !canReset && styles.resetDisabled]}>
        <Text style={styles.resetText}>처음부터</Text>
      </Pressable>
    </View>
    {!!feedback && <Text accessibilityLiveRegion="polite" style={[styles.feedback, feedbackCorrect ? styles.feedbackCorrect : styles.feedbackIncorrect]}>{feedback}</Text>}
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { width: '100%', padding: 14, borderRadius: 20, borderWidth: 1, borderColor: '#E9DEBF', backgroundColor: '#FFFAEE', alignItems: 'center' },
  title: { alignSelf: 'stretch', fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { alignSelf: 'stretch', marginTop: 5, marginBottom: 16, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  columnLabels: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 7 },
  columnLabel: { width: '32%', textAlign: 'center', fontFamily: fonts.bold, fontSize: 17, color: colors.ink, includeFontPadding: false },
  board: { position: 'relative', borderRadius: 16, borderWidth: 1, borderColor: '#E5DFC9', backgroundColor: '#FFFFFF' },
  lines: { position: 'absolute', top: 0, left: 0 },
  columns: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'space-between' },
  pictureButton: { position: 'relative', margin: 4, padding: 4, alignItems: 'center', justifyContent: 'center', borderRadius: 13, borderWidth: 2, borderColor: '#DCDDCB', backgroundColor: '#FFFFFF' },
  picture: { width: '100%', height: '100%' },
  nameButton: { position: 'relative', margin: 4, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', borderRadius: 13, borderWidth: 2, borderColor: '#DCDDCB', backgroundColor: '#F9F8F0' },
  nameText: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#2D332A', textAlign: 'center', includeFontPadding: false },
  selectedButton: { borderColor: '#D59E32', backgroundColor: '#FFF1CB' },
  matchedButton: { borderColor: '#76A36B', backgroundColor: '#EFF8EB' },
  leftDot: { position: 'absolute', right: -9, top: '50%', marginTop: -8, width: 16, height: 16, borderRadius: 8, backgroundColor: '#D0B964', borderWidth: 2, borderColor: '#FFFFFF' },
  rightDot: { position: 'absolute', left: -9, top: '50%', marginTop: -8, width: 16, height: 16, borderRadius: 8, backgroundColor: '#D0B964', borderWidth: 2, borderColor: '#FFFFFF' },
  footerRow: { alignSelf: 'stretch', marginTop: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  progress: { fontFamily: fonts.bold, fontSize: 18, color: '#5E683E', includeFontPadding: false },
  resetButton: { minHeight: 46, paddingHorizontal: 15, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFE7AA' },
  resetDisabled: { opacity: 0.5 },
  resetText: { fontFamily: fonts.bold, fontSize: 15, color: '#634E28', includeFontPadding: false },
  feedback: { alignSelf: 'stretch', marginTop: 11, fontFamily: fonts.bold, fontSize: 20, lineHeight: 32, includeFontPadding: false },
  feedbackCorrect: { color: '#3D7041' },
  feedbackIncorrect: { color: '#A3443A' },
});

const tabletStyles = {
  resetButton: { minHeight: 54 },
};
