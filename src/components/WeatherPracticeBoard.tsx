import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { WeatherRound } from '../data/practiceRounds';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { Weather12Table } from './Weather12Table';
import { NumericAnswerChoices } from './NumericAnswerChoices';

const digits = (value: string) => (value.match(/\d+/g) ?? []).map(Number).sort((a, b) => a - b).join(',');

export function WeatherPracticeBoard({ round, disabled, onCorrect, onQuestionChange }: {
  round: WeatherRound; disabled?: boolean; onCorrect: () => void; onQuestionChange?: (question: string) => void;
}) {
  const styles = useResponsiveTextStyles(sheet);
  const [answers, setAnswers] = useState<string[]>(round.questions.map(() => ''));
  const [focused, setFocused] = useState(0);
  const correct = round.questions.map((question, index) =>
    !!answers[index].trim() && digits(answers[index]) === digits(question.answer));

  useEffect(() => {
    if (correct.every(Boolean)) onCorrect();
  }, [correct.join(','), onCorrect]);

  return <View style={styles.card}>
    <Weather12Table days={round.forecast} month={round.month} />
    <Text style={styles.heading}>표를 보고 보기에서 날짜를 고르세요</Text>
    {round.questions.map((question, index) => <View key={question.prompt} style={styles.question}>
      <Text style={styles.prompt}>{question.prompt}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`${question.prompt}, ${answers[index] || '선택 전'}`}
        disabled={disabled} onPress={() => { setFocused(index); onQuestionChange?.(question.prompt); }}
        style={[styles.input, correct[index] && styles.correctInput, focused === index && styles.focusedInput]}>
        <Text style={styles.answerText}>{answers[index] || '보기를 눌러 고르세요'}</Text>
      </Pressable>
      {focused === index && <NumericAnswerChoices answer={question.answer} seed={index + round.month}
        selected={answers[index]} disabled={disabled || correct[index]}
        onChoose={value => {
          setAnswers(previous => previous.map((answer, position) => position === index ? value : answer));
          if (digits(value) === digits(question.answer) && index < round.questions.length - 1) {
            setFocused(index + 1);
            onQuestionChange?.(round.questions[index + 1].prompt);
          }
        }} />}
      {!!answers[index].trim() && <Text accessibilityLiveRegion="polite" style={[styles.feedback, !correct[index] && styles.incorrect]}>
        {correct[index] ? '정답이에요!' : '다시 살펴보세요.'}
      </Text>}
    </View>)}
    <Text accessibilityLiveRegion="polite" style={styles.progress}>{correct.filter(Boolean).length} / {round.questions.length}개 맞혔어요</Text>
  </View>;
}

const sheet = StyleSheet.create({
  card: { padding: 14, borderRadius: 22, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { marginTop: 22, marginBottom: 7, fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: colors.ink },
  question: { marginTop: 10, padding: 14, borderRadius: 17, backgroundColor: '#FFFFFF', gap: 9 },
  prompt: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 34, color: colors.ink },
  input: { minHeight: 62, borderRadius: 13, borderWidth: 2, borderColor: '#D7D8CB', backgroundColor: '#FFFEF9', paddingHorizontal: 16, justifyContent: 'center' },
  answerText: { fontFamily: fonts.bold, fontSize: 24, color: colors.ink },
  focusedInput: { borderColor: '#DCA245' },
  correctInput: { borderColor: '#5B985E', backgroundColor: '#ECF7EA' },
  feedback: { fontFamily: fonts.bold, fontSize: 18, color: '#287543' },
  incorrect: { color: '#A13E32' },
  progress: { marginTop: 17, fontFamily: fonts.bold, fontSize: 20, color: '#486543' },
});
