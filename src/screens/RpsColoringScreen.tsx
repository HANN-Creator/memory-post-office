import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { rpsChoices, rpsColoringExerciseId, rpsColoringRounds, type RpsHand } from '../data/rpsColoring';
import { playSound } from '../features/sound/sounds';
import type { HomeStackScreenProps } from '../navigation/types';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { useSession } from '../services/session';
import { colors, fonts } from '../theme';

export function RpsColoringScreen({ navigation }: HomeStackScreenProps<'RpsColoring'>) {
  const session = useSession();
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 360 || fontScale > 1.35;
  const requestId = useRef('');
  const [roundIndex, setRoundIndex] = useState(0);
  const [selected, setSelected] = useState<RpsHand | null>(null);
  const [answers, setAnswers] = useState<RpsHand[]>([]);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const round = rpsColoringRounds[roundIndex];
  const correct = selected === round.answer;
  const finishedCount = roundIndex + (correct ? 1 : 0);

  function choose(hand: RpsHand) {
    if (correct) return;
    setSelected(hand);
    if (hand === round.answer) {
      setAnswers(current => current.length > roundIndex ? current : [...current, hand]);
      void playSound('correct');
    }
  }

  function next() {
    if (!correct) return;
    if (roundIndex === rpsColoringRounds.length - 1) setDone(true);
    else {
      setRoundIndex(current => current + 1);
      setSelected(null);
    }
  }

  async function finishActivity() {
    if (busy || answers.length !== rpsColoringRounds.length) return;
    setNotice('');
    if (session) {
      setBusy(true);
      try {
        if (!requestId.current) requestId.current = randomUUID();
        const result = await dataService.submitExercise(requestId.current, rpsColoringExerciseId, answers.join(','));
        if (!result.correct) {
          setNotice('활동 기록을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.');
          setBusy(false);
          return;
        }
        void playSound('saved');
      } catch (error) {
        setNotice(authErrorMessage(error));
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    void playSound('complete');
    navigation.replace('ActivityComplete', {
      activityId: 'attention', count: 3, correct: 3, saved: !!session,
      activityTitle: '가위바위보 색칠하기', summary: '지는 손 세 개를 찾아 같은 색으로 칠했어요.',
    });
  }

  return <View style={styles.screen}>
    <DetailLayout key={`${done}-${roundIndex}`} title="가위바위보 색칠하기" badge="주의집중력 · 5번"
      description={done ? '지는 손 세 개를 모두 찾아 색칠했어요.' : '색이 있는 손 그림을 보고, 그 손에 지는 그림을 찾아 같은 색으로 칠해요.'}
      onBack={() => navigation.goBack()}>
      {!done ? <>
        <View style={styles.progressCard}>
          <Text style={styles.progressText}>문제 {roundIndex + 1} / 3</Text>
          <Text accessibilityLiveRegion="polite" style={styles.progressCount}>색칠한 손 {finishedCount} / 3개</Text>
          <View accessibilityRole="progressbar" accessibilityLabel="가위바위보 색칠하기 진행"
            accessibilityValue={{ min: 0, max: 3, now: finishedCount }} style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${finishedCount / 3 * 100}%` }]} />
          </View>
        </View>

        <View style={styles.referenceCard} accessible accessibilityLabel={`${round.colorName} ${round.referenceLabel} 그림`}>
          <Text style={styles.referenceHeading}>이 손을 살펴보세요</Text>
          <Image source={round.sample} style={styles.sampleImage} resizeMode="contain" accessible={false} />
          <View style={styles.referenceName}><View style={[styles.colorDot, { backgroundColor: round.color }]} /><Text style={styles.referenceText}>{round.colorName} {round.referenceLabel}</Text></View>
        </View>

        <Text style={styles.question}>{round.referenceLabel}에게 지는 손은 무엇일까요?</Text>
        <Text style={styles.hint}>아래 손 그림을 누르면 같은 색으로 칠해져요.</Text>
        <View style={styles.choices}>
          {rpsChoices.map(choice => {
            const chosen = selected === choice.id;
            const painted = chosen && correct;
            return <Pressable key={choice.id} accessibilityRole="button"
              accessibilityLabel={`${choice.label} 그림${painted ? `, ${round.colorName}으로 색칠 완료` : ''}`}
              accessibilityState={{ selected: chosen, disabled: correct }} disabled={correct} onPress={() => choose(choice.id)}
              style={({ pressed }) => [styles.choice, stacked ? styles.stackedChoice : styles.tileChoice, painted && styles.correctChoice, chosen && !correct && styles.wrongChoice, pressed && styles.pressed]}>
              <Image source={painted ? choice.colored : choice.outline} style={[styles.choiceImage, stacked && styles.stackedImage]} resizeMode="contain" accessible={false} />
              <View style={[styles.choiceWords, stacked && styles.stackedWords]}>
                <Text style={styles.choiceName}>{choice.label}</Text>
                {painted && <Text style={styles.paintedLabel}>색칠 완료!</Text>}
                {chosen && !correct && <Text style={styles.retryLabel}>다시 골라보세요</Text>}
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
      </> : <View style={styles.doneCard}>
        <Text style={styles.doneTitle}>세 손을 모두 색칠했어요!</Text>
        <Text style={styles.doneText}>보·가위·바위에 지는 손을 잘 찾았어요.</Text>
        <View style={styles.doneHands}>
          {rpsColoringRounds.map(item => {
            const match = rpsChoices.find(choice => choice.id === item.answer)!;
            return <View key={item.reference} style={styles.doneHand}>
              <Image source={match.colored} style={styles.doneImage} resizeMode="contain" accessible={false} />
              <Text style={styles.doneLabel}>{item.colorName} {match.label}</Text>
            </View>;
          })}
        </View>
        <ServiceNotice message={notice} />
      </View>}
    </DetailLayout>
    <View style={styles.footer}>
      <PrimaryButton title={done ? '활동 기록하고 마치기' : roundIndex === 2 ? '활동 마치기' : '다음 손으로'}
        disabled={!done && !correct} busy={busy} onPress={() => done ? void finishActivity() : next()} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  progressCard: { padding: 17, marginBottom: 16, borderRadius: 19, backgroundColor: '#F0F4EB' },
  progressText: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: '#687861', includeFontPadding: false },
  progressCount: { marginTop: 2, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  progressTrack: { height: 12, marginTop: 10, borderRadius: 8, backgroundColor: '#D7E1CE', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: '#E8BD55' },
  referenceCard: { alignItems: 'center', padding: 15, borderRadius: 23, backgroundColor: '#FFF3D1' },
  referenceHeading: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 29, color: colors.ink, includeFontPadding: false },
  sampleImage: { width: 140, height: 140, marginVertical: 3 },
  referenceName: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  colorDot: { width: 20, height: 20, borderRadius: 10, borderWidth: 1, borderColor: '#8A8259' },
  referenceText: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  question: { marginTop: 21, fontFamily: fonts.bold, fontSize: 22, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  hint: { marginTop: 4, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, marginTop: 13 },
  choice: { alignItems: 'center', borderWidth: 3, borderColor: '#E5E0D3', borderRadius: 19, backgroundColor: '#FFFFFF' },
  tileChoice: { width: '30%', minHeight: 146, padding: 7 },
  stackedChoice: { width: '100%', minHeight: 105, flexDirection: 'row', paddingHorizontal: 12 },
  choiceImage: { width: '100%', height: 91 },
  stackedImage: { width: 84, height: 84 },
  choiceWords: { alignSelf: 'stretch', alignItems: 'center' },
  stackedWords: { flex: 1, marginLeft: 12, alignItems: 'flex-start' },
  choiceName: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  paintedLabel: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 23, color: '#2C6A36', textAlign: 'center', includeFontPadding: false },
  retryLabel: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 23, color: '#A34554', textAlign: 'center', includeFontPadding: false },
  correctChoice: { borderColor: '#498853', backgroundColor: '#F5FAF2' },
  wrongChoice: { borderColor: '#B24B59', backgroundColor: '#FFF6F5' },
  feedback: { minHeight: 59, marginTop: 16, fontFamily: fonts.medium, fontSize: 17, lineHeight: 27, color: '#526C49', includeFontPadding: false },
  wrongFeedback: { color: '#984454' },
  doneCard: { alignItems: 'center', padding: 18, borderRadius: 23, backgroundColor: '#FFF2CE' },
  doneTitle: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  doneText: { marginTop: 5, fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.body, textAlign: 'center', includeFontPadding: false },
  doneHands: { flexDirection: 'row', gap: 8, marginTop: 18, alignSelf: 'stretch', justifyContent: 'space-between' },
  doneHand: { width: '31%', alignItems: 'center', paddingVertical: 8, borderRadius: 15, backgroundColor: '#FFFFFF' },
  doneImage: { width: 84, height: 84 },
  doneLabel: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 23, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, backgroundColor: '#FFFDF8', borderTopWidth: 1, borderTopColor: '#EBE8DA' },
  pressed: { opacity: 0.78 },
});
