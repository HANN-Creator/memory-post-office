import { useQuestionMistake } from './QuestionOutcomeContext';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon, Rect } from 'react-native-svg';
import { colors, fonts } from '../theme';
import { useActivityLayout, useResponsiveTextStyles } from '../layout';
import { useQuestionDetail } from './QuestionAudio';
import { type AttentionFruit as Fruit } from '../data/attentionFruit';
import { countLabels, mailCountKinds, withSubject, withTopic, type CountKind } from '../data/countingIllustrations';
import type { FruitCountRound } from '../data/practiceRounds';
import { NumericAnswerChoices } from './NumericAnswerChoices';

const answers: Partial<Record<Fruit, number>> = { watermelon: 7, grapes: 4, strawberry: 7, banana: 5, mango: 2, avocado: 1, pomegranate: 3, apple: 2 };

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

function CountIcon({ kind, size }: { kind: CountKind; size: number }) {
  if (!(mailCountKinds as readonly string[]).includes(kind)) return <AttentionFruitIcon kind={kind as Fruit} size={size} />;
  return <Svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
    {kind === 'letter' && <>
      <Rect x={4} y={11} width={40} height={27} rx={4} fill="#FFE6B7" stroke="#B56E4A" strokeWidth={2} />
      <Path d="M5 14L24 28L43 14M5 36L18 25M43 36L30 25" fill="none" stroke="#C9845E" strokeWidth={2} />
      <Circle cx={24} cy={26} r={3} fill="#E96A59" />
    </>}
    {kind === 'postcard' && <>
      <Rect x={5} y={7} width={38} height={34} rx={3} fill="#FFF6DB" stroke="#B8895B" strokeWidth={2} />
      <Rect x={31} y={12} width={7} height={8} rx={1} fill="#D9E9BE" stroke="#8DB08A" />
      <Path d="M11 15H24M11 22H25M11 30H36M11 35H28" stroke="#B89470" strokeWidth={2} strokeLinecap="round" />
    </>}
    {kind === 'flower' && <>
      <Path d="M24 25V43M24 35Q16 29 11 33Q16 39 24 37M24 34Q31 28 37 31Q34 38 24 37" fill="#77B67A" stroke="#4F8E56" strokeWidth={2} />
      {[[24,12],[34,19],[30,29],[18,29],[14,19]].map(([x,y],i)=><Circle key={i} cx={x} cy={y} r={8} fill="#F69AB4" stroke="#E77897" strokeWidth={1.2} />)}
      <Circle cx={24} cy={21} r={7} fill="#F9D55E" />
    </>}
    {kind === 'star' && <>
      <Polygon points="24,4 29,17 43,18 32,27 35,42 24,34 13,42 16,27 5,18 19,17" fill="#F8CC58" stroke="#DDA43C" strokeWidth={2} strokeLinejoin="round" />
      <Circle cx={20} cy={23} r={1.3} fill="#6E5947" /><Circle cx={28} cy={23} r={1.3} fill="#6E5947" />
      <Path d="M21 28Q24 31 27 28" fill="none" stroke="#6E5947" strokeWidth={1.5} strokeLinecap="round" />
    </>}
    {kind === 'butterfly' && <>
      <Ellipse cx={15} cy={16} rx={10} ry={12} fill="#F3A4CF" stroke="#D97BAA" strokeWidth={1.4} />
      <Ellipse cx={33} cy={16} rx={10} ry={12} fill="#F3A4CF" stroke="#D97BAA" strokeWidth={1.4} />
      <Ellipse cx={16} cy={31} rx={8} ry={9} fill="#F6C3DC" stroke="#D97BAA" strokeWidth={1.4} />
      <Ellipse cx={32} cy={31} rx={8} ry={9} fill="#F6C3DC" stroke="#D97BAA" strokeWidth={1.4} />
      <Path d="M24 15Q16 1 12 3M24 15Q32 1 36 3" fill="none" stroke="#73576A" strokeWidth={1.5} />
      <Ellipse cx={24} cy={25} rx={3} ry={15} fill="#73576A" />
    </>}
    {kind === 'bird' && <>
      <Path d="M8 30Q4 18 17 12Q31 6 38 19Q44 31 33 38Q18 44 8 30Z" fill="#9DD5DC" stroke="#5FA3AC" strokeWidth={2} />
      <Path d="M8 24L2 20L9 19M27 28Q18 17 13 29Q19 36 27 28Z" fill="#64B7C3" />
      <Circle cx={33} cy={20} r={2} fill="#33515A" /><Polygon points="40,24 47,27 40,29" fill="#F3A951" />
    </>}
    {kind === 'heart' && <Path d="M24 42C15 34 4 27 5 17C6 7 18 5 24 14C30 5 42 7 43 17C44 27 33 34 24 42Z" fill="#F47F84" stroke="#D85D68" strokeWidth={2} />}
    {kind === 'parcel' && <>
      <Path d="M6 17L24 7L42 17V39L24 45L6 38Z" fill="#E3B67E" stroke="#A9764A" strokeWidth={2} strokeLinejoin="round" />
      <Path d="M6 17L24 27L42 17M24 27V44M14 12L33 22M33 12L14 22" fill="none" stroke="#A9764A" strokeWidth={2} />
      <Path d="M17 10L35 20V26L17 16Z" fill="#F6DFAB" opacity={0.8} />
    </>}
  </Svg>;
}

