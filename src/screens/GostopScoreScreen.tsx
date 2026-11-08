import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { gostopCardGroups, gostopScoreAnswer, gostopScoreChoices, gostopScoreExerciseId, gostopTableImage } from '../data/gostopScore';
import { playSound } from '../features/sound/sounds';
import type { HomeStackScreenProps } from '../navigation/types';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { useSession } from '../services/session';
import { colors, fonts } from '../theme';

export function GostopScoreScreen({ navigation }: HomeStackScreenProps<'GostopScore'>) {
  const session = useSession();
  const { width } = useWindowDimensions();
  const tableImageHeight = (Math.min(width, 480) - 68) * 565 / 749;
  const requestId = useRef('');
  const [selected, setSelected] = useState<number | null>(null);
  const [tableOpen, setTableOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [done, setDone] = useState(false);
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
      activityId: 'attention', count: 1, correct: 1, saved: !!session,
      activityTitle: '고스톱 점수 계산하기', summary: '영희가 모은 패의 점수를 차근차근 더했어요.',
    });
  }

  return <View style={styles.screen}>
    <DetailLayout key={done ? 'done' : 'question'} title="고스톱 점수 계산하기" badge="주의집중력 · 6번"
      description="설날 영희네 집에서 가족끼리 고스톱을 쳤어요. 영희가 모은 패는 모두 몇 점일까요?"
      onBack={() => navigation.goBack()}>
      {!done ? <>
        <Pressable accessibilityRole="button" accessibilityLabel={tableOpen ? '탁자 위 패 접기' : '탁자 위 패 펼쳐 보기'}
          accessibilityState={{ expanded: tableOpen }} onPress={() => setTableOpen(value => !value)}
          style={({ pressed }) => [styles.tableToggle, pressed && styles.pressed]}>
          <View style={styles.toggleWords}>
            <Text style={styles.toggleTitle}>탁자 위에 놓인 패</Text>
            <Text style={styles.toggleDetail}>영희가 모은 패와 구분해 보세요.</Text>
          </View>
          <Text style={styles.toggleSymbol}>{tableOpen ? '−' : '+'}</Text>
        </Pressable>
        {tableOpen && <View style={styles.tableCard} accessible accessibilityLabel="탁자에 놓인 꽃 패 네 장과 뒤집힌 패 더미">
          <Image source={gostopTableImage} style={[styles.tableImage, { height: tableImageHeight }]} resizeMode="contain" accessible={false} />
        </View>}

        <Text style={styles.sectionTitle}>영희가 모은 패</Text>
        <Text style={styles.sectionHint}>그림을 세어 점수를 더해 보세요.</Text>
        {gostopCardGroups.map(group => <View key={group.id} style={styles.groupCard}>
          <View style={styles.groupHeader}>
            <Text style={styles.groupName}>{group.label}</Text>
            <Text style={styles.groupCount}>{group.countLabel}</Text>
          </View>
          <Image source={group.image} style={[styles.groupImage, { height: group.imageHeight }]} resizeMode="contain"
            accessibilityLabel={`${group.label} ${group.countLabel}`} />
        </View>)}

        <Pressable accessibilityRole="button" accessibilityLabel={helpOpen ? '점수 계산 도움말 접기' : '점수 계산 도움말 보기'}
          accessibilityState={{ expanded: helpOpen }} onPress={() => setHelpOpen(value => !value)}
          style={({ pressed }) => [styles.helpButton, pressed && styles.pressed]}>
          <Text style={styles.helpButtonText}>점수 계산 도움말 {helpOpen ? '접기' : '보기'}</Text>
          <Text style={styles.toggleSymbol}>{helpOpen ? '−' : '+'}</Text>
        </Pressable>
        {helpOpen && <View style={styles.helpCard}>
          <Text style={styles.helpLine}>광 4장은 4점이에요.</Text>
          <Text style={styles.helpLine}>새 패 3장으로 만든 고도리는 5점이에요.</Text>
          <Text style={styles.helpLine}>피 10장은 1점이에요.</Text>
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
        <Text accessibilityLiveRegion="polite" style={[styles.feedback, selected !== null && !correct && styles.wrongFeedback]}>
          {selected === null ? '천천히 계산한 뒤 점수를 골라 주세요.' : correct
            ? '맞아요! 점수 확인을 눌러 계산을 살펴보세요.'
            : '조금 달라요. 광·고도리·피 점수를 다시 더해 보세요.'}
        </Text>
      </> : <View style={styles.doneCard}>
        <Text style={styles.doneTitle}>맞아요, 10점이에요!</Text>
        <Text style={styles.doneIntro}>영희가 모은 패의 점수를 더했어요.</Text>
        {gostopCardGroups.map(group => <View key={group.id} style={styles.scoreRow}>
          <Text style={styles.scoreName}>{group.id === 'birds' ? '고도리' : group.label} {group.countLabel}</Text>
          <Text style={styles.scoreValue}>{group.scoreLabel}</Text>
        </View>)}
        <View style={styles.totalRow}><Text style={styles.totalLabel}>모두</Text><Text style={styles.totalValue}>10점</Text></View>
        <ServiceNotice message={notice} />
      </View>}
    </DetailLayout>
    <View style={styles.footer}>
      <PrimaryButton title={done ? '활동 기록하고 마치기' : '점수 확인'} disabled={!done && !correct} busy={busy}
        onPress={() => done ? void finishActivity() : setDone(true)} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  tableToggle: { minHeight: 72, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 17, paddingVertical: 10, borderRadius: 19, backgroundColor: '#F0F4EB' },
  toggleWords: { flex: 1 },
  toggleTitle: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 29, color: colors.ink, includeFontPadding: false },
  toggleDetail: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.body, includeFontPadding: false },
  toggleSymbol: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 32, color: '#648052', includeFontPadding: false },
  tableCard: { marginTop: 10, padding: 9, borderRadius: 19, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAE6D7' },
  tableImage: { width: '100%' },
  sectionTitle: { marginTop: 24, fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  sectionHint: { marginTop: 3, marginBottom: 13, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  groupCard: { padding: 14, marginBottom: 13, borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9E2D3' },
  groupHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  groupName: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: colors.ink, includeFontPadding: false },
  groupCount: { paddingHorizontal: 11, paddingVertical: 4, borderRadius: 12, backgroundColor: '#FFF0BD', fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: '#735E2F', includeFontPadding: false },
  groupImage: { width: '100%', marginTop: 10 },
  helpButton: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 17, borderRadius: 17, backgroundColor: '#EAF1E4' },
  helpButtonText: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27, color: '#526849', includeFontPadding: false },
  helpCard: { padding: 17, marginTop: 8, borderRadius: 16, backgroundColor: '#F5F8F0', gap: 7 },
  helpLine: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 27, color: colors.ink, includeFontPadding: false },
  helpNote: { marginTop: 3, fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, color: '#577047', includeFontPadding: false },
  question: { marginTop: 26, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  choices: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginTop: 13 },
  choice: { width: '48%', minHeight: 82, alignItems: 'center', justifyContent: 'center', borderRadius: 19, borderWidth: 3, borderColor: '#E4DEC9', backgroundColor: '#FFFFFF' },
  choiceNumber: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 40, color: colors.ink, includeFontPadding: false },
  choiceUnit: { fontFamily: fonts.medium, fontSize: 19 },
  correctChoice: { borderColor: '#4D9754', backgroundColor: '#EBF6E8' },
  wrongChoice: { borderColor: '#B55562', backgroundColor: '#FFF1F1' },
  feedback: { minHeight: 60, marginTop: 16, fontFamily: fonts.medium, fontSize: 17, lineHeight: 27, color: '#516E4D', includeFontPadding: false },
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
