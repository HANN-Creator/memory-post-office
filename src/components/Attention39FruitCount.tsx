import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { colors, fonts } from '../theme';
import { useActivityLayout, useResponsiveTextStyles } from '../layout';
import { useQuestionDetail } from './QuestionAudio';
import { attentionFruitLabels as labels, type AttentionFruit as Fruit } from '../data/attentionFruit';
import type { FruitCountRound } from '../data/practiceRounds';
import { NumericAnswerChoices } from './NumericAnswerChoices';
import { playSound } from '../features/sound/sounds';

const order: Fruit[] = ['watermelon', 'grapes', 'strawberry', 'banana', 'mango', 'avocado', 'pomegranate', 'apple'];
const answers: Record<Fruit, number> = { watermelon: 7, grapes: 4, strawberry: 7, banana: 5, mango: 2, avocado: 1, pomegranate: 3, apple: 2 };

// Six rows follow the kinds and counts of the source picture; the spaced cards
// make each fruit large enough to recognize and optionally mark while counting.
const rows: Fruit[][] = [
  ['pomegranate', 'strawberry', 'avocado', 'banana', 'watermelon'],
  ['banana', 'watermelon', 'strawberry', 'watermelon'],
  ['grapes', 'banana', 'strawberry', 'mango', 'strawberry', 'mango'],
  ['strawberry', 'watermelon', 'grapes', 'banana', 'watermelon'],
  ['apple', 'pomegranate', 'grapes', 'grapes', 'pomegranate', 'watermelon', 'apple'],
  ['watermelon', 'banana', 'strawberry', 'strawberry'],
];

export function AttentionFruitIcon({ kind, size = 42, tone = 'red' }: { kind: Fruit; size?: number; tone?: 'red' | 'green' }) {
  return <Svg width={size} height={size} viewBox="0 0 48 48" accessible={false}>
    {kind === 'watermelon' && <>
      <Path d="M 4 12 Q 26 39 44 10 Q 31 46 12 36 Z" fill="#5CA45B" stroke="#315F43" strokeWidth={1.5} />
      <Path d="M 5 12 Q 24 30 43 10 Q 32 36 14 32 Z" fill="#EE6671" />
      <Circle cx={18} cy={23} r={1.5} fill="#303332" /><Circle cx={27} cy={23} r={1.5} fill="#303332" /><Circle cx={34} cy={18} r={1.5} fill="#303332" />
    </>}
    {kind === 'grapes' && <>
      <Path d="M 23 8 Q 20 3 19 2 M 23 8 Q 29 3 34 6" fill="none" stroke="#477F4B" strokeWidth={2} />
      {[[18,14],[27,14],[12,22],[22,22],[32,22],[16,30],[26,30],[21,38]].map(([x,y],i)=><Circle key={i} cx={x} cy={y} r={6} fill={i%2 ? '#7661A7' : '#8F76BD'} stroke="#57477D" strokeWidth={1.2} />)}
    </>}
    {kind === 'strawberry' && <>
      <Path d="M 9 15 Q 5 26 21 43 Q 24 46 27 42 Q 44 25 39 15 Q 28 8 9 15 Z" fill="#EE5265" stroke="#B83549" strokeWidth={1.7} />
      <Path d="M 8 15 L 16 7 L 22 12 L 24 4 L 29 12 L 37 7 L 40 16 L 31 16 L 24 20 L 16 16 Z" fill="#66AB58" />
      {[[17,23],[28,25],[23,34],[34,20],[13,29]].map(([x,y],i)=><Ellipse key={i} cx={x} cy={y} rx={1.2} ry={2.1} fill="#FFE9AD" />)}
    </>}
    {kind === 'banana' && <>
      <Path d="M 7 21 Q 7 38 27 38 Q 39 37 44 17 Q 31 34 13 27 Z" fill="#F5B62E" stroke="#B97A28" strokeWidth={1.8} />
      <Path d="M 8 21 Q 21 34 43 17" fill="none" stroke="#FFE781" strokeWidth={4} />
      <Path d="M 42 18 Q 46 13 43 10" fill="none" stroke="#6A7740" strokeWidth={2} />
    </>}
    {kind === 'mango' && <>
      <Path d="M 28 10 C 11 7 5 21 9 34 C 13 45 31 46 40 33 C 47 22 40 12 28 10 Z" fill="#F6A631" stroke="#C57C2F" strokeWidth={1.7} />
      <Path d="M 23 12 Q 29 2 39 8 Q 36 16 23 12 Z" fill="#68B76B" stroke="#3F8451" strokeWidth={1.3} />
      <Path d="M 15 20 Q 14 25 16 29" fill="none" stroke="#FFE2A0" strokeWidth={3} strokeLinecap="round" />
    </>}
    {kind === 'avocado' && <>
      <Path d="M 24 4 C 10 6 8 22 8 32 C 8 43 39 45 40 32 C 41 22 38 8 24 4 Z" fill="#4D9651" stroke="#2F7046" strokeWidth={1.8} />
      <Path d="M 24 8 C 13 13 13 33 16 37 Q 24 43 34 37 C 38 27 34 12 24 8 Z" fill="#D9E58D" />
      <Circle cx={25} cy={29} r={8} fill="#8F5539" />
    </>}
    {kind === 'pomegranate' && <>
      <Path d="M 5 18 Q 16 37 36 37 Q 43 34 45 16 Q 22 25 5 18 Z" fill="#D94054" stroke="#A92A3A" strokeWidth={1.5} />
      <Path d="M 5 18 Q 22 27 45 16" fill="none" stroke="#FFF0BC" strokeWidth={4} />
      {[[15,23],[21,27],[27,25],[34,22],[38,19],[30,31]].map(([x,y],i)=><Circle key={i} cx={x} cy={y} r={2} fill="#FBE39A" />)}
    </>}
    {kind === 'apple' && <>
      <Path d="M 24 14 C 8 6 5 20 8 32 C 12 47 22 43 24 41 C 29 45 39 44 42 29 C 45 16 37 8 24 14 Z" fill={tone === 'green' ? '#73C24E' : '#E95A55'} stroke={tone === 'green' ? '#3F8A36' : '#A93539'} strokeWidth={1.7} />
      <Path d="M 24 14 Q 22 5 26 3 M 25 12 Q 32 3 39 7 Q 36 15 25 12 Z" fill="#62AA5E" stroke="#4D7A45" strokeWidth={1.5} />
      <Ellipse cx={16} cy={24} rx={3} ry={6} fill="#FFB3A0" opacity={0.75} />
    </>}
  </Svg>;
}

