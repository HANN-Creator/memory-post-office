import { useQuestionMistake } from './QuestionOutcomeContext';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { useQuestionDetail } from './QuestionAudio';
import type { ShapePair } from '../data/illustratedPractice';

type Shape = 'diamond' | 'star' | 'heart' | 'circle' | 'triangle' | 'square';
type Hue = 'blue' | 'orange' | 'purple' | 'red' | 'green' | 'yellow';
type Size = 's' | 'l';
type Cell = `${Shape}:${Hue}:${Size}`;
const palette: Record<Hue, string> = { blue: '#388CCB', orange: '#DE7A2D', purple: '#8F62C8', red: '#DC4149', green: '#3EA374', yellow: '#D6A532' };
const shapes: Record<Shape, string> = { diamond: '마름모', star: '별', heart: '하트', circle: '동그라미', triangle: '세모', square: '네모' };

const originalPuzzles: readonly ShapePair[] = [
  {
    left: [
      'diamond:blue:s','star:orange:s','heart:purple:s','star:red:l','heart:purple:s',
      'diamond:green:l','star:yellow:s','circle:blue:s','star:green:s','triangle:yellow:s',
      'heart:purple:s','circle:orange:s','circle:blue:l','triangle:purple:l','triangle:purple:l',
      'square:red:l','star:red:l','circle:green:l','heart:green:s','heart:green:l',
      'triangle:blue:l','heart:orange:s','triangle:green:s','heart:yellow:s','square:red:l',
    ],
    right: [
      'triangle:blue:s','star:orange:s','triangle:purple:s','star:red:l','heart:purple:s',
      'circle:green:l','triangle:yellow:s','circle:blue:s','star:green:s','triangle:yellow:s',
      'heart:purple:s','circle:orange:s','diamond:blue:l','star:purple:l','triangle:purple:l',
      'square:red:l','star:red:l','circle:green:l','heart:green:s','heart:green:s',
      'triangle:orange:l','heart:orange:s','triangle:green:s','heart:yellow:s','square:yellow:l',
    ],
  },
  {
    left: [
      'square:orange:l','circle:purple:s','heart:yellow:s','circle:yellow:l','diamond:green:l',
      'square:green:s','diamond:red:s','diamond:orange:s','triangle:blue:l','circle:orange:s',
      'circle:blue:l','square:red:s','heart:red:s','square:green:l','diamond:blue:s',
      'circle:green:l','diamond:red:l','diamond:blue:s','diamond:blue:s','diamond:orange:l',
      'square:orange:l','heart:yellow:l','square:orange:s','square:red:s','circle:yellow:s',
    ],
    right: [
      'square:yellow:l','circle:purple:l','heart:yellow:s','circle:blue:l','diamond:green:l',
      'square:yellow:s','diamond:red:l','diamond:orange:l','triangle:blue:l','circle:yellow:s',
      'circle:blue:l','square:red:s','heart:blue:s','square:green:l','diamond:blue:s',
      'circle:green:l','diamond:red:l','diamond:blue:s','diamond:blue:s','diamond:orange:s',
      'square:orange:l','heart:yellow:l','square:orange:s','square:red:s','circle:yellow:s',
    ],
  },
];

function ShapeIcon({ spec, edge }: { spec: Cell; edge: number }) {
  const [shape, hue, size] = spec.split(':') as [Shape, Hue, Size];
  const scale = size === 'l' ? 1 : 0.68;
  const fill = palette[hue];
  return <Svg width={edge} height={edge} viewBox="0 0 44 44" accessible={false}>
    {shape === 'circle' && <Circle cx={22} cy={22} r={17 * scale} fill={fill} />}
    {shape === 'square' && <Rect x={22 - 17 * scale} y={22 - 17 * scale} width={34 * scale} height={34 * scale} fill={fill} />}
    {shape === 'diamond' && <Path d={`M 22 ${22 - 19 * scale} L ${22 + 16 * scale} 22 L 22 ${22 + 19 * scale} L ${22 - 16 * scale} 22 Z`} fill={fill} />}
    {shape === 'triangle' && <Path d={`M 22 ${22 - 19 * scale} L ${22 + 19 * scale} ${22 + 16 * scale} L ${22 - 19 * scale} ${22 + 16 * scale} Z`} fill={fill} />}
    {shape === 'heart' && <Path d={`M 22 ${22 + 16 * scale} C ${22 - 20 * scale} ${22 - 4 * scale} ${22 - 18 * scale} ${22 - 17 * scale} 22 ${22 - 5 * scale} C ${22 + 18 * scale} ${22 - 17 * scale} ${22 + 20 * scale} ${22 - 4 * scale} 22 ${22 + 16 * scale} Z`} fill={fill} />}
    {shape === 'star' && <Path d={Array.from({ length: 10 }, (_, index) => {
      const angle = (index * 36 - 90) * Math.PI / 180;
      const r = (index % 2 ? 8 : 19) * scale;
      return `${index ? 'L' : 'M'} ${(22 + Math.cos(angle) * r).toFixed(1)} ${(22 + Math.sin(angle) * r).toFixed(1)}`;
    }).join(' ') + ' Z'} fill={fill} />}
  </Svg>;
}

