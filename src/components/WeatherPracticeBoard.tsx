import { useQuestionMistake } from './QuestionOutcomeContext';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { WeatherRound } from '../data/recallPractice';
import { playSound } from '../features/sound/sounds';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { Weather12Table } from './Weather12Table';
import { NumericAnswerChoices } from './NumericAnswerChoices';
import { useQuestionDetail } from './QuestionAudio';

export function WeatherPracticeBoard({ round, disabled, onCorrect }: {
  round: WeatherRound; disabled?: boolean; onCorrect: () => void;
}) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet);
  const [step, setStep] = useState(0);
  const [mistake, setMistake] = useState('');
  const [lastAnswer, setLastAnswer] = useState('');
  const question = round.questions[step];
  useQuestionDetail((question ?? round.questions.at(-1))?.prompt ?? '', Math.min(step, round.questions.length - 1));

  return <View style={styles.card}>
    <Weather12Table days={round.forecast} month={round.month} />
    <Text accessibilityLiveRegion="polite" style={styles.progress}>{step} / {round.questions.length}개 맞혔어요</Text>
    {question && <View style={styles.question}>
      <Text style={styles.prompt}>{question.prompt}</Text>
      <NumericAnswerChoices answer={question.answer} options={question.options}
        incorrect={mistake} disabled={disabled} onChoose={value => {
          if (value !== question.answer) {
            reportMistake();
            setMistake(value);
            return;
          }
          setMistake('');
          setLastAnswer(value);
          setStep(step + 1);
          if (step + 1 === round.questions.length) onCorrect();
          else void playSound('correct');
        }} />
    </View>}
    {(mistake || lastAnswer) && <Text accessibilityLiveRegion="polite" style={[styles.feedback, !!mistake && styles.incorrect]}>
      {mistake ? '오답이에요. 날씨 표를 다시 살펴보세요.'
        : question ? `정답이에요! ${lastAnswer}` : '정답이에요! 이 날씨 표의 문제를 모두 풀었어요.'}
    </Text>}
  </View>;
}

const sheet = StyleSheet.create({
  card: { padding: 14, borderRadius: 22, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  question: { marginTop: 10, padding: 14, borderRadius: 17, backgroundColor: '#FFFFFF', gap: 9 },
  prompt: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 34, color: colors.ink },
  feedback: { marginTop: 10, fontFamily: fonts.bold, fontSize: 21, lineHeight: 30, color: '#287543' },
  incorrect: { color: '#A13E32' },
  progress: { marginTop: 17, fontFamily: fonts.bold, fontSize: 20, color: '#486543' },
});
