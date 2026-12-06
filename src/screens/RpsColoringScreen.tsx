import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAfterRoundFeedback } from '../components/useAfterRoundFeedback';
import { rpsChoices, rpsColoringExerciseId, rpsColoringRounds, type RpsHand } from '../data/rpsColoring';
import { questionProgress } from '../data/practiceSequence';
import { RpsHandImage } from '../components/RpsHandImage';
import { playSound } from '../features/sound/sounds';
import { koreanWordWrap, useActivityLayout, useResponsiveTextStyles } from '../layout';
import type { ActivityStackScreenProps } from '../navigation/types';
import { colors, fonts } from '../theme';

export function RpsColoringScreen({ navigation }: ActivityStackScreenProps<'RpsColoring'>) {
  const { width, fontScale, tablet, contentWidth } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const stacked = width < 380 || fontScale > 1.25;
  const choiceImageSize = stacked ? 84 : Math.min(tablet ? 112 : 91, Math.floor(contentWidth * 0.3) - 20);
  const [roundIndex, setRoundIndex] = useState(0);
  const [selected, setSelected] = useState<RpsHand | null>(null);
  const [answers, setAnswers] = useState<RpsHand[]>([]);
  const round = rpsColoringRounds[roundIndex];
  const question = `${round.referenceLabel}에게 지는 손은 무엇일까요?`;
  const correct = selected === round.answer;
  const roundCount = rpsColoringRounds.length;
  const lastRound = roundIndex === roundCount - 1;
  const finishedCount = roundIndex + (correct ? 1 : 0);

  const audio = question;
  function choose(hand: RpsHand) {
    if (correct) return;
    setSelected(hand);
    if (hand === round.answer) {
      setAnswers(current => current.length > roundIndex ? current : [...current, hand]);
      void playSound('correct');
    }
  }

  function next() {
    if (!correct || lastRound) return;
    setRoundIndex(roundIndex + 1);
    setSelected(null);
  }

  useAfterRoundFeedback(correct && lastRound && answers.length === roundCount, () => {
    navigation.replace('ActivityComplete', {
      activityId: 'attention', count: roundCount, correct: roundCount,
      activityTitle: '가위바위보 색칠하기', summary: '지는 손 세 개를 찾아 같은 색으로 칠했어요.',
      round: { kind: 'original', id: 'worksheet-attention-5', exerciseId: rpsColoringExerciseId, answer: answers.join(','), requireCorrect: true },
    });
  });

  return <View style={styles.screen}>
    <DetailLayout key={roundIndex} title="가위바위보 색칠하기" badge={`주의집중력 · ${questionProgress(1)}`} onBack={() => navigation.goBack()} drawingGestures={false}
      questionAudio={audio} questionResetKey={selected}>
      <Text lineBreakStrategyIOS="hangul-word" style={[styles.instructions, koreanWordWrap]}>색이 있는 손 그림을 보고, 그 손에 지는 그림을 찾아 같은 색으로 칠해요.</Text>
      <View style={styles.progressCard}>
        <Text accessibilityLiveRegion="polite" style={styles.progressCount}>색칠한 손 {finishedCount} / {roundCount}개</Text>
        <View accessibilityRole="progressbar" accessibilityLabel="가위바위보 색칠하기 진행"
          accessibilityValue={{ min: 0, max: roundCount, now: finishedCount }} style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${finishedCount / roundCount * 100}%` }]} />
        </View>
      </View>

      <View style={styles.referenceCard} accessible accessibilityLabel={`${round.colorName} ${round.referenceLabel} 그림`}>
        <Text style={styles.referenceHeading}>이 손을 살펴보세요</Text>
        <RpsHandImage hand={round.reference} size={140} tintColor={round.color} />
        <View style={styles.referenceName}><View style={[styles.colorDot, { backgroundColor: round.color }]} /><Text style={styles.referenceText}>{round.colorName} {round.referenceLabel}</Text></View>
      </View>

      <Text lineBreakStrategyIOS="hangul-word" style={[styles.question, koreanWordWrap]}>{question}</Text>
      <Text lineBreakStrategyIOS="hangul-word" style={[styles.hint, koreanWordWrap]}>아래 손 그림을 누르면 같은 색으로 칠해져요.</Text>
      <View style={styles.choices}>
        {rpsChoices.map(choice => {
          const chosen = selected === choice.id;
          const painted = chosen && correct;
          return <Pressable key={choice.id} accessibilityRole="button"
            accessibilityLabel={`${choice.label} 그림${painted ? `, ${round.colorName}으로 색칠 완료` : ''}`}
            accessibilityState={{ selected: chosen, disabled: correct }} disabled={correct} onPress={() => choose(choice.id)}
            style={({ pressed }) => [styles.choice, stacked ? styles.stackedChoice : styles.tileChoice, painted && styles.correctChoice, chosen && !correct && styles.wrongChoice, pressed && styles.pressed]}>
            <RpsHandImage hand={choice.id} size={choiceImageSize} tintColor={painted ? round.color : undefined} />
            <View style={[styles.choiceWords, stacked && styles.stackedWords]}>
              <Text style={styles.choiceName}>{choice.label}</Text>
              {painted && <Text style={styles.paintedLabel}>색칠 완료!</Text>}
              {chosen && !correct && <Text style={styles.retryLabel}>다시 선택</Text>}
            </View>
          </Pressable>;
        })}
      </View>
      <Text accessibilityLiveRegion="polite" style={[styles.feedback, selected !== null && !correct && styles.wrongFeedback]}>
        {selected === null ? '지는 손을 천천히 찾아보세요.' : correct
          ? `맞아요! ${round.answerLabel}는 ${round.referenceLabel}에게 져요. ${round.colorName}으로 칠했어요.`
          : selected === round.reference ? '같은 손 모양끼리는 비겨요. 다른 손을 골라보세요.'
            : '이 손은 지지 않아요. 다른 손을 골라보세요.'}
      </Text>
    </DetailLayout>
    {!lastRound && <View style={styles.footer}>
      <PrimaryButton title="다음 손으로" disabled={!correct} onPress={next} />
    </View>}
  </View>;
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  instructions: { marginTop: 10, marginBottom: 20, fontFamily: fonts.medium, fontSize: 26, lineHeight: 40, color: colors.body },
  progressCard: { padding: 17, marginBottom: 16, borderRadius: 19, backgroundColor: '#F0F4EB' },
  progressCount: { marginTop: 2, fontFamily: fonts.bold, fontSize: 25, lineHeight: 37, color: colors.ink, includeFontPadding: false },
  progressTrack: { height: 12, marginTop: 10, borderRadius: 8, backgroundColor: '#D7E1CE', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: '#E8BD55' },
  referenceCard: { alignItems: 'center', padding: 15, borderRadius: 23, backgroundColor: '#FFF3D1' },
  referenceHeading: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 35, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  referenceName: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  colorDot: { width: 20, height: 20, flexShrink: 0, borderRadius: 10, borderWidth: 1, borderColor: '#8A8259' },
  referenceText: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  question: { marginTop: 21, fontFamily: fonts.bold, fontSize: 30, lineHeight: 44, color: colors.ink, includeFontPadding: false },
  hint: { marginTop: 4, fontFamily: fonts.regular, fontSize: 23, lineHeight: 35, color: colors.body, includeFontPadding: false },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, marginTop: 13 },
  choice: { alignItems: 'center', borderWidth: 3, borderColor: '#E5E0D3', borderRadius: 19, backgroundColor: '#FFFFFF' },
  tileChoice: { width: '30%', minHeight: 158, padding: 7 },
  stackedChoice: { width: '100%', minHeight: 105, flexDirection: 'row', paddingHorizontal: 12 },
  choiceWords: { alignSelf: 'stretch', alignItems: 'center' },
  stackedWords: { flex: 1, minWidth: 0, marginLeft: 12, justifyContent: 'center', alignItems: 'flex-start' },
  choiceName: { fontFamily: fonts.bold, fontSize: 27, lineHeight: 40, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  paintedLabel: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 28, color: '#2C6A36', textAlign: 'center', includeFontPadding: false },
  retryLabel: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 28, color: '#A34554', textAlign: 'center', includeFontPadding: false },
  correctChoice: { borderColor: '#498853', backgroundColor: '#F5FAF2' },
  wrongChoice: { borderColor: '#B24B59', backgroundColor: '#FFF6F5' },
  feedback: { minHeight: 64, marginTop: 16, fontFamily: fonts.medium, fontSize: 21, lineHeight: 32, color: '#526C49', includeFontPadding: false },
  wrongFeedback: { color: '#984454' },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, backgroundColor: '#FFFDF8', borderTopWidth: 1, borderTopColor: '#EBE8DA' },
  pressed: { opacity: 0.78 },
});