function ShapeGrid({ cells, width, found, onPress }: { cells: Cell[]; width: number; found?: number[]; onPress?: (index: number) => void }) {
  const styles = useResponsiveTextStyles(baseStyles);
  const cellSize = (width - 24) / 5;
  return <View style={[styles.grid, { width }]}>{cells.map((spec, index) => {
    const [shape, hue] = spec.split(':') as [Shape, Hue];
    return <Pressable key={index} accessibilityRole={onPress ? 'button' : undefined} accessibilityLabel={`${Math.floor(index / 5) + 1}행 ${index % 5 + 1}열 ${hue}색 ${shapes[shape]}${found?.includes(index) ? ', 다른 곳 찾음' : ''}`}
      disabled={!onPress} onPress={() => onPress?.(index)} style={[styles.cell, { width: cellSize, height: cellSize }, found?.includes(index) && styles.found]}>
      <ShapeIcon spec={spec} edge={Math.floor(cellSize * 0.84)} />
      {found?.includes(index) && <Text style={styles.check}>✓</Text>}
    </Pressable>;
  })}</View>;
}

export function Attention78ShapeDifferences({ puzzles = originalPuzzles, disabled = false, onResponseChange }: { puzzles?: readonly ShapePair[]; disabled?: boolean; onResponseChange: (value: string) => void }) {
  const reportMistake = useQuestionMistake();
  const { contentWidth, fontScale, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const sideBySide = contentWidth >= 620 && fontScale <= 1.25;
  const available = contentWidth - 26;
  const gridWidth = fitActivityBoard(sideBySide ? (available - 16) / 2 : available, tablet ? 440 : 400);
  const [puzzleIndex, setPuzzleIndex] = useState(0);
  useQuestionDetail('두 그림을 비교해 모양, 색, 크기가 다른 칸 아홉 개를 찾아보세요.', puzzleIndex);
  const [found, setFound] = useState<Record<number, number[]>>({});
  const [feedback, setFeedback] = useState('두 그림을 비교해 다른 칸을 눌러 보세요.');
  const currentFound = found[puzzleIndex] || [];
  const complete = (found[1]?.length || 0) === 9;
  const puzzle = puzzles[puzzleIndex];

  useEffect(() => {
    if (puzzleIndex !== 0 || currentFound.length !== 9) return;
    const timer = setTimeout(() => {
      setPuzzleIndex(1);
      setFeedback('두 번째 그림에서도 다른 곳 9개를 찾아보세요.');
    }, 850);
    return () => clearTimeout(timer);
  }, [currentFound.length, puzzleIndex]);

  function select(index: number) {
    if (disabled || currentFound.includes(index) || complete) return;
    if (puzzle.left[index] === puzzle.right[index]) {
      reportMistake();
      setFeedback('이 칸은 두 그림에서 같아요. 다른 칸을 찾아보세요.');
      return;
    }
    const next = [...currentFound, index];
    setFound(previous => ({ ...previous, [puzzleIndex]: next }));
    setFeedback(next.length === 9 ? (puzzleIndex === 1 ? '두 그림에서 다른 곳 18개를 모두 찾았어요!' : '첫 번째 그림에서 9개를 모두 찾았어요!') : `${next.length} / 9개 찾았어요.`);
    if (puzzleIndex === 1 && next.length === 9) onResponseChange('78번 틀린 그림 찾기: 두 쌍에서 각각 9개씩 찾음');
    void playSound('correct');
  }

  return <View style={styles.container}>
    <Text style={styles.heading}>틀린 그림 찾기</Text>
    <Text style={styles.help}>두 그림은 거의 같아요. 모양·색·크기가 다른 칸을 찾아보세요.</Text>
    <Text style={styles.progress}>{currentFound.length} / 9개 찾음</Text>
    <View style={sideBySide && styles.pair}>
      <View style={sideBySide && styles.panel}>
        <Text style={styles.gridLabel}>기준 그림</Text>
        <ShapeGrid cells={puzzles[puzzleIndex].left} width={gridWidth} />
      </View>
      <View style={sideBySide && styles.panel}>
        <Text style={styles.gridLabel}>다른 곳을 눌러요</Text>
        <ShapeGrid cells={puzzles[puzzleIndex].right} width={gridWidth} found={currentFound} onPress={select} />
      </View>
    </View>
    <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>
  </View>;
}

const baseStyles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  progress: { marginTop: 12, fontFamily: fonts.bold, fontSize: 20, color: '#59805B', includeFontPadding: false },
  pair: { flexDirection: 'row', gap: 16 },
  panel: { flex: 1, minWidth: 0 },
  gridLabel: { marginTop: 16, marginBottom: 7, fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  grid: { alignSelf: 'center', padding: 4, flexDirection: 'row', flexWrap: 'wrap', gap: 3, borderRadius: 13, borderWidth: 2, borderColor: '#D4D6D1', backgroundColor: '#FFFFFF' },
  cell: { borderRadius: 6, borderWidth: 1, borderColor: '#E2E4E1', backgroundColor: '#F9FAF9', alignItems: 'center', justifyContent: 'center' },
  found: { borderWidth: 3, borderColor: '#6BAC59', backgroundColor: '#EAF3DF' },
  check: { position: 'absolute', top: 0, right: 2, fontFamily: fonts.bold, fontSize: 15, color: '#328243' },
  feedback: { minHeight: 52, marginTop: 14, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.body, includeFontPadding: false },
});
