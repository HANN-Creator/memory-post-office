import { useQuestionMistake } from './QuestionOutcomeContext';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { useQuestionDetail } from './QuestionAudio';
import { NumericAnswerChoices } from './NumericAnswerChoices';

type Clock = { hour: number; minute: number };
const originalClocks: Clock[] = [
  { hour: 3, minute: 0 },
  { hour: 10, minute: 30 },
  { hour: 4, minute: 45 },
  { hour: 11, minute: 50 },
];

function minuteChoices(minute: number, index: number) {
  const values = [minute, ...[-15, -10, -5, 5, 10, 15].map(delta => minute + delta)
    .filter(value => value >= 0 && value <= 55).slice(0, 3)].map(String);
  const shift = (index + 1) % values.length;
  return [...values.slice(shift), ...values.slice(0, shift)];
}

function hourChoices(hour: number, index: number) {
  const values = [hour - 2, hour - 1, hour, hour + 1].map(value => ((value + 11) % 12) + 1).map(String);
  const shift = (index + 2) % values.length;
  return [...values.slice(shift), ...values.slice(0, shift)];
}

function handEnd(angle: number, length: number) {
  const radians = angle * Math.PI / 180;
  return { x: 150 + Math.sin(radians) * length, y: 173 - Math.cos(radians) * length };
}

function ClockHouse({ clock, width }: { clock: Clock; width: number }) {
  const hourEnd = handEnd((clock.hour % 12 + clock.minute / 60) * 30, 35);
  const minuteEnd = handEnd(clock.minute * 6, 58);
  return <Svg width={width} height={width * 360 / 300} viewBox="0 0 300 360" accessible={false}>
    <Path d="M 40 151 L 150 31 L 260 151 L 228 279 L 72 279 Z" fill="#E9B766" />
    <Path d="M 20 148 L 150 8 L 280 148 L 266 156 L 150 32 L 34 156 Z" fill="#D9A450" stroke="#302B2A" strokeWidth={3} strokeLinejoin="round" />
    <Path d="M 36 155 L 150 31 L 264 155" fill="none" stroke="#5A453A" strokeWidth={2} />
    <Path d="M 54 145 L 246 145 L 228 279 L 72 279 Z" fill="#E9B766" stroke="#302B2A" strokeWidth={3} />
    <Line x1={92} y1={97} x2={208} y2={97} stroke="#8B653F" strokeWidth={2} />
    <Line x1={85} y1={263} x2={215} y2={263} stroke="#8B653F" strokeWidth={2} />
    <Circle cx={150} cy={173} r={84} fill="#C7883E" stroke="#252322" strokeWidth={3} />
    <Circle cx={150} cy={173} r={70} fill="#E7CF64" stroke="#252322" strokeWidth={3} />
    {Array.from({ length: 12 }, (_, index) => {
      const angle = index * 30 * Math.PI / 180;
      const major = index % 3 === 0;
      if (major) return null;
      return <Line key={index} x1={150 + Math.sin(angle) * 55} y1={173 - Math.cos(angle) * 55}
        x2={150 + Math.sin(angle) * 62} y2={173 - Math.cos(angle) * 62} stroke="#252322" strokeWidth={2.5} />;
    })}
    {[
      { label: '12', x: 150, y: 126 }, { label: '3', x: 197, y: 180 },
      { label: '6', x: 150, y: 228 }, { label: '9', x: 103, y: 180 },
    ].map(number => <SvgText key={number.label} x={number.x} y={number.y} fill="#264B26" stroke="#172B18" strokeWidth={0.5}
      textAnchor="middle" fontSize={20} fontWeight="bold">{number.label}</SvgText>)}
    <Line x1={150} y1={173} x2={hourEnd.x} y2={hourEnd.y} stroke="#292724" strokeWidth={5} strokeLinecap="round" />
    <Line x1={150} y1={173} x2={minuteEnd.x} y2={minuteEnd.y} stroke="#292724" strokeWidth={3.5} strokeLinecap="round" />
    <Circle cx={150} cy={173} r={5} fill="#292724" />
    <Rect x={72} y={278} width={156} height={14} fill="#C68D4B" stroke="#302B2A" strokeWidth={2.5} />
    <Rect x={142} y={292} width={16} height={27} fill="#D9A450" stroke="#302B2A" strokeWidth={2.5} />
    <Rect x={75} y={319} width={150} height={36} fill="#C68D4B" stroke="#302B2A" strokeWidth={2.5} />
    <Rect x={87} y={325} width={126} height={24} rx={12} fill="#FFFFFF" stroke="#302B2A" strokeWidth={2} />
  </Svg>;
}

