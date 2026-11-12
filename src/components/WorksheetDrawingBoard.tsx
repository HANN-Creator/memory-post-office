import { useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { fonts } from '../theme';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';

type Point = { x: number; y: number };
type Stroke = { id: number; points: Point[] };
type Props = {
  width: number;
  height: number;
  guide: ReactNode;
  accessibilityLabel: string;
  strokeColor?: string;
  disabled?: boolean;
  onChanged?: (hasMarks: boolean) => void;
};

function pathFor(points: Point[]) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y} l 0.1 0.1`;
  return `M ${points.map(point => `${point.x} ${point.y}`).join(' L ')}`;
}

export function WorksheetDrawingBoard({ width, height, guide, accessibilityLabel, strokeColor = '#EF7D58', disabled = false, onChanged }: Props) {
  const drawingTouch = useDrawingScrollLock(!disabled);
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
    <DrawingGestureSurface enabled={!disabled}>
    <View accessible accessibilityLabel={accessibilityLabel}
      {...drawingTouch}
      style={[styles.board, { width, height, touchAction: disabled ? 'auto' : 'none' } as ViewStyle]}
      onStartShouldSetResponder={() => !disabled}
      onMoveShouldSetResponder={() => !disabled}
      onResponderTerminationRequest={() => false}
      onResponderGrant={begin}
      onResponderMove={move}
      onResponderRelease={end}
      onResponderTerminate={() => { active.current = null; drawingTouch.onTouchCancel(); }}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>{guide}</View>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
        {strokes.map(stroke => <Path key={stroke.id} d={pathFor(stroke.points)} fill="none" stroke={strokeColor} strokeWidth={Math.max(4, width / 74)} strokeLinecap="round" strokeLinejoin="round" opacity={0.93} />)}
      </Svg>
    </View>
    </DrawingGestureSurface>
    {!disabled && <Pressable accessibilityRole="button" accessibilityLabel="표시한 선 모두 지우기" onPress={clear} style={({ pressed }) => [styles.clear, pressed && styles.pressed]}>
      <Text style={styles.clearText}>표시 지우기</Text>
    </Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  board: { alignSelf: 'center', overflow: 'hidden', borderRadius: 22, borderWidth: 2, borderColor: '#E5D8B7', backgroundColor: '#FFFEF8' },
  clear: { minHeight: 50, alignItems: 'center', justifyContent: 'center', marginTop: 10, borderRadius: 16, backgroundColor: '#F0F1E8' },
  clearText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#687159', includeFontPadding: false },
  pressed: { opacity: 0.76 },
});
