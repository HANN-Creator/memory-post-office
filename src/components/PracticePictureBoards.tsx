import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { PracticePart } from '../data/practiceRounds';
import { playSound } from '../features/sound/sounds';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { useQuestionDetail } from './QuestionAudio';

type BoardProps<K> = { part: Extract<PracticePart, { kind: K }>; disabled?: boolean; onCorrect: () => void };
const wheelPositions = Array.from({ length: 8 }, (_, index) => ({
  x: 50 + 35 * Math.sin(index * Math.PI / 4),
  y: 50 - 35 * Math.cos(index * Math.PI / 4),
}));

export function ColorWheelPractice({ part, disabled, onCorrect }: BoardProps<'color-wheel'>) {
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
              ? <Pressable key={index} accessibilityRole="button" accessibilityLabel={`${index + 1}번째 원${show ? ', ' + tone.text : ''}`}
                disabled={disabled || done || filled.includes(index)} onPress={() => fill(index)} style={[spot, wrong === index && styles.wrong]} />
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
        color === null ? '먼저 사용할 색을 골라보세요.' : `${filled.length} / 8개 칠했어요`}
    </Text>
  </View>;
}

const yutOptions = ['도', '개', '걸', '윷', '모'];
const perimeter = [
  ...Array.from({ length: 6 }, (_, offset) => [5 - offset, 5]),
  ...Array.from({ length: 5 }, (_, offset) => [0, 4 - offset]),
  ...Array.from({ length: 5 }, (_, offset) => [1 + offset, 0]),
  ...Array.from({ length: 4 }, (_, offset) => [5, 1 + offset]),
];

export function YutBoardPractice({ part, disabled, onCorrect }: BoardProps<'yut-board'>) {
  const styles = useResponsiveTextStyles(sheet);
  const [guess, setGuess] = useState('');
  const [target, setTarget] = useState<number | null>(null);
  const solved = guess === part.result;
  const destination = (part.start + part.spaces) % perimeter.length;
  const done = target === destination;
  useQuestionDetail(solved ? `${part.black ? '검은' : '흰'} 말을 ${part.spaces}칸 옮겨보세요.` : '윷 네 개를 보고 알맞은 이름을 골라보세요.', solved ? 1 : 0);
  return <View style={styles.panel}>
    <View style={styles.row}>{part.sticks.map((flat, index) => <View key={index} accessible accessibilityLabel={flat ? '평평한 쪽' : '둥근 쪽'}
      style={[styles.stick, flat && styles.flat]}><Text style={styles.wood}>{flat ? '' : '×'}</Text></View>)}</View>
    {!solved ? <View style={styles.row}>{yutOptions.map(label => <Pressable key={label} accessibilityRole="button" disabled={disabled}
      onPress={() => { setGuess(label); if (label === part.result) void playSound('correct'); }} style={[styles.button, guess === label && styles.wrong]}>
      <Text style={styles.label}>{label}</Text>
    </Pressable>)}</View> : <Text style={styles.label}>{part.result} · {part.spaces}칸 이동</Text>}
    <View style={styles.yutBoard}>
      {perimeter.map(([x, y], index) => {
        const horse = index === (done ? destination : part.start);
        return <Pressable key={index} accessibilityRole="button" accessibilityLabel={horse ? `${index + 1}번 칸, 말` : `${index + 1}번 칸`}
          disabled={disabled || !solved || done} onPress={() => { setTarget(index); if (index === destination) onCorrect(); }}
          style={[styles.yutCell, { left: `${4 + x * 16}%` as const, top: `${4 + y * 16}%` as const },
            horse && (part.black ? styles.blackHorse : styles.whiteHorse), target === index && !done && styles.wrong]}>
          <Text style={[styles.yutNumber, horse && part.black && { color: '#FFFFFF' }]}>{index + 1}</Text>
        </Pressable>;
      })}
      <Text pointerEvents="none" style={styles.yutDirection}>1 → 2 → 3 …</Text>
    </View>
    <Text accessibilityLiveRegion="polite" style={styles.label}>{done ? '정답이에요! 말을 옮겼어요.' :
      solved ? (target === null ? `${part.start + 1}번 칸에서 숫자가 커지는 방향으로 ${part.spaces}칸 움직여 보세요.` : '이동한 칸 수를 다시 세어 보세요.') :
        guess ? '윷의 평평한 쪽이 몇 개인지 다시 세어 보세요.' : '윷 네 개의 모양을 살펴보세요.'}</Text>
  </View>;
}

const sheet = StyleSheet.create({
  panel: { alignItems: 'center', padding: 12, gap: 12, borderRadius: 18, backgroundColor: '#F3F6ED', borderWidth: 1, borderColor: '#D5E0CD' },
  row: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 8, width: '100%' },
  label: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27, color: colors.ink, textAlign: 'center' },
  error: { color: '#AC3D33' },
  wheelGroup: { flex: 1, minWidth: 115, maxWidth: 200, gap: 6 },
  answerWheel: { minWidth: 195, maxWidth: 230 },
  wheel: { width: '100%', aspectRatio: 1, position: 'relative', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#9BAB92', borderRadius: 100 },
  wheelDot: { position: 'absolute', width: '20%', height: '20%', borderRadius: 25, borderWidth: 2, borderColor: '#5C6A58' },
  button: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 12, padding: 9, minHeight: 50,
    minWidth: 52, justifyContent: 'center', borderColor: '#A4B59B', borderWidth: 2, backgroundColor: '#FFFFFF' },
  selected: { borderColor: '#926C23', backgroundColor: '#FFF0BB' },
  wrong: { borderColor: '#C64036', borderWidth: 3 },
  swatch: { width: 21, height: 21, borderRadius: 11 },
  stick: { width: 33, height: 70, alignItems: 'center', justifyContent: 'center', backgroundColor: '#BE9462', borderWidth: 2, borderColor: '#805B36', borderRadius: 11 },
  flat: { backgroundColor: '#F9DAB0' },
  wood: { fontSize: 25, color: '#694423' },
  yutBoard: { width: '100%', maxWidth: 390, aspectRatio: 1, position: 'relative', borderWidth: 2, borderColor: '#C1A781', borderRadius: 16, backgroundColor: '#FFF7E4' },
  yutCell: { position: 'absolute', width: '13%', height: '13%', borderRadius: 30, borderWidth: 2, borderColor: '#8A9C73', backgroundColor: '#DCEACC', alignItems: 'center', justifyContent: 'center' },
  whiteHorse: { backgroundColor: '#FFFFFF', borderColor: '#4D6543', borderWidth: 3 },
  blackHorse: { backgroundColor: '#364238', borderColor: '#263129', borderWidth: 3 },
  yutNumber: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  yutDirection: { position: 'absolute', alignSelf: 'center', top: '44%', fontFamily: fonts.bold, fontSize: 18, color: '#735D3F' },
});
