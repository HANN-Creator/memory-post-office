import { useActivityLayout, useResponsiveTextStyles } from '../layout';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { HandPose } from '../components/HandPose';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { useSession } from '../services/session';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import type { ActivityStackScreenProps } from '../navigation/types';

type Phase = 'intro' | 'exercise' | 'pause' | 'between' | 'done';
const setCount = 4;

export function HandExerciseScreen({ navigation }: ActivityStackScreenProps<'HandExercise'>) {
  const { contentWidth, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const exampleHand = Math.min(tablet ? 110 : 86, Math.floor((contentWidth - 80) / 3));
  const exerciseHand = Math.min(tablet ? 148 : 116, Math.floor((contentWidth - 40) / 2));
  const session = useSession();
  const requestId = useRef('');
  const [phase, setPhase] = useState<Phase>('intro');
  const [setNumber, setSetNumber] = useState(1);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  function finishSet() {
    void playSound('correct');
    if (setNumber === setCount) setPhase('done');
    else setPhase('between');
  }

  async function finishActivity() {
    if (busy) return;
    setNotice('');
    if (session) {
      setBusy(true);
      try {
        if (!requestId.current) requestId.current = randomUUID();
        await dataService.submitExercise(requestId.current, 'finger-exercise-step1', 'completed');
      } catch (error) {
        setNotice(authErrorMessage(error));
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    navigation.replace('ActivityComplete', {
      activityId: 'attention', count: 80, correct: 0, saved: !!session,
      activityTitle: '손가락 운동하기 · 1단계',
      unscored: true,
      summary: '20회씩 네 세트를 천천히 마쳤어요.',
    });
  }

  const currentSetText = `${setNumber} / ${setCount} 세트`;

  return <DetailLayout title="손가락 운동하기" badge="주의집중력" description="양손을 천천히 쥐었다 펴보세요." onBack={() => navigation.goBack()}>
    {phase === 'intro' && <>
      <View style={styles.introCard}>
        <Text style={styles.eyebrow}>오늘의 손 운동</Text>
        <Text style={styles.introTitle}>손을 쥐고, 펴고, 다시 쥐어요</Text>
        <Text style={styles.introText}>무리하지 말고 편안한 속도로 따라 해보세요.</Text>
        <View style={styles.posePair}>
          <View style={styles.poseColumn}><HandPose pose="fist" size={exampleHand} /><Text style={styles.poseLabel}>주먹 쥐기</Text></View>
          <Text accessibilityElementsHidden style={styles.arrow}>→</Text>
          <View style={styles.poseColumn}><HandPose pose="open" size={exampleHand} /><Text style={styles.poseLabel}>손 펴기</Text></View>
          <Text accessibilityElementsHidden style={styles.arrow}>→</Text>
          <View style={styles.poseColumn}><HandPose pose="fist" size={exampleHand} /><Text style={styles.poseLabel}>다시 쥐기</Text></View>
        </View>
      </View>
      <View style={styles.goalCard}>
        <View style={styles.goal}><Text style={styles.goalNumber}>20회</Text><Text style={styles.goalLabel}>한 세트</Text></View>
        <View style={styles.goalDivider} />
        <View style={styles.goal}><Text style={styles.goalNumber}>4세트</Text><Text style={styles.goalLabel}>천천히 반복해요</Text></View>
      </View>
      <PrimaryButton title="운동 시작하기" onPress={() => setPhase('exercise')} style={styles.primary} />
    </>}

    {phase === 'exercise' && <>
      <View style={styles.progressCard}>
        <Text style={styles.progressLabel}>진행 상황</Text>
        <Text accessibilityLiveRegion="polite" style={styles.progressNumber}>{currentSetText}</Text>
        <View accessibilityRole="progressbar" accessibilityLabel="운동 세트 진행" accessibilityValue={{ min: 0, max: setCount, now: setNumber - 1 }} style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${((setNumber - 1) / setCount) * 100}%` }]} />
        </View>
      </View>
      <View style={styles.exerciseCard}>
        <Text style={styles.exerciseTitle}>양손을 가볍게 움직여요</Text>
        <View style={styles.posePairActive}>
          <View style={styles.poseColumn}><HandPose pose="fist" size={exerciseHand} /><Text style={styles.poseLabel}>주먹을 쥐어요</Text></View>
          <Text accessibilityElementsHidden style={styles.activeArrow}>↔</Text>
          <View style={styles.poseColumn}><HandPose pose="open" size={exerciseHand} /><Text style={styles.poseLabel}>손을 펴요</Text></View>
        </View>
        <View style={styles.repetitionPill}><Text style={styles.repetitionNumber}>20회</Text><Text style={styles.repetitionText}>마치면 아래 버튼을 눌러주세요.</Text></View>
      </View>
      <PrimaryButton title="20회 마쳤어요" onPress={finishSet} style={styles.primary} />
      <PrimaryButton title="잠시 쉬기" onPress={() => setPhase('pause')} style={styles.secondary} />
    </>}

    {phase === 'pause' && <View style={styles.stateCard}>
      <Text style={styles.stateEmoji}>🌿</Text><Text style={styles.stateTitle}>잠깐 쉬어가요</Text>
      <Text style={styles.stateText}>괜찮아지면 현재 세트부터 이어서 할 수 있어요.</Text>
      <PrimaryButton title="계속하기" onPress={() => setPhase('exercise')} style={styles.primary} />
    </View>}

    {phase === 'between' && <View style={styles.stateCard}>
      <Text style={styles.stateEmoji}>☀️</Text><Text style={styles.stateTitle}>{setNumber}세트를 마쳤어요</Text>
      <Text style={styles.stateText}>손을 편하게 쉬었다가 준비되면 다음 세트를 시작하세요.</Text>
      <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${(setNumber / setCount) * 100}%` }]} /></View>
      <PrimaryButton title={`${setNumber + 1}세트 시작하기`} onPress={() => { setSetNumber(value => value + 1); setPhase('exercise'); }} style={styles.primary} />
    </View>}

    {phase === 'done' && <View style={styles.stateCard}>
      <Text style={styles.stateEmoji}>🌼</Text><Text style={styles.stateTitle}>운동을 마쳤어요!</Text>
      <Text style={styles.stateText}>20회씩 네 세트, 모두 80회를 천천히 해보셨어요.</Text>
      <PrimaryButton title="활동 기록하고 마치기" busy={busy} onPress={() => void finishActivity()} style={styles.primary} />
      <ServiceNotice message={notice} />
    </View>}
  </DetailLayout>;
}

