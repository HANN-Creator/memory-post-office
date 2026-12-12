import { useQuestionMistake } from './QuestionOutcomeContext';
import { useContext, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { trailBulbPalette, type NumberCard, type NumberWorksheet } from '../data/numberPractice';
import { playSound } from '../features/sound/sounds';
import { koreanWordWrap, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { DetailScrollToContext } from './DetailLayout';
import { NumericAnswerChoices } from './NumericAnswerChoices';
import { useQuestionDetail } from './QuestionAudio';
import { WorksheetBulb, WorksheetPumpkin } from './ExecutionWorksheetArt';

type Props = { round: NumberWorksheet; seed: number; disabled?: boolean; onCorrect: () => void };
const readDigits = (value: string) => Array.from(value).join(' ');

function Legend({ legend }: { legend: NonNullable<NumberWorksheet['legend']> }) {
  const styles = useResponsiveTextStyles(sheet);
  return <View style={styles.legend} accessibilityLabel="색깔표">
    {legend.map(({ color, label }, index) => <View style={styles.key} key={label}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <Text style={styles.keyText}>{label} {index + 1}</Text>
    </View>)}
  </View>;
}

function Trail({ trail, solved, focus, wrong, disabled, onFocus }: {
  trail: NonNullable<NumberWorksheet['trail']>; solved: number[]; focus: number; wrong: boolean;
  disabled?: boolean; onFocus: (index: number) => void;
}) {
  const styles = useResponsiveTextStyles(sheet);
  const bulbs = trail.kind === 'bulbs';
  return <View style={[styles.trail, bulbs && styles.bulbTrail]}>
    {bulbs && <Svg width="100%" height="100%" viewBox="0 0 420 310" preserveAspectRatio="none"
      style={StyleSheet.absoluteFill} accessible={false} pointerEvents="none">
      <Path d="M36 19C105 12 245 18 318 18C382 18 408 49 401 84C395 107 373 120 338 120H83C24 120 9 149 13 188C17 219 57 231 104 224H368"
        fill="none" stroke="#446573" strokeWidth={4} strokeLinecap="round" />
    </Svg>}
    {trail.rows.map(({ colors: tones, slots }, row) => <View key={row} style={[
      styles.trackRow, bulbs && styles.lightTrackRow, bulbs && row === 1 && styles.reversedTrack,
    ]}>
      {!bulbs && <Svg width="100%" height={45} viewBox="0 0 420 50" preserveAspectRatio="none"
        style={styles.vine} accessible={false} pointerEvents="none">
        <Path d="M5 33Q37 2 70 22T148 24T227 24T307 17T411 29" fill="none" stroke="#568745" strokeWidth={4} strokeLinecap="round" />
        <Path d="M27 19Q28 3 45 8Q44 19 27 19M174 27Q177 10 195 14Q191 25 174 27M351 15Q349 4 367 5Q369 13 351 15"
          fill="#83AA58" stroke="#568745" strokeWidth={1.6} />
      </Svg>}
      {slots.map(({ number, card }, position) => {
        const open = card !== undefined && !solved.includes(card);
        const marked = card === focus && open;
        const artwork = bulbs ? <WorksheetBulb color={trailBulbPalette[tones![position]].color} width="100%" height={82} number />
          : <WorksheetPumpkin width="100%" height={72} />;
        const value = <Text style={[styles.trailValue, number >= 100 && styles.smallTrailValue, open && styles.trailBlank]}>{open ? '?' : number}</Text>;
        const slotStyle = [styles.trailSlot, bulbs && styles.lightSlot, card === undefined && styles.trailGiven, marked && styles.trailActive,
          marked && wrong && styles.wrong, card !== undefined && !open && styles.trailSolved];
        return open
          ? <Pressable key={position} accessibilityRole="button" accessibilityLabel={`${card + 1}번째 빈 ${bulbs ? '전구' : '호박'}`}
            accessibilityState={{ selected: marked, disabled }} disabled={disabled} onPress={() => onFocus(card)} style={slotStyle}>
            {artwork}{value}
          </Pressable>
          : <View key={position} style={slotStyle} accessible accessibilityLabel={`${bulbs ? '전구' : '호박'} ${number}`}>
            {artwork}{value}
          </View>;
      })}
    </View>)}
  </View>;
}

function CardTokens({ round, card, index, solved, disabled, onFocus }: {
  round: NumberWorksheet; card: NumberCard; index: number; solved?: boolean; disabled?: boolean; onFocus?: () => void;
}) {
  const styles = useResponsiveTextStyles(sheet);
  const value = round.illustration === 'color' ? readDigits(String(card.answer)) : card.answer;
  const contents = <Text style={[styles.value, round.illustration === 'color' && styles.code]}>{solved ? value : '?'}</Text>;
  return <View style={styles.tokens}>
    {card.tokens.map((token, position) => {
      if (token === null) return <View key={position} style={styles.answerCell}>
        {onFocus && !solved
          ? <Pressable accessibilityRole="button" accessibilityLabel={`${index + 1}번째 빈칸 고르기`}
            disabled={disabled} onPress={onFocus} style={styles.blank}>{contents}</Pressable>
          : <View style={[styles.blank, solved && styles.filled]}>{contents}</View>}
      </View>;
      const colorKey = typeof token === 'number' ? round.legend?.[token] : undefined;
      if (colorKey) return <View key={position} accessible accessibilityLabel={colorKey.label}
        style={[styles.colorShape, { backgroundColor: colorKey.color }]} />;
      return <Text key={position} style={[/^[가-힣]/.test(String(token)) ? styles.joiner : styles.value, koreanWordWrap]}>{token}</Text>;
    })}
  </View>;
}

function BulbCodes({ round, disabled, onCorrect }: Props) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet);
  const { contentWidth } = useActivityLayout();
  const [row, setRow] = useState(0);
  const [digit, setDigit] = useState(0);
  const [wrong, setWrong] = useState('');
  const [notice, setNotice] = useState('');
  const rowRefs = useRef<(View | null)[]>([]);
  const scrollTo = useContext(DetailScrollToContext);
  const done = row === round.cards.length;
  useQuestionDetail(round.prompt, row);

  function choose(value: string) {
    if (disabled || done) return;
    const answer = String(round.cards[row].answer);
    if (value !== answer[digit]) {
      reportMistake();
      setWrong(value);
      setNotice('오답이에요. 노란 테두리 전구의 색을 다시 보세요.');
      return;
    }
    setWrong('');
    if (digit + 1 < answer.length) {
      setDigit(digit + 1);
      setNotice('정답이에요! 다음 전구를 골라보세요.');
      void playSound('correct');
      return;
    }
    setDigit(0);
    setRow(row + 1);
    if (row + 1 === round.cards.length) {
      setNotice('정답이에요! 두 줄의 전구를 모두 맞혔어요.');
      onCorrect();
    } else {
      setNotice('정답이에요! 아랫줄 전구를 골라보세요.');
      void playSound('correct');
      requestAnimationFrame(() => {
        const next = rowRefs.current[row + 1];
        if (next) scrollTo?.(next);
      });
    }
  }

  return <View style={styles.stack}>
    <Legend legend={round.legend!} />
    {round.cards.length > 1 && <Text style={styles.progress}>{row} / {round.cards.length}줄 맞혔어요</Text>}
    {round.cards.map((card, i) => {
      const active = row === i && !done;
      return <View key={i} ref={view => { rowRefs.current[i] = view; }} collapsable={false}
        style={[styles.card, active && styles.active]}>
        <Text style={styles.prompt}>{i === 0 ? '윗줄' : '아랫줄'} · 전구 {card.tokens.length}개</Text>
        <View style={styles.codeStrip}>{card.tokens.map((token, position) => {
          const key = round.legend![Number(token)];
          const solved = i < row || active && position < digit;
          const current = active && position === digit;
          const shown = solved ? String(card.answer)[position] : '·';
          return <View key={position} accessible
            accessibilityLabel={`${position + 1}번째 전구, ${key.label}${solved ? `, 정답 ${shown}` : ''}`}
            style={[styles.codeBulbCell, contentWidth >= 780 && styles.wideBulbCell, current && styles.active, current && !!wrong && styles.wrong]}>
            <WorksheetBulb color={key.color} width={38} height={49} />
            <Text style={[styles.codeDigit, solved && styles.correctText]}>{shown}</Text>
          </View>;
        })}</View>
        {active && <>
          <Text style={[styles.prompt, koreanWordWrap]}>이 전구의 색은 몇 번인가요?</Text>
          <NumericAnswerChoices answer={0} options={['1', '2', '3', '4', '5']} incorrect={wrong} disabled={disabled} onChoose={choose} />
        </>}
      </View>;
    })}
    {!!notice && <Text accessibilityLiveRegion="polite" style={[styles.feedback, wrong ? styles.retry : styles.correctText]}>{notice}</Text>}
  </View>;
}

