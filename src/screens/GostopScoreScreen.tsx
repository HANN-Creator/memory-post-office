import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { gostopCardGroups, gostopScoreAnswer, gostopScoreChoices, gostopScoreExerciseId } from '../data/gostopScore';
import { GostopBoard } from '../components/GostopBoard';
import { questionProgress } from '../data/practiceSequence';
import { playSound } from '../features/sound/sounds';
import type { ActivityStackScreenProps } from '../navigation/types';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { useSession } from '../services/session';
import { colors, fonts } from '../theme';

const problem = '설날 영희네 집에서 가족끼리 고스톱을 쳤어요. 영희가 모은 패는 모두 몇 점일까요?';
const audio = '영희가 모은 패는 모두 몇 점일까요?';

export function GostopScoreScreen({ navigation }: ActivityStackScreenProps<'GostopScore'>) {
  const session = useSession();
  const { contentWidth, fontScale, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const sideBySide = contentWidth >= 740 && fontScale <= 1.25;
  const boardWidth = fitActivityBoard(sideBySide ? (contentWidth - 20) * 0.57 : contentWidth, tablet ? 620 : 460, 2);
  const requestId = useRef('');
  const [selected, setSelected] = useState<number | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const correct = selected === gostopScoreAnswer;

  function choose(score: number) {
    if (correct) return;
    setSelected(score);
    if (score === gostopScoreAnswer) void playSound('correct');
  }

  async function finishActivity() {
    if (busy || !correct) return;
    setNotice('');
    if (session) {
      setBusy(true);
      try {
        if (!requestId.current) requestId.current = randomUUID();
        const result = await dataService.submitExercise(requestId.current, gostopScoreExerciseId, String(selected));
        if (!result.correct) {
          setNotice('활동 기록을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.');
          setBusy(false);
          return;
        }
      } catch (error) {
        setNotice(authErrorMessage(error));
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    if (navigation.isFocused()) navigation.replace('ActivityComplete', {
      activityId: 'attention', count: 1, correct: 1, saved: !!session,
      activityTitle: '고스톱 점수 계산하기', summary: `오광 15점, 고도리 5점, 피 1점을 더해 ${gostopScoreAnswer}점이에요.`,
      practiceId: 'worksheet-attention-6',
    });
  }

  return <View style={styles.screen}>
    <DetailLayout title="고스톱 점수 계산하기" badge={`주의집중력 · ${questionProgress(1)}`}
      description={problem} questionAudio={audio} questionResetKey={correct ? 'answered' : null}
      onBack={() => navigation.goBack()}>
      <View style={sideBySide && styles.columns}>
        <View style={sideBySide && { width: boardWidth + 2 }}>
          <View style={styles.boardCard} accessible accessibilityRole="image"
            accessibilityLabel="고스톱 판 전체. 위쪽에는 바닥에 놓인 패와 뒤집힌 더미가 있어요. 아래에는 영희가 모은 광 패 5장, 고도리 패 3장, 피 패 10장이 있어요.">
            <GostopBoard width={boardWidth} />
          </View>
          <Text style={styles.boardHint}>판 전체를 보고 영희가 모은 패의 점수를 더해 보세요.</Text>
        </View>

        <View style={sideBySide && styles.answerColumn}>
          <Pressable accessibilityRole="button" accessibilityLabel={helpOpen ? '점수 계산 도움말 접기' : '점수 계산 도움말 보기'}
            accessibilityState={{ expanded: helpOpen }} onPress={() => setHelpOpen(value => !value)}
            style={({ pressed }) => [styles.helpButton, pressed && styles.pressed]}>
            <Text style={styles.helpButtonText}>점수 계산 도움말 {helpOpen ? '접기' : '보기'}</Text>
            <Text style={styles.toggleSymbol}>{helpOpen ? '−' : '+'}</Text>
          </Pressable>
          {helpOpen && <View style={styles.helpCard}>
            {gostopCardGroups.map(group => <Text key={group.id} style={styles.helpLine}>{group.hint}</Text>)}
            <Text style={styles.helpNote}>세 점수를 모두 더해 보세요.</Text>
          </View>}

          <Text style={styles.question}>영희의 점수는 몇 점일까요?</Text>
          <View style={styles.choices}>
            {gostopScoreChoices.map(score => {
              const chosen = selected === score;
              return <Pressable key={score} accessibilityRole="button" accessibilityLabel={`${score}점`}
                accessibilityState={{ selected: chosen, disabled: correct }} disabled={correct} onPress={() => choose(score)}
                style={({ pressed }) => [styles.choice, chosen && (correct ? styles.correctChoice : styles.wrongChoice), pressed && styles.pressed]}>
                <Text style={styles.choiceNumber}>{score}<Text style={styles.choiceUnit}>점</Text></Text>
              </Pressable>;
            })}
          </View>
          {!correct && <Text accessibilityLiveRegion="polite" style={[styles.feedback, selected !== null && styles.wrongFeedback]}>
            {selected === null ? '천천히 계산한 뒤 점수를 골라 주세요.' : '조금 달라요. 광·고도리·피 점수를 다시 더해 보세요.'}
          </Text>}
        </View>
      </View>
      {correct && <View style={styles.doneCard}>
        <Text accessibilityLiveRegion="polite" style={styles.doneTitle}>맞아요, {gostopScoreAnswer}점이에요!</Text>
        <Text style={styles.doneIntro}>영희가 모은 패의 점수를 더했어요.</Text>
        {gostopCardGroups.map(group => <View key={group.id} style={styles.scoreRow}>
          <Text style={styles.scoreName}>{group.label} {group.count}장</Text>
          <Text style={styles.scoreValue}>{group.score}점</Text>
        </View>)}
        <View style={styles.totalRow}><Text style={styles.totalLabel}>모두</Text><Text style={styles.totalValue}>{gostopScoreAnswer}점</Text></View>
      </View>}
    </DetailLayout>
    <View style={styles.footer}>
      <ServiceNotice message={notice} />
      <PrimaryButton title="활동 마치기" disabled={!correct} busy={busy} onPress={() => void finishActivity()} />
    </View>
  </View>;
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  toggleSymbol: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, color: '#648052', includeFontPadding: false },
  columns: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  answerColumn: { flex: 1, minWidth: 0 },
  boardCard: { overflow: 'hidden', borderRadius: 20, borderWidth: 1, borderColor: '#E6DED0', backgroundColor: '#FFFFFF', alignItems: 'center' },
  boardHint: { marginTop: 12, fontFamily: fonts.medium, fontSize: 20, lineHeight: 30, color: colors.body, includeFontPadding: false },
  helpButton: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 17, borderRadius: 17, backgroundColor: '#EAF1E4' },
  helpButtonText: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: '#526849', includeFontPadding: false },
  helpCard: { padding: 17, marginTop: 8, borderRadius: 16, backgroundColor: '#F5F8F0', gap: 7 },
  helpLine: { fontFamily: fonts.medium, fontSize: 21, lineHeight: 32, color: colors.ink, includeFontPadding: false },
  helpNote: { marginTop: 3, fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, color: '#577047', includeFontPadding: false },
  question: { marginTop: 26, fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginTop: 13 },
  choice: { width: '48%', minHeight: 82, alignItems: 'center', justifyContent: 'center', borderRadius: 19, borderWidth: 3, borderColor: '#E4DEC9', backgroundColor: '#FFFFFF' },
  choiceNumber: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 40, color: colors.ink, includeFontPadding: false },
  choiceUnit: { fontFamily: fonts.medium, fontSize: 19 },
  correctChoice: { borderColor: '#4D9754', backgroundColor: '#EBF6E8' },
  wrongChoice: { borderColor: '#B55562', backgroundColor: '#FFF1F1' },
  feedback: { minHeight: 60, marginTop: 16, fontFamily: fonts.medium, fontSize: 20, lineHeight: 30, color: '#516E4D', includeFontPadding: false },
  wrongFeedback: { color: '#9B4857' },
  doneCard: { padding: 20, borderRadius: 23, backgroundColor: '#FFF2CE' },
  doneTitle: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 38, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  doneIntro: { marginTop: 5, marginBottom: 17, fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.body, textAlign: 'center', includeFontPadding: false },
  scoreRow: { minHeight: 59, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 14, marginBottom: 9, borderRadius: 15, backgroundColor: '#FFFFFF' },
  scoreName: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 27, color: colors.ink, includeFontPadding: false },
  scoreValue: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: '#55734A', includeFontPadding: false },
  totalRow: { minHeight: 67, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, marginTop: 8, borderRadius: 16, backgroundColor: '#E6F2DF' },
  totalLabel: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: colors.ink, includeFontPadding: false },
  totalValue: { fontFamily: fonts.bold, fontSize: 27, lineHeight: 40, color: '#3A6938', includeFontPadding: false },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, backgroundColor: '#FFFDF8', borderTopWidth: 1, borderTopColor: '#EBE8DA' },
  pressed: { opacity: 0.78 },
});

const tabletStyles = { helpButton: { minHeight: 68 }, choice: { minHeight: 96 } };