const baseStyles = StyleSheet.create({
  introCard: { padding: 18, borderRadius: 24, backgroundColor: '#FFF3D0', alignItems: 'center' },
  eyebrow: { alignSelf: 'flex-start', fontFamily: fonts.bold, fontSize: 15, lineHeight: 23, color: '#8A6C32', includeFontPadding: false },
  introTitle: { marginTop: 8, textAlign: 'center', fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  introText: { marginTop: 4, textAlign: 'center', fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  posePair: { marginTop: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', alignSelf: 'stretch' },
  poseColumn: { flex: 1, alignItems: 'center', gap: 1 },
  poseLabel: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 21, color: '#5E5E54', textAlign: 'center', includeFontPadding: false },
  arrow: { fontFamily: fonts.bold, fontSize: 20, color: '#9A8D6D' },
  goalCard: { marginTop: 15, paddingVertical: 13, borderRadius: 20, backgroundColor: '#F3F3E9', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  goal: { flex: 1, alignItems: 'center', gap: 2 },
  goalNumber: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#4D5644', includeFontPadding: false },
  goalLabel: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: '#727660', includeFontPadding: false },
  goalDivider: { width: 1, height: 42, backgroundColor: '#DEDCCF' },
  primary: { marginTop: 18 },
  secondary: { marginTop: 10, backgroundColor: '#ECEFE1' },
  progressCard: { padding: 17, borderRadius: 19, backgroundColor: '#F2F3EB' },
  progressLabel: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: '#737865', includeFontPadding: false },
  progressNumber: { marginTop: 2, fontFamily: fonts.bold, fontSize: 25, lineHeight: 37, color: colors.ink, includeFontPadding: false },
  progressTrack: { height: 12, marginTop: 9, overflow: 'hidden', borderRadius: 8, backgroundColor: '#DDE2D1' },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: '#E8BD55' },
  exerciseCard: { marginTop: 14, padding: 16, alignItems: 'center', borderRadius: 24, backgroundColor: '#FFF8E7' },
  exerciseTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, textAlign: 'center', color: colors.ink, includeFontPadding: false },
  posePairActive: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', marginTop: 14 },
  activeArrow: { marginHorizontal: 4, fontFamily: fonts.bold, fontSize: 27, color: '#9A8D6D' },
  repetitionPill: { marginTop: 10, minHeight: 62, alignSelf: 'stretch', borderRadius: 18, backgroundColor: '#F1EBD9', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 10 },
  repetitionNumber: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#705C2E', includeFontPadding: false },
  repetitionText: { flexShrink: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: '#655F51', includeFontPadding: false },
  stateCard: { marginTop: 18, padding: 22, alignItems: 'center', borderRadius: 24, backgroundColor: '#F5F3E9', gap: 10 },
  stateEmoji: { fontSize: 42, lineHeight: 58 },
  stateTitle: { fontFamily: fonts.bold, fontSize: 25, lineHeight: 37, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  stateText: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.body, textAlign: 'center', includeFontPadding: false },
});