export function AttentionFruitIcon({ kind, size = 42, tone = 'red' }: { kind: Fruit; size?: number; tone?: 'red' | 'green' }) {
  return <Svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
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
    {kind === 'pear' && <>
      <Path d="M24 12C19 11 17 16 17 20C17 24 9 28 9 35C9 44 39 44 39 35C39 28 31 24 31 20C31 16 29 11 24 12Z" fill="#D5CF63" stroke="#8E9449" strokeWidth={1.7} />
      <Path d="M24 13Q22 7 25 3M25 10Q31 3 38 7Q34 14 25 10Z" fill="#72A75C" stroke="#54844C" strokeWidth={1.5} />
      <Ellipse cx={17} cy={31} rx={3} ry={5} fill="#F5EAA7" opacity={0.8} />
    </>}
    {kind === 'peach' && <>
      <Path d="M24 13C9 5 5 20 9 32C13 44 22 45 24 41C26 45 36 44 40 32C44 20 39 5 24 13Z" fill="#F7A899" stroke="#D77976" strokeWidth={1.6} />
      <Path d="M24 15Q22 8 25 4M24 13Q33 4 40 8Q37 16 24 13ZM24 19Q27 29 24 40" fill="none" stroke="#CC7778" strokeWidth={1.5} />
      <Path d="M24 13Q33 4 40 8Q37 16 24 13Z" fill="#77AC64" />
    </>}
    {kind === 'kiwi' && <>
      <Ellipse cx={23} cy={27} rx={17} ry={15} fill="#9F7651" stroke="#704C38" strokeWidth={1.7} />
      <Ellipse cx={23} cy={27} rx={13} ry={11} fill="#91C96C" />
      <Ellipse cx={23} cy={27} rx={5} ry={4} fill="#F6EABD" />
      {Array.from({ length: 10 }, (_, i) => <Ellipse key={i} cx={23 + 9 * Math.cos(i * Math.PI / 5)} cy={27 + 7 * Math.sin(i * Math.PI / 5)} rx={0.8} ry={1.8} fill="#3D4439" />)}
    </>}
    {kind === 'pineapple' && <>
      <Path d="M16 15L10 7L22 12L24 2L27 12L39 7L32 16" fill="#6DA65D" stroke="#497E48" strokeWidth={1.4} />
      <Path d="M15 15C8 22 11 40 23 44C37 41 42 23 33 15Z" fill="#F2C457" stroke="#BE8C36" strokeWidth={1.7} />
      <Path d="M13 20L34 40M11 29L27 43M20 15L39 31M35 19L13 40M26 15L11 30M39 25L22 43" stroke="#D79739" strokeWidth={1.3} />
    </>}
    {kind === 'lemon' && <>
      <Path d="M8 27L3 24L9 20C14 8 37 8 41 20L46 23L41 27C37 40 14 42 8 27Z" fill="#F8DB57" stroke="#C7A638" strokeWidth={1.7} />
      <Path d="M13 18Q24 12 34 17" fill="none" stroke="#FFF4AE" strokeWidth={3} strokeLinecap="round" />
    </>}
    {kind === 'orange' && <>
      <Circle cx={24} cy={26} r={18} fill="#F3A34C" stroke="#C67936" strokeWidth={1.8} />
      <Path d="M23 11Q24 5 27 3M25 10Q32 3 39 8Q36 14 25 10" fill="#67A562" stroke="#4C814B" strokeWidth={1.5} />
      <Path d="M31 21L43 21M31 27L40 32M29 32L35 40" stroke="#FBD99B" strokeWidth={1.5} />
    </>}
    {kind === 'cherry' && <>
      <Path d="M16 23Q15 7 27 7Q23 15 32 24M26 9Q32 3 39 7Q35 13 26 9" fill="none" stroke="#618B51" strokeWidth={2} />
      <Path d="M26 9Q32 3 39 7Q35 13 26 9" fill="#72AB61" />
      <Circle cx={16} cy={31} r={10} fill="#E95867" stroke="#B83348" strokeWidth={1.5} />
      <Circle cx={33} cy={32} r={10} fill="#E95867" stroke="#B83348" strokeWidth={1.5} />
    </>}
  </Svg>;
}

export function Attention39FruitCount({ disabled = false, onResponseChange, round }: { disabled?: boolean; onResponseChange: (value: string) => void; round?: FruitCountRound }) {
  const reportMistake = useQuestionMistake();
  const { tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const target = round?.target ?? 'watermelon';
  const shownRows: CountKind[][] = round?.rows ?? rows;
  const answer = round?.answers[target] ?? answers[target as Fruit] ?? 7;
  const [selected, setSelected] = useState('');
  const correct = Number(selected) === answer;
  useQuestionDetail(`${withSubject(countLabels[target])} 몇 개인지 세어 보세요.`);

  useEffect(() => {
    onResponseChange(correct ? `${countLabels[target]} ${answer}개` : '');
  }, [answer, correct, onResponseChange, target]);

  return <View style={styles.container}>
    <Text style={styles.heading}>그림의 개수를 세어 보세요</Text>
    <View style={styles.fruitBoard}>
      {shownRows.map((row, rowIndex) => <View key={rowIndex} style={styles.fruitRow}>{row.map((kind, index) =>
        <View key={`${rowIndex}-${index}`} accessible accessibilityLabel={countLabels[kind]} style={styles.fruitTile}>
          <CountIcon kind={kind} size={tablet ? 54 : 42} />
        </View>)}</View>)}
    </View>
    <Text style={styles.choiceTitle}>{withTopic(countLabels[target])} 모두 몇 개인가요?</Text>
    <NumericAnswerChoices answer={answer} seed={shownRows.length + countLabels[target].length} selected={selected}
      disabled={disabled || correct} onChoose={value => { if (Number(value) !== answer) reportMistake(); setSelected(value); }} />
    {!!selected && <Text accessibilityLiveRegion="polite" style={[styles.choiceFeedback, !correct && styles.choiceWrong]}>
      {correct ? '정답이에요!' : '오답이에요. 그림을 다시 세고 골라보세요.'}
    </Text>}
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
