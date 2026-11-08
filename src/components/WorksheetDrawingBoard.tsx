import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type GestureResponderEvent, type ImageSourcePropType, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { fonts } from '../theme';

type Point = { x: number; y: number };
type Stroke = { id: number; points: Point[] };
type Props = { image: ImageSourcePropType; width: number; height: number; disabled?: boolean; onChanged?: (hasMarks: boolean) => void };

function pathFor(points: Point[]) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y} l 0.1 0.1`;
  return `M ${points.map(point => `${point.x} ${point.y}`).join(' L ')}`;
}

export function WorksheetDrawingBoard({ image, width, height, disabled = false, onChanged }: Props) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const active = useRef<Point[] | null>(null);
  const nextId = useRef(1);

  function point(event: GestureResponderEvent): Point {
    return {
      x: Math.max(0, Math.min(width, event.nativeEvent.locationX)),
      y: Math.max(0, Math.min(height, event.nativeEvent.locationY)),
    };
  }

  function begin(event: GestureResponderEvent) {
    active.current = [point(event)];
    const stroke = { id: nextId.current++, points: active.current };
    setStrokes(previous => [...previous, stroke]);
    onChanged?.(true);
  }

  function move(event: GestureResponderEvent) {
    if (!active.current) return;
    active.current = [...active.current, point(event)];
    const current = active.current;
    setStrokes(previous => previous.map(stroke => stroke.id === nextId.current - 1 ? { ...stroke, points: current } : stroke));
  }

  function end(event: GestureResponderEvent) {
    move(event);
    active.current = null;
  }

  function clear() {
    active.current = null;
    setStrokes([]);
    onChanged?.(false);
  }

  return <View>
    <View accessible accessibilityLabel={disabled ? '학습지 그림' : '학습지 그림 위에 손가락이나 마우스로 표시하는 그림판'}
      style={[styles.board, { width, height, touchAction: disabled ? 'auto' : 'none' } as ViewStyle]}
      onStartShouldSetResponder={() => !disabled}
      onMoveShouldSetResponder={() => !disabled}
      onResponderTerminationRequest={() => false}
      onResponderGrant={begin}
      onResponderMove={move}
      onResponderRelease={end}
      onResponderTerminate={() => { active.current = null; }}>
      <Image source={image} style={StyleSheet.absoluteFill} resizeMode="stretch" accessible={false} />
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
        {strokes.map(stroke => <Path key={stroke.id} d={pathFor(stroke.points)} fill="none" stroke="#EF5D4A" strokeWidth={Math.max(4, width / 82)} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />)}
      </Svg>
    </View>
    {!disabled && <Pressable accessibilityRole="button" accessibilityLabel="표시한 선 모두 지우기" onPress={clear} style={({ pressed }) => [styles.clear, pressed && styles.pressed]}>
      <Text style={styles.clearText}>표시 지우기</Text>
    </Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  board: { alignSelf: 'center', overflow: 'hidden', borderRadius: 18, borderWidth: 2, borderColor: '#E5D8B7', backgroundColor: '#FFFFFF' },
  clear: { minHeight: 50, alignItems: 'center', justifyContent: 'center', marginTop: 10, borderRadius: 16, backgroundColor: '#F0F1E8' },
  clearText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#687159', includeFontPadding: false },
  pressed: { opacity: 0.76 },
});
