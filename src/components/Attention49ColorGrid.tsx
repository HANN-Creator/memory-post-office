import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { playSound } from '../features/sound/sounds';
import { numberColorPalette as palette, originalNumberColorGrids } from '../data/numberColorGrid';
import { colors, fonts } from '../theme';

export function Attention49ColorGrid({ disabled = false, onResponseChange, grids = originalNumberColorGrids }: {
  disabled?: boolean; onResponseChange: (value: string) => void; grids?: readonly (readonly number[])[];
}) {
  const { contentWidth, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const gridWidth = fitActivityBoard(contentWidth, tablet ? 414 : 300, 28);
  const cellSize = (gridWidth - 16) / 3;
  const [gridIndex, setGridIndex] = useState(1);
  const [selected, setSelected] = useState(1);
  const [filled, setFilled] = useState<Record<number, number[]>>({});
  const [feedback, setFeedback] = useState('색을 고른 뒤 같은 숫자 칸을 터치하세요.');
  const lastGrid = grids.length - 1;
  const complete = (filled[lastGrid]?.length || 0) === 9;
  const currentFilled = filled[gridIndex] || [];

  useEffect(() => {
    if (currentFilled.length !== 9 || complete) return;
    const timer = setTimeout(() => {
      setGridIndex(index => index + 1);
      setFeedback('다음 칸도 같은 방법으로 칠해 보세요.');
    }, 750);
    return () => clearTimeout(timer);
  }, [currentFilled.length, gridIndex, complete]);

  function colorCell(index: number) {
    if (disabled || complete || currentFilled.includes(index)) return;
    const number = grids[gridIndex][index];
    if (selected !== number) {
      setFeedback(`${number}번 칸이에요. 위에서 ${number}번 색을 골라보세요.`);
      return;
    }
    const next = [...currentFilled, index];
    setFilled(previous => ({ ...previous, [gridIndex]: next }));
    setFeedback(next.length === 9 ? (gridIndex === lastGrid ? '아홉 칸을 모두 색칠했어요. 9개의 표를 완성했어요!' : `${gridIndex}번째 표를 완성했어요!`) : `좋아요! ${next.length} / 9칸 칠했어요.`);
    if (next.length === 9) {
      void playSound('correct');
      if (gridIndex === lastGrid) onResponseChange('숫자 색칠: 예시 1개와 문제 8개를 모두 완성함');
    }
  }

  return <View style={styles.container}>
    <Text style={styles.heading}>숫자를 색으로 칠해요</Text>
    <Text style={styles.help}>예시를 보고 나머지 표도 숫자에 맞는 색으로 칠해 보세요.</Text>
    <View style={styles.legend}>{palette.map(item => <Pressable key={item.number} accessibilityRole="button" accessibilityLabel={`${item.number}번 ${item.name}색 선택`} accessibilityState={{ selected: selected === item.number }} disabled={disabled || complete}
      onPress={() => setSelected(item.number)} style={[styles.swatch, tablet && contentWidth >= 800 && styles.tabletSwatch, selected === item.number && styles.selectedSwatch]}>
      <View style={[styles.swatchColor, { backgroundColor: item.color }]}><Text style={[styles.swatchNumber, { color: item.text }]}>{item.number}</Text></View>
      <Text style={styles.swatchName}>{item.name}</Text>
    </Pressable>)}</View>
    <Text accessibilityLiveRegion="polite" style={styles.selectedLabel}>선택한 색: {palette[selected - 1].name}</Text>
    <View style={styles.exampleRow}>
      <Text style={styles.exampleTitle}>색칠 예시</Text>
      <View style={styles.exampleGrid}>{grids[0].map((number, index) => <View key={index} style={[styles.exampleCell, { backgroundColor: palette[number - 1].color }]}><Text style={[styles.exampleNumber, { color: palette[number - 1].text }]}>{number}</Text></View>)}</View>
    </View>
    <Text style={styles.progress}>{complete ? '모든 표를 완성했어요!' : `${gridIndex} / ${lastGrid}번째 표 · 색칠한 칸 ${currentFilled.length} / 9개`}</Text>
    <View style={[styles.grid, { width: gridWidth }]}>{grids[gridIndex].map((number, index) => {
      const isFilled = currentFilled.includes(index);
      const color = palette[number - 1];
      return <Pressable key={`${gridIndex}-${index}`} accessibilityRole="button" accessibilityLabel={`${Math.floor(index / 3) + 1}행 ${index % 3 + 1}열, 숫자 ${number}${isFilled ? ', 색칠 완료' : ''}`} disabled={disabled || complete}
        onPress={() => colorCell(index)} style={[styles.cell, { width: cellSize, height: cellSize }, isFilled && { backgroundColor: color.color }]}>
        <Text style={[styles.cellNumber, isFilled && { color: color.text }]}>{number}</Text>
      </Pressable>;
    })}</View>
    <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>
  </View>;
}

const baseStyles = StyleSheet.create({
  container: { padding: 13, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  legend: { marginTop: 15, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5 },
  swatch: { width: '31%', minHeight: 71, padding: 4, alignItems: 'center', borderRadius: 11, borderWidth: 2, borderColor: 'transparent' },
  tabletSwatch: { width: 83 },
  selectedSwatch: { borderColor: '#D0954F', backgroundColor: '#FFF0CD' },
  swatchColor: { width: 42, height: 42, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  swatchNumber: { fontFamily: fonts.bold, fontSize: 21, includeFontPadding: false },
  swatchName: { marginTop: 2, fontFamily: fonts.medium, fontSize: 16, color: colors.body, includeFontPadding: false },
  selectedLabel: { marginTop: 9, fontFamily: fonts.bold, fontSize: 18, color: '#275D36', textAlign: 'center' },
  exampleRow: { marginTop: 15, padding: 11, borderRadius: 15, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 17 },
  exampleTitle: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  exampleGrid: { width: 114, flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  exampleCell: { width: 36, height: 36, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  exampleNumber: { fontFamily: fonts.bold, fontSize: 18, includeFontPadding: false },
  progress: { marginTop: 18, marginBottom: 10, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: '#557853', includeFontPadding: false },
  grid: { alignSelf: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { borderRadius: 14, borderWidth: 2, borderColor: '#BEC4B7', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  cellNumber: { fontFamily: fonts.bold, fontSize: 35, color: colors.ink, includeFontPadding: false },
  feedback: { minHeight: 50, marginTop: 15, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.body, includeFontPadding: false },
});

const tabletStyles = { cell: { borderRadius: 18 }, swatch: { minHeight: 70 }, exampleRow: { padding: 16 } };