function CalculationAndNumberCards({ round, seed, disabled, onCorrect }: Props) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet);
  const [focus, setFocus] = useState(0);
  const [solved, setSolved] = useState<number[]>([]);
  const [wrong, setWrong] = useState('');
  const [notice, setNotice] = useState('');
  const [wordChoice, setWordChoice] = useState('');
  const cards = useRef<(View | null)[]>([]);
  const wordCard = useRef<View>(null);
  const scrollTo = useContext(DetailScrollToContext);
  const filled = solved.length === round.cards.length;
  const word = round.decodedWord;
  const completed = filled && (!word || wordChoice === word.answer);
  const wordPrompt = '아래 빈칸에 들어갈 알맞은 단어는 무엇일까요?';
  useQuestionDetail(filled && word ? wordPrompt : round.cards[focus].prompt, focus);

  function showCard(index: number) {
    setFocus(index);
    setWrong('');
    setNotice('');
  }

  function select(value: string) {
    if (disabled || filled || solved.includes(focus)) return;
    if (String(round.cards[focus].answer) !== value) {
      reportMistake();
      setWrong(value);
      setNotice('');
      return;
    }
    const next = [...solved, focus];
    setSolved(next);
    setWrong('');
    if (next.length === round.cards.length && !word) {
      onCorrect();
      return;
    }
    setNotice('정답이에요!');
    const nextFocus = round.cards.findIndex((_, index) => index > focus && !next.includes(index));
    const nextCard = nextFocus >= 0 ? nextFocus : round.cards.findIndex((_, index) => !next.includes(index));
    if (nextCard >= 0) setFocus(nextCard);
    if (!round.trail) requestAnimationFrame(() => {
      const destination = nextCard < 0 ? wordCard.current : cards.current[nextCard];
      if (destination) scrollTo?.(destination);
    });
    void playSound('correct');
  }

  function choices(index: number) {
    const card = round.cards[index];
    return <>
      {round.trail && <Text style={[styles.prompt, koreanWordWrap]}>노란 칸의 숫자를 골라보세요.</Text>}
      <NumericAnswerChoices answer={card.answer} options={card.options} seed={seed + index} incorrect={wrong}
        formatOption={round.illustration === 'color' ? readDigits : undefined} disabled={disabled} onChoose={select} />
      {!!wrong && <Text accessibilityLiveRegion="polite" style={styles.retry}>오답이에요. 다시 살펴보고 골라보세요.</Text>}
      {!!notice && <Text accessibilityLiveRegion="polite" style={[styles.feedback, styles.correctText]}>{notice}</Text>}
    </>;
  }

  return <View style={styles.stack}>
    {round.legend && <Legend legend={round.legend} />}
    {round.example && <View style={[styles.card, styles.example]}>
      <Text style={styles.prompt}>풀이 예시</Text>
      <CardTokens round={round} card={round.example} index={0} solved />
      {round.illustration === 'shape' && <Text style={styles.exampleEquation}>
        {round.example.tokens.map(token => token === null ? round.example!.answer : typeof token === 'number' ? token + 1 : token).join(' ')}
      </Text>}
    </View>}
    {(round.cards.length > 1 || word) && <Text style={styles.progress}>{solved.length + (word && completed ? 1 : 0)} / {round.cards.length + (word ? 1 : 0)}개 맞혔어요</Text>}
    {round.trail ? <>
      <Trail trail={round.trail} solved={solved} focus={focus} wrong={!!wrong} disabled={disabled} onFocus={showCard} />
      {!filled && <View style={styles.card}>{choices(focus)}</View>}
    </> : round.cards.map((card, index) => {
      const found = solved.includes(index);
      const active = index === focus && !filled;
      return <View key={index} ref={view => { cards.current[index] = view; }} collapsable={false}
        style={[styles.card, found && styles.solvedCard, active && styles.active, active && !!wrong && styles.wrong]}>
        <CardTokens round={round} card={card} index={index} solved={found} disabled={disabled} onFocus={() => showCard(index)} />
        {active && choices(index)}
      </View>;
    })}
    {word && <View ref={wordCard} collapsable={false} style={[styles.card, styles.wordCard]}>
      <Text style={[styles.prompt, koreanWordWrap]}>{wordPrompt}</Text>
      <View style={styles.wordTable}>{word.codes.map(code => {
        const index = round.cards.findIndex(card => card.answer === code);
        const shown = solved.includes(index);
        return <View key={code} style={styles.wordColumn}>
          <Text style={styles.wordCode}>{code}</Text>
          <Text style={[styles.wordLetter, shown && styles.correctText]}>{shown ? word.letters[index] : '□'}</Text>
        </View>;
      })}</View>
      {filled && <View style={styles.tokens}>{word.options.map(option => <Pressable key={option} accessibilityRole="button"
        disabled={disabled || completed} onPress={() => {
          setWordChoice(option);
          if (option === word.answer) onCorrect();
          else reportMistake();
        }} style={[styles.blank, styles.wordOption, wordChoice === option && (completed ? styles.filled : styles.wrong)]}>
        <Text style={styles.value}>{option}</Text>
      </Pressable>)}</View>}
      {!!wordChoice && !completed && <Text accessibilityLiveRegion="polite" style={styles.retry}>오답이에요. 표의 글자를 다시 읽어보세요.</Text>}
    </View>}
    {completed && <Text accessibilityLiveRegion="polite" style={styles.progress}>정답이에요! 모두 맞혔어요.</Text>}
  </View>;
}