export function Attention39FruitCount({ disabled = false, onResponseChange, round }: { disabled?: boolean; onResponseChange: (value: string) => void; round?: FruitCountRound }) {
  const { contentWidth, fontScale, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const singleColumn = contentWidth < 360 || fontScale > 1.25;
  const [counts, setCounts] = useState<Partial<Record<Fruit, string>>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [activeFruit, setActiveFruit] = useState<Fruit | null>(order[0]);
  const glowOpacity = useRef(new Animated.Value(0.5)).current;
  const shownRows = round?.rows ?? rows;
  const shownAnswers = round?.answers ?? answers;
  const answered = order.every(kind => counts[kind]?.trim());
  const correct = order.filter(kind => Number(counts[kind]) === shownAnswers[kind]).length;
  useQuestionDetail('과일이 각각 몇 개 있는지 세어 보세요.');

  useEffect(() => {
    if (!activeFruit) return;
    const pulse = Animated.loop(Animated.sequence([
      Animated.timing(glowOpacity, { toValue: 1, duration: 650, useNativeDriver: true }),
      Animated.timing(glowOpacity, { toValue: 0.5, duration: 650, useNativeDriver: true }),
    ]));
    pulse.start();
    return () => pulse.stop();
  }, [activeFruit, glowOpacity]);

  useEffect(() => {
    onResponseChange(correct === order.length ? order.map(kind => `${labels[kind]}:${counts[kind]}`).join(', ') : '');
  }, [correct, counts, onResponseChange]);

  return <View style={styles.container}>
    <Text style={styles.heading}>그림 속 과일을 세어 보세요</Text>
    <Text style={styles.help}>과일을 세고 아래 과일 이름을 누른 뒤 보기에서 개수를 골라보세요.</Text>
    <View style={styles.fruitBoard}>
      {shownRows.map((row, rowIndex) => <View key={rowIndex} style={styles.fruitRow}>{row.map((kind, index) => {
        const id = `${rowIndex}-${index}`;
        return <Pressable key={id} accessibilityRole="button" accessibilityLabel={`${labels[kind]} ${marked[id] ? '셈 표시됨' : '셈 표시하기'}`} disabled={disabled}
          onPress={() => setMarked(previous => ({ ...previous, [id]: !previous[id] }))} style={[styles.fruitTile, marked[id] && styles.marked, activeFruit === kind && styles.activeFruitTile]}>
          {activeFruit === kind && <Animated.View pointerEvents="none" style={[styles.fruitGlow, { opacity: glowOpacity }]} />}
          <AttentionFruitIcon kind={kind} size={tablet ? 54 : 42} />
          {marked[id] && <Text style={styles.check}>✓</Text>}
        </Pressable>;
      })}</View>)}
    </View>
    <Text style={styles.answerTitle}>과일마다 몇 개 있나요? 보기를 눌러 고르세요.</Text>
    {activeFruit && <Text accessibilityLiveRegion="polite" style={styles.focusHint}>지금은 {labels[activeFruit]}{activeFruit === 'watermelon' ? '을' : '를'} 세고 있어요.</Text>}
    <View style={styles.answerGrid}>{order.map(kind => <Pressable key={kind} accessibilityRole="button"
      accessibilityLabel={`${labels[kind]} 개수 ${counts[kind] || '선택 전'}`} disabled={disabled}
      onPress={() => setActiveFruit(kind)} style={[styles.answerCard, singleColumn && styles.fullCard, activeFruit === kind && styles.activeAnswerCard]}>
      <View style={styles.answerIconWrap}>
        {activeFruit === kind && <Animated.View pointerEvents="none" style={[styles.answerGlow, { opacity: glowOpacity }]} />}
        <AttentionFruitIcon kind={kind} size={43} />
      </View>
      <Text style={styles.answerLabel}>{labels[kind]}</Text>
      <Text style={[styles.answerInput, activeFruit === kind && styles.activeAnswerInput]}>{counts[kind] || '?'}</Text>
    </Pressable>)}</View>
    {activeFruit && <View style={styles.choiceCard}>
      <Text style={styles.choiceTitle}>{labels[activeFruit]}은 몇 개인가요?</Text>
      <NumericAnswerChoices answer={shownAnswers[activeFruit]} seed={order.indexOf(activeFruit)}
        selected={counts[activeFruit]} disabled={disabled || Number(counts[activeFruit]) === shownAnswers[activeFruit]}
        onChoose={value => {
          setCounts(previous => ({ ...previous, [activeFruit]: value }));
          if (Number(value) === shownAnswers[activeFruit]) void playSound('correct');
        }} />
      {!!counts[activeFruit] && <Text accessibilityLiveRegion="polite"
        style={[styles.choiceFeedback, Number(counts[activeFruit]) !== shownAnswers[activeFruit] && styles.choiceWrong]}>
        {Number(counts[activeFruit]) === shownAnswers[activeFruit] ? '정답이에요!' : '다시 세고 보기에서 골라보세요.'}
      </Text>}
    </View>}
    {answered && <Text accessibilityLiveRegion="polite" style={styles.score}>8개 중 {correct}개를 맞혔어요. 틀린 칸은 다시 고쳐도 돼요.</Text>}
  </View>;
}

const baseStyles = StyleSheet.create({
  container: { padding: 13, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  fruitBoard: { marginTop: 16, paddingVertical: 10, paddingHorizontal: 4, borderRadius: 19, borderWidth: 2, borderColor: '#E7DFC7', backgroundColor: '#FFFFFF', gap: 6 },
  fruitRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around', minHeight: 57 },
  fruitTile: { width: 47, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  activeFruitTile: { backgroundColor: '#FFF2AD', borderWidth: 2, borderColor: '#E8AF31', shadowColor: '#E8B13D', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 12, elevation: 5 },
  fruitGlow: { position: 'absolute', width: 43, height: 43, borderRadius: 22, backgroundColor: '#FFD95C' },
  marked: { backgroundColor: '#E8F1DA' },
  check: { position: 'absolute', right: 0, bottom: 0, fontFamily: fonts.bold, fontSize: 18, color: '#387744' },
  answerTitle: { marginTop: 19, marginBottom: 10, fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  focusHint: { marginBottom: 10, fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#925F0C', includeFontPadding: false },
  answerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, justifyContent: 'space-between' },
  answerCard: { width: '48%', minHeight: 84, padding: 10, borderRadius: 17, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', gap: 5 },
  fullCard: { width: '100%' },
  activeAnswerCard: { backgroundColor: '#FFF2AD', borderWidth: 2, borderColor: '#E8AF31' },
  answerIconWrap: { width: 43, height: 43, alignItems: 'center', justifyContent: 'center' },
  answerGlow: { position: 'absolute', width: 43, height: 43, borderRadius: 22, backgroundColor: '#FFD95C' },
  answerLabel: { flex: 1, minWidth: 0, fontFamily: fonts.bold, fontSize: 20, lineHeight: 29, color: colors.ink, includeFontPadding: false },
  answerInput: { width: 47, minHeight: 54, lineHeight: 50, borderRadius: 12, borderWidth: 2, borderColor: '#E6A5AF', backgroundColor: '#FFF7F5', textAlign: 'center', fontFamily: fonts.bold, fontSize: 23, color: colors.ink },
  activeAnswerInput: { borderColor: '#B87400', backgroundColor: '#FFFFFF' },
  choiceCard: { marginTop: 16, padding: 13, borderRadius: 16, backgroundColor: '#FFFFFF', gap: 10 },
  choiceTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: colors.ink },
  choiceFeedback: { fontFamily: fonts.bold, fontSize: 18, color: '#287543' },
  choiceWrong: { color: '#A13E32' },
  score: { marginTop: 15, fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#41734E', includeFontPadding: false },
});

const tabletStyles = {
  fruitRow: { minHeight: 68 },
  fruitTile: { width: 64, height: 67 },
  fruitGlow: { width: 54, height: 54, borderRadius: 27 },
  answerCard: { minHeight: 94, padding: 15, gap: 10 },
  answerInput: { width: 62, minHeight: 62 },
};
