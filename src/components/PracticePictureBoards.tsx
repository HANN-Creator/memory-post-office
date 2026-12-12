import { useQuestionMistake } from './QuestionOutcomeContext';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { PracticePart } from '../data/practiceRounds';
import { playSound } from '../features/sound/sounds';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';

type BoardProps<K> = { part: Extract<PracticePart, { kind: K }>; disabled?: boolean; onCorrect: () => void };
const wheelPositions = Array.from({ length: 8 }, (_, index) => ({
  x: 50 + 35 * Math.sin(index * Math.PI / 4),
  y: 50 - 35 * Math.cos(index * Math.PI / 4),
}));

function PaintWheelDot({ style, label, color, ready, correctColor, done, onWrong, onFill }: {
  style: StyleProp<ViewStyle>; label: string; color: string; ready: boolean; correctColor: boolean;
  done: boolean; onWrong: () => void; onFill: () => void;
}) {
  const touch = useDrawingScrollLock(ready && !done);
  const size = useRef(1);
  const previous = useRef<{ x: number; y: number } | null>(null);
  const traveled = useRef(0);
  const [ink, setInk] = useState('');
  function resume(event: GestureResponderEvent) {
    if (!correctColor) { onWrong(); return; }
    const { locationX: x, locationY: y } = event.nativeEvent;
    previous.current = { x, y };
    traveled.current = 0;
    setInk(`M ${x} ${y}`);
  }
  function paint(event: GestureResponderEvent) {
    const from = previous.current;
    if (!from || done) return;
    const { locationX: x, locationY: y } = event.nativeEvent;
    const radius = size.current / 2;
    if (Math.hypot(x - radius, y - radius) > radius - 2) return;
    traveled.current += Math.hypot(x - from.x, y - from.y);
    previous.current = { x, y };
    setInk(path => `${path} L ${x} ${y}`);
    if (traveled.current >= size.current * .8) {
      previous.current = null;
      setInk('');
      onFill();
    }
  }
  function lift() { previous.current = null; setInk(''); }
  return <View style={[style, { overflow: 'hidden' }]} onLayout={event => { size.current = event.nativeEvent.layout.width; }}>
    <DrawingGestureSurface enabled={ready && !done}>
      <View style={[StyleSheet.absoluteFill, { touchAction: ready && !done ? 'none' : 'auto' } as ViewStyle]}
        {...touch} accessible accessibilityLabel={label} accessibilityRole="button" accessibilityState={{ disabled: !ready || done }}
        accessibilityActions={ready && !done ? [{ name: 'activate' }] : []}
        onAccessibilityAction={() => correctColor ? onFill() : onWrong()}
        onStartShouldSetResponder={() => ready && !done} onResponderTerminationRequest={() => false}
        onResponderGrant={resume} onResponderMove={paint} onResponderRelease={event => { paint(event); lift(); }}
        onResponderTerminate={() => { lift(); touch.onTouchCancel(); }}>
        {!!ink && <Svg width="100%" height="100%" pointerEvents="none" accessible={false}>
          <Path d={ink} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>}
      </View>
    </DrawingGestureSurface>
  </View>;
}

export function ColorWheelPractice({ part, disabled, onCorrect }: BoardProps<'color-wheel'>) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet);
  const [color, setColor] = useState<number | null>(null);
  const [filled, setFilled] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const done = filled.length === part.codes.length;
  function fill(index: number) {
    if (disabled || done || color === null || filled.includes(index)) return;
    if (color !== part.codes[index]) { setWrong(index); return; }
    setWrong(null);
    const next = [...filled, index];
    setFilled(next);
    if (next.length === part.codes.length) onCorrect();
    else void playSound('correct');
  }
  return <View style={styles.panel}>
    <View style={styles.row}>
      {['예시', '힌트', '색칠하기'].map((label, wheel) => <View key={label} style={[styles.wheelGroup, wheel === 2 && styles.answerWheel]}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.wheel}>
          {wheelPositions.map(({ x, y }, index) => {
            const tone = part.palette[part.codes[index]];
            const show = wheel === 0 || (wheel === 1 ? part.hints.includes(index) : filled.includes(index));
            const spot = [styles.wheelDot, { left: `${x - 10}%` as const, top: `${y - 10}%` as const, backgroundColor: show ? tone.color : '#FFFFFF' }];
            return wheel === 2
              ? <PaintWheelDot key={index} label={`${index + 1}번째 원${show ? ', ' + tone.text : ''}`}
                color={color === null ? '#FFFFFF' : part.palette[color].color!} ready={color !== null && !disabled && !done}
                done={show} correctColor={color === part.codes[index]} onWrong={() => { reportMistake(); setWrong(index); }}
                onFill={() => fill(index)} style={[spot, wrong === index && styles.wrong]} />
              : <View key={index} accessible accessibilityLabel={`${index + 1}번째 원${show ? ', ' + tone.text : ''}`} style={spot} />;
          })}
        </View>
      </View>)}
    </View>
    <View style={styles.row}>{part.palette.map((tone, index) => <Pressable key={tone.text} accessibilityRole="button"
      accessibilityState={{ selected: color === index }} disabled={disabled || done} onPress={() => { setColor(index); setWrong(null); }}
      style={[styles.button, color === index && styles.selected]}>
      <View style={[styles.swatch, { backgroundColor: tone.color }]} /><Text style={styles.label}>{tone.text}</Text>
    </Pressable>)}</View>
    <Text accessibilityLiveRegion="polite" style={[styles.label, wrong !== null && styles.error]}>
      {done ? '정답이에요! 원을 모두 칠했어요.' : wrong !== null ? '예시와 색이 달라요. 같은 위치를 다시 보세요.' :
        color === null ? '먼저 사용할 색을 골라보세요.' : `원을 문질러 색칠해 보세요. ${filled.length} / 8개`}
    </Text>
  </View>;
}

const sheet = StyleSheet.create({
  panel: { alignItems: 'center', padding: 12, gap: 12, borderRadius: 18, backgroundColor: '#F3F6ED', borderWidth: 1, borderColor: '#D5E0CD' },
  row: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 8, width: '100%' },
  label: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27, color: colors.ink, textAlign: 'center' },
  error: { color: '#AC3D33' },
  wheelGroup: { flex: 1, minWidth: 115, maxWidth: 200, gap: 6 },
  answerWheel: { minWidth: 220, maxWidth: 260 },
  wheel: { width: '100%', aspectRatio: 1, position: 'relative', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#9BAB92', borderRadius: 999 },
  wheelDot: { position: 'absolute', width: '20%', height: '20%', borderRadius: 25, borderWidth: 2, borderColor: '#5C6A58' },
  button: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 12, padding: 9, minHeight: 50,
    minWidth: 52, justifyContent: 'center', borderColor: '#A4B59B', borderWidth: 2, backgroundColor: '#FFFFFF' },
  selected: { borderColor: '#926C23', backgroundColor: '#FFF0BB' },
  wrong: { borderColor: '#C64036', borderWidth: 3 },
  swatch: { width: 21, height: 21, borderRadius: 11 },
});