export function Spatial32ClockReading({ clocks = originalClocks, disabled = false, onResponseChange, onPageChange }: {
  clocks?: Clock[];
  disabled?: boolean;
  onResponseChange: (value: string) => void;
  onPageChange?: () => void;
}) {
  const reportMistake = useQuestionMistake();
  const { contentWidth, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const [index, setIndex] = useState(0);
  useQuestionDetail('짧은 바늘이 가리키는 시와 긴 바늘이 가리키는 분을 보기에서 골라 보세요.', index);
  const [hour, setHour] = useState('');
  const [minute, setMinute] = useState('');
  const [selectedPart, setSelectedPart] = useState<'hour' | 'minute'>('hour');
  const [feedback, setFeedback] = useState<'correct' | 'partial' | 'wrong' | null>(null);
  const [wrongPart, setWrongPart] = useState<'hour' | 'minute' | null>(null);
  const clockWidth = fitActivityBoard(contentWidth, tablet ? 440 : 340, 32);
  const correct = feedback === 'correct';

  useEffect(() => { onResponseChange(''); }, [onResponseChange]);

  function choose(value: string) {
    if (disabled || correct) return;
    const clock = clocks[index];
    const nextHour = selectedPart === 'hour' ? value : hour;
    const nextMinute = selectedPart === 'minute' ? value : minute;
    setHour(nextHour);
    setMinute(nextMinute);
    if (Number(value) !== clock[selectedPart]) {
      reportMistake();
      setWrongPart(selectedPart);
      setFeedback('wrong');
      return;
    }
    setWrongPart(null);
    const hourCorrect = !!nextHour && Number(nextHour) === clock.hour;
    const minuteCorrect = !!nextMinute && Number(nextMinute) === clock.minute;
    if (hourCorrect && minuteCorrect) {
      setFeedback('correct');
      void playSound(index === clocks.length - 1 ? 'complete' : 'correct');
      if (index === clocks.length - 1) onResponseChange(JSON.stringify({ times: clocks, correct: clocks.length }));
    } else {
      setFeedback('partial');
      setSelectedPart(hourCorrect ? 'minute' : 'hour');
    }
  }

  function next() {
    if (disabled || !correct || index >= clocks.length - 1) return;
    setIndex(current => current + 1);
    setHour('');
    setMinute('');
    setSelectedPart('hour');
    setFeedback(null);
    setWrongPart(null);
    onPageChange?.();
  }

  return <View style={styles.card}>
    <Text style={styles.title}>시계가 몇 시를 가리키나요?</Text>
    <Text style={styles.help}>긴 바늘은 ‘분’, 짧은 바늘은 ‘시’를 알려줘요. 시계를 보고 보기에서 골라보세요.</Text>
    <View style={styles.clockCard}><ClockHouse clock={clocks[index]} width={clockWidth} /></View>
    <View style={styles.answerRow}>
      <View style={styles.answerGroup}><Text accessibilityRole="text" style={styles.inputLabel}>시</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`시 ${hour || '선택 전'}`} disabled={disabled || correct}
          onPress={() => setSelectedPart('hour')} style={[styles.input, wrongPart === 'hour' && styles.wrongInput,
            !!hour && Number(hour) === clocks[index].hour && styles.correctInput]}>
          <Text style={styles.inputText}>{hour || '시'}</Text>
        </Pressable></View>
      <Text style={styles.separator}>:</Text>
      <View style={styles.answerGroup}><Text accessibilityRole="text" style={styles.inputLabel}>분</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={`분 ${minute || '선택 전'}`} disabled={disabled || correct}
          onPress={() => setSelectedPart('minute')} style={[styles.input, wrongPart === 'minute' && styles.wrongInput,
            !!minute && Number(minute) === clocks[index].minute && styles.correctInput]}>
          <Text style={styles.inputText}>{minute || '분'}</Text>
        </Pressable></View>
    </View>
    {!correct && <View style={styles.choices}>
      <Text style={styles.choiceLabel}>{selectedPart === 'hour' ? '몇 시인지 고르세요' : '몇 분인지 고르세요'}</Text>
      <NumericAnswerChoices answer={selectedPart === 'hour' ? clocks[index].hour : clocks[index].minute}
        seed={index + (selectedPart === 'hour' ? 0 : 17)} selected={selectedPart === 'hour' ? hour : minute} disabled={disabled}
        options={selectedPart === 'minute' ? minuteChoices(clocks[index].minute, index) : hourChoices(clocks[index].hour, index)}
        onChoose={choose} />
    </View>}
    <Text accessibilityLiveRegion="polite" style={[styles.feedback, feedback === 'correct' && styles.correctText, feedback === 'wrong' && styles.wrongText]}>
      {feedback === 'correct' ? index === clocks.length - 1 ? '정답이에요! 네 시계의 시간을 모두 읽었어요.' : '정답이에요! 다음 시계로 넘어가세요.'
        : feedback === 'wrong' ? wrongPart === 'hour' ? '오답이에요. 짧은 바늘을 다시 살펴보세요.' : '오답이에요. 긴 바늘을 다시 살펴보세요.'
        : feedback === 'partial' ? '정답이에요! 남은 시간도 보기에서 골라보세요.' : '시와 분을 보기에서 골라보세요.'}
    </Text>
    {correct && index < clocks.length - 1
      ? <Pressable accessibilityRole="button" onPress={next} style={styles.button}><Text style={styles.buttonText}>다음 시계 보기 →</Text></Pressable>
      : null}
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { width: '100%', padding: 14, borderRadius: 22, borderWidth: 1, borderColor: '#E9D9AC', backgroundColor: '#FFF8E7', alignItems: 'center' },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { width: '100%', marginTop: 5, fontFamily: fonts.regular, fontSize: 23, lineHeight: 35, color: colors.body, includeFontPadding: false },
  clockCard: { width: '100%', marginTop: 14, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: '#E8DECA', backgroundColor: '#FFFFFF', alignItems: 'center' },
  answerRow: { marginTop: 16, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 10 },
  answerGroup: { alignItems: 'center' },
  inputLabel: { marginBottom: 5, fontFamily: fonts.bold, fontSize: 22, color: colors.ink, includeFontPadding: false },
  input: { width: 102, height: 64, borderWidth: 2, borderColor: '#B8C7A1', borderRadius: 15, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  inputText: { fontFamily: fonts.bold, fontSize: 29, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  choices: { width: '100%', marginTop: 14, gap: 9 },
  choiceLabel: { fontFamily: fonts.bold, fontSize: 21, color: colors.ink },
  wrongInput: { borderColor: '#D06356', backgroundColor: '#FFF2EE' },
  correctInput: { borderColor: '#5C9C59', backgroundColor: '#F1FAEB' },
  separator: { marginBottom: 10, fontFamily: fonts.bold, fontSize: 36, color: colors.ink, includeFontPadding: false },
  feedback: { width: '100%', minHeight: 55, marginTop: 14, fontFamily: fonts.bold, fontSize: 20, lineHeight: 31, color: '#675D44', includeFontPadding: false },
  correctText: { color: '#356F3A' },
  wrongText: { color: '#AB4439' },
  button: { width: '100%', minHeight: 55, borderRadius: 16, backgroundColor: '#FFDA70', alignItems: 'center', justifyContent: 'center' },
  disabledButton: { backgroundColor: '#E8E5D8' },
  buttonText: { fontFamily: fonts.bold, fontSize: 18, color: '#5C4A24', includeFontPadding: false },
});
