import { useContext, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NumberWorksheet } from '../data/numberPractice';
import { playSound } from '../features/sound/sounds';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { NumericAnswerChoices } from './NumericAnswerChoices';
import { useQuestionDetail } from './QuestionAudio';
import { DetailScrollToContext } from './DetailLayout';

export function NumberWorksheetPractice({ round, seed, disabled, onCorrect }: {
  round: NumberWorksheet; seed: number; disabled?: boolean; onCorrect: () => void;
}) {
  const styles = useResponsiveTextStyles(sheet);
  const [focus, setFocus] = useState(0);
  const [solved, setSolved] = useState<number[]>([]);
  const [incorrect, setIncorrect] = useState(false);
  const [wordChoice, setWordChoice] = useState('');
  const cards = useRef<(View | null)[]>([]);
  const wordCard = useRef<View>(null);
  const scrollTo = useContext(DetailScrollToContext);
  const filled = solved.length === round.cards.length;
  const completed = filled && (!round.decodedWord || wordChoice === round.decodedWord.answer);
  useQuestionDetail(filled && round.decodedWord ? '숫자가 작은 순서대로 글자를 읽으면 무슨 낱말이 되나요?' : round.cards[focus].prompt, focus);

  function select(value: string) {
    if (disabled || solved.includes(focus)) return;
    const correct = String(round.cards[focus].answer) === value;
    setIncorrect(!correct);
    if (!correct) return;
    const next = [...solved, focus];
    setSolved(next);
    const nextFocus = round.cards.findIndex((_, index) => index > focus && !next.includes(index));
    const firstUnsolved = round.cards.findIndex((_, index) => !next.includes(index));
    if (firstUnsolved === -1 && !round.decodedWord) onCorrect();
    else {
      const nextCard = nextFocus >= 0 ? nextFocus : firstUnsolved;
      if (nextCard >= 0) setFocus(nextCard);
      requestAnimationFrame(() => {
        const destination = nextCard < 0 ? wordCard.current : cards.current[nextCard];
        if (destination) scrollTo?.(destination);
      });
      void playSound('correct');
    }
  }

  return <View style={styles.stack}>
    {!!round.legend && <View style={styles.legend} accessibilityLabel="색깔표">
      {round.legend.map(({ color, label }, index) => <View style={styles.key} key={label}>
        <View style={[styles.swatch, { backgroundColor: color }]} />
        <Text style={styles.keyText}>{label} {index + 1}</Text>
      </View>)}
    </View>}
    <Text style={styles.progress}>{solved.length} / {round.cards.length}개 맞혔어요</Text>
    {round.cards.map((card, index) => {
      const found = solved.includes(index);
      const active = index === focus && !filled;
      return <View key={index} ref={view => { cards.current[index] = view; }} collapsable={false} style={[styles.card, active && styles.active, active && incorrect && styles.wrong]}>
        <View style={styles.tokens}>
          {card.tokens.map((token, position) => {
            if (token === null) return <Pressable key={position} accessibilityRole="button"
              accessibilityLabel={found ? `정답 ${card.answer}` : `${index + 1}번째 빈칸 고르기`}
              disabled={found || disabled} onPress={() => { setFocus(index); setIncorrect(false); }}
              style={[styles.blank, found && styles.filled]}>
              <Text style={[styles.value, typeof card.answer === 'string' && styles.code]}>{found ? card.answer : '?'}</Text>
            </Pressable>;
            const colorKey = typeof token === 'number' ? round.legend?.[token] : undefined;
            if (colorKey) return <View key={position} accessible accessibilityLabel={colorKey.label} style={[
              styles.colorShape, { backgroundColor: colorKey.color }, round.illustration === 'bulb' && styles.bulb,
              round.illustration === 'shape' && position % 3 === 0 && styles.square,
            ]} />;
            const illustratedNumber = typeof token === 'string' && /^\d+$/.test(token) && (round.illustration === 'bulb' || round.illustration === 'pumpkin');
            return <View key={position} style={illustratedNumber && [styles.numberPicture, round.illustration === 'pumpkin' && styles.pumpkin]}>
              <Text style={styles.value}>{token}</Text>
            </View>;
          })}
          {found && round.decodedWord && <Text style={styles.letter}>{round.decodedWord.letters[index]}</Text>}
        </View>
        {active && <>
          <Text style={styles.prompt}>{card.prompt}</Text>
          <NumericAnswerChoices answer={card.answer} seed={seed + index} disabled={disabled} onChoose={select} />
          {incorrect && <Text accessibilityLiveRegion="polite" style={styles.retry}>오답이에요. 위 내용을 다시 살펴보세요.</Text>}
        </>}
      </View>;
    })}
    {filled && round.decodedWord && <View ref={wordCard} collapsable={false} style={styles.card}>
      <Text style={styles.prompt}>숫자가 작은 순서대로 글자를 읽으면 무슨 낱말이 되나요?</Text>
      <View style={styles.tokens}>{round.decodedWord.options.map(word => <Pressable key={word} accessibilityRole="button"
        disabled={disabled || completed} onPress={() => {
          setWordChoice(word);
          if (word === round.decodedWord?.answer) onCorrect();
        }} style={[styles.blank, wordChoice === word && (completed ? styles.filled : styles.wrong)]}><Text style={styles.value}>{word}</Text></Pressable>)}</View>
      {!!wordChoice && !completed && <Text accessibilityLiveRegion="polite" style={styles.retry}>글자의 순서를 다시 확인해 보세요.</Text>}
    </View>}
    {completed && <Text accessibilityLiveRegion="polite" style={styles.progress}>정답이에요! 모두 맞혔어요.</Text>}
  </View>;
}

const sheet = StyleSheet.create({
  stack: { gap: 12 },
  progress: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 30, color: '#376444' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, borderRadius: 16, padding: 12, backgroundColor: '#EAF2E6' },
  key: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 5 },
  keyText: { fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  swatch: { width: 20, height: 20, borderRadius: 5, borderWidth: 1, borderColor: '#596251' },
  card: { gap: 10, padding: 12, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#DDE6D8' },
  active: { borderColor: '#9B7B30', backgroundColor: '#FFF9E8' },
  wrong: { borderColor: '#C14940', backgroundColor: '#FFF0EC' },
  tokens: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 9, rowGap: 10 },
  blank: { minWidth: 54, minHeight: 52, paddingHorizontal: 9, borderRadius: 10, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: '#9EB294', alignItems: 'center', justifyContent: 'center' },
  filled: { borderColor: '#3F7949', backgroundColor: '#EAF5E6' },
  colorShape: { width: 35, height: 35, borderRadius: 17, borderWidth: 1, borderColor: '#555B4F' },
  square: { borderRadius: 5 },
  bulb: { height: 36, width: 30, borderBottomWidth: 6 },
  numberPicture: { minWidth: 58, padding: 6, borderRadius: 23, backgroundColor: '#F8E9A8', alignItems: 'center' },
  pumpkin: { borderRadius: 18, backgroundColor: '#F8C585' },
  value: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 34, color: colors.ink },
  code: { fontSize: 19 },
  letter: { fontFamily: fonts.bold, fontSize: 23, color: '#376444' },
  prompt: { fontFamily: fonts.medium, fontSize: 19, lineHeight: 28, color: colors.ink },
  retry: { fontFamily: fonts.bold, fontSize: 18, color: '#A53C32' },
});