export function NumberWorksheetPractice(props: Props) {
  return props.round.illustration === 'bulb-code' ? <BulbCodes {...props} /> : <CalculationAndNumberCards {...props} />;
}

const sheet = StyleSheet.create({
  stack: { gap: 13 },
  progress: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#2C6041' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, borderRadius: 16, padding: 11, backgroundColor: '#EAF2E6' },
  key: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 5, paddingHorizontal: 6 },
  keyText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: colors.ink },
  swatch: { width: 21, height: 21, borderRadius: 10.5, borderWidth: 1, borderColor: '#55594C' },
  card: { gap: 10, padding: 12, borderRadius: 17, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#DDE6D8' },
  active: { borderColor: '#8B6824', backgroundColor: '#FFF6DC' },
  wrong: { borderColor: '#C14940', backgroundColor: '#FFF0EC' },
  solvedCard: { backgroundColor: '#F3F8EF' },
  example: { backgroundColor: '#EDF3F7', borderColor: '#CDDDE6' },
  exampleEquation: { color: '#345970', textAlign: 'center', fontFamily: fonts.bold, fontSize: 21, lineHeight: 30 },
  tokens: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 9, rowGap: 10 },
  answerCell: { alignItems: 'center', gap: 5 },
  blank: { minWidth: 53, minHeight: 54, paddingHorizontal: 9, borderRadius: 10, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#9EB294', alignItems: 'center', justifyContent: 'center' },
  filled: { borderColor: '#3F7949', backgroundColor: '#EAF5E6' },
  colorShape: { width: 39, height: 39, borderRadius: 19.5, borderWidth: 1, borderColor: '#555B4F' },
  value: { fontFamily: fonts.bold, fontSize: 25, lineHeight: 34, color: colors.ink },
  code: { fontSize: 22, lineHeight: 32 },
  joiner: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 27, color: colors.ink },
  prompt: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 29, color: colors.ink },
  feedback: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27 },
  retry: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27, color: '#A53C32' },
  correctText: { color: '#256139' },
  trail: { borderRadius: 17, borderWidth: 1, borderColor: '#D8DFCC', backgroundColor: '#F5F7EB', paddingTop: 9, paddingBottom: 6, gap: 3 },
  bulbTrail: { alignSelf: 'center', width: '100%', maxWidth: 610, backgroundColor: '#F0F5F8', borderColor: '#D0E1E5', gap: 11, overflow: 'hidden' },
  trackRow: { flexDirection: 'row', paddingHorizontal: 8, alignItems: 'center', justifyContent: 'space-evenly', position: 'relative', minHeight: 80 },
  lightTrackRow: { minHeight: 89, paddingHorizontal: '10%' },
  reversedTrack: { flexDirection: 'row-reverse' },
  vine: { position: 'absolute', left: 0, top: 6, right: 0 },
  trailSlot: { width: '19.4%', maxWidth: 88, minHeight: 76, alignItems: 'center', justifyContent: 'center', borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
  lightSlot: { width: '24%', maxWidth: 82, minHeight: 87 },
  trailGiven: { borderColor: 'transparent' },
  trailActive: { borderColor: '#916624', backgroundColor: '#FFF1C3' },
  trailSolved: { borderColor: '#72A179' },
  trailValue: { position: 'absolute', top: '47%', fontFamily: fonts.bold, fontSize: 21, lineHeight: 26, color: colors.ink },
  smallTrailValue: { fontSize: 17 },
  trailBlank: { color: '#6E4A17' },
  codeStrip: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 5 },
  codeBulbCell: { flexBasis: '14.8%', minWidth: 36, minHeight: 77, borderWidth: 2, borderColor: '#E3E8DF', borderRadius: 11, alignItems: 'center', backgroundColor: '#FFFFFF' },
  wideBulbCell: { flexBasis: '7.6%' },
  codeDigit: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 24, color: '#677969' },
  wordCard: { borderColor: '#CFDFD2', backgroundColor: '#F3F8F5' },
  wordTable: { flexDirection: 'row', gap: 5 },
  wordColumn: { flex: 1, minWidth: 0, alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#BFD3C6', borderRadius: 10, overflow: 'hidden' },
  wordCode: { textAlign: 'center', width: '100%', backgroundColor: '#DCECE4', fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, paddingVertical: 5, color: colors.ink },
  wordLetter: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 34, paddingVertical: 5, color: colors.body },
  wordOption: { minWidth: '43%', minHeight: 57 },
});
