import { useActivityLayout, useResponsiveTextStyles } from '../layout';
import { useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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

type Phase = 'intro' | 'exercise' | 'pause' | 'done';
const repetitions = 20;

function HandPair({ leftOpen, size }: { leftOpen: boolean; size: number }) {
  const styles = useResponsiveTextStyles(baseStyles);
  return <View accessible accessibilityLabel={leftOpen ? '왼손은 펴고 오른손은 주먹 쥐기' : '왼손은 주먹 쥐고 오른손은 펴기'} style={styles.pair}>
    <View style={styles.handCard}>
      <Text style={styles.handSide}>왼손</Text>
      <HandPose pose={leftOpen ? 'open' : 'fist'} hand="left" size={size} />
      <Text style={styles.handAction}>{leftOpen ? '손 펴기' : '주먹 쥐기'}</Text>
    </View>
    <View style={styles.handCard}>
      <Text style={styles.handSide}>오른손</Text>
      <HandPose pose={leftOpen ? 'fist' : 'open'} hand="right" size={size} />
      <Text style={styles.handAction}>{leftOpen ? '주먹 쥐기' : '손 펴기'}</Text>
    </View>
  </View>;
}

export function AlternatingHandsScreen({ navigation }: ActivityStackScreenProps<'AlternatingHands'>) {
  const session = useSession();
  const requestId = useRef('');
  const { contentWidth, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const exampleHand = Math.min(tablet ? 106 : 82, Math.floor((contentWidth - 64) / 2));
  const exerciseHand = Math.min(tablet ? 145 : 110, Math.floor((contentWidth - 60) / 2));
  const [phase, setPhase] = useState<Phase>('intro');
  const [leftOpen, setLeftOpen] = useState(true);
  const [completed, setCompleted] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  function advance() {
    if (leftOpen) {
      setLeftOpen(false);
      return;
    }
    const next = completed + 1;
    setCompleted(next);
    if (next % 5 === 0) void playSound('correct');
    if (next === repetitions) setPhase('done');
    else setLeftOpen(true);
  }

  async function finishActivity() {
    if (busy) return;
    setNotice('');
    if (session) {
      setBusy(true);
      try {
        if (!requestId.current) requestId.current = randomUUID();
        await dataService.submitExercise(requestId.current, 'finger-exercise-step2', 'completed');
      } catch (error) {
        setNotice(authErrorMessage(error));
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    navigation.replace('ActivityComplete', {
      activityId: 'attention', count: repetitions, correct: 0, saved: !!session,
      activityTitle: '손가락 운동하기 · 2단계', unscored: true,
      summary: '왼손과 오른손을 번갈아 20회 움직였어요.',
    });
  }

  return <DetailLayout title="손가락 운동하기" badge="주의집중력" description="왼손과 오른손을 번갈아 움직여 보세요." onBack={() => navigation.goBack()}>
    {phase === 'intro' && <>
      <View style={styles.guideCard}>
        <Text style={styles.eyebrow}>오늘의 손 운동</Text>
        <Text style={styles.guideTitle}>두 손을 반대로 움직여요</Text>
        <Text style={styles.guideText}>먼저 왼손은 펴고, 오른손은 주먹을 쥐어요.</Text>
        <HandPair leftOpen size={exampleHand} />
        <Text style={styles.swapText}>그다음 손 모양을 서로 바꿔요 ↓</Text>
        <HandPair leftOpen={false} size={exampleHand} />
      </View>
      <View style={styles.tipCard}><Text style={styles.tipCount}>20회</Text><Text style={styles.tipText}>두 자세를 한 번씩 하면 1회예요. 천천히 따라 해보세요.</Text></View>
      <PrimaryButton title="운동 시작하기" onPress={() => setPhase('exercise')} style={styles.primary} />
    </>}

    {phase === 'exercise' && <>
      <View style={styles.progressCard}>
        <Text style={styles.progressLabel}>진행 상황</Text>
        <Text accessibilityLiveRegion="polite" style={styles.progressNumber}>{completed} / {repetitions}회</Text>
        <View accessibilityRole="progressbar" accessibilityLabel="손 운동 진행" accessibilityValue={{ min: 0, max: repetitions, now: completed }} style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${(completed / repetitions) * 100}%` }]} />
        </View>
      </View>
      <View style={styles.exerciseCard}>
        <Text style={styles.stepNumber}>{leftOpen ? '첫 번째 자세' : '두 번째 자세'}</Text>
        <Text style={styles.exerciseTitle}>{leftOpen ? '왼손 펴고, 오른손 쥐기' : '왼손 쥐고, 오른손 펴기'}</Text>
        <HandPair leftOpen={leftOpen} size={exerciseHand} />
        <Text style={styles.exerciseNote}>그림처럼 손을 만든 뒤 아래 버튼을 눌러 주세요.</Text>
      </View>
      <PrimaryButton title={leftOpen ? '반대로 바꾸기' : `${completed + 1}회 마쳤어요`} onPress={advance} style={styles.primary} />
      <PrimaryButton title="잠시 쉬기" onPress={() => setPhase('pause')} style={styles.secondary} />
    </>}

    {phase === 'pause' && <View style={styles.stateCard}>
      <Text style={styles.stateEmoji}>🌿</Text>
      <Text style={styles.stateTitle}>잠깐 쉬어가요</Text>
      <Text style={styles.stateText}>{completed}회를 마쳤어요. 준비되면 같은 자세부터 이어서 해요.</Text>
      <PrimaryButton title="계속하기" onPress={() => setPhase('exercise')} style={styles.primary} />
    </View>}

    {phase === 'done' && <View style={styles.stateCard}>
      <Text style={styles.stateEmoji}>🌼</Text>
      <Text style={styles.stateTitle}>20회를 모두 마쳤어요!</Text>
      <Text style={styles.stateText}>왼손과 오른손을 번갈아 천천히 움직였어요.</Text>
      <PrimaryButton title="활동 기록하고 마치기" busy={busy} onPress={() => void finishActivity()} style={styles.primary} />
      <ServiceNotice message={notice} />
    </View>}
  </DetailLayout>;
}

const baseStyles = StyleSheet.create({
  guideCard: { padding: 18, borderRadius: 24, backgroundColor: '#EEF3E7', alignItems: 'center' },
  eyebrow: { alignSelf: 'flex-start', fontFamily: fonts.bold, fontSize: 15, lineHeight: 23, color: '#6A7B5C', includeFontPadding: false },
  guideTitle: { marginTop: 8, fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  guideText: { marginTop: 4, marginBottom: 12, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, textAlign: 'center', includeFontPadding: false },
  pair: { alignSelf: 'stretch', flexDirection: 'row', gap: 10, justifyContent: 'center' },
  handCard: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 18, backgroundColor: '#FFFFFF' },
  handSide: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#5B6B50', includeFontPadding: false },
  handAction: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 26, color: colors.ink, includeFontPadding: false },
  swapText: { marginVertical: 13, fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#6C7E5D', textAlign: 'center', includeFontPadding: false },
  tipCard: { marginTop: 14, padding: 17, borderRadius: 19, backgroundColor: '#FFF3D2', flexDirection: 'row', alignItems: 'center', gap: 12 },
  tipCount: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#755C2F', includeFontPadding: false },
  tipText: { flex: 1, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: '#6B624D', includeFontPadding: false },
  primary: { marginTop: 17 },
  secondary: { marginTop: 10, backgroundColor: '#ECEFE1' },
  progressCard: { padding: 17, borderRadius: 19, backgroundColor: '#F1F4EC' },
  progressLabel: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: '#6E7B65', includeFontPadding: false },
  progressNumber: { marginTop: 2, fontFamily: fonts.bold, fontSize: 26, lineHeight: 38, color: colors.ink, includeFontPadding: false },
  progressTrack: { height: 12, marginTop: 9, overflow: 'hidden', borderRadius: 8, backgroundColor: '#D8E2D0' },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: '#E8BD55' },
  exerciseCard: { marginTop: 14, padding: 16, borderRadius: 24, backgroundColor: '#EEF3E7', alignItems: 'center' },
  stepNumber: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, color: '#6C7E5D', includeFontPadding: false },
  exerciseTitle: { marginTop: 3, marginBottom: 17, fontFamily: fonts.bold, fontSize: 22, lineHeight: 34, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  exerciseNote: { marginTop: 14, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, textAlign: 'center', includeFontPadding: false },
  stateCard: { marginTop: 16, padding: 22, borderRadius: 24, backgroundColor: '#F5F3E9', alignItems: 'center', gap: 10 },
  stateEmoji: { fontSize: 42, lineHeight: 58 },
  stateTitle: { fontFamily: fonts.bold, fontSize: 25, lineHeight: 37, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  stateText: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.body, textAlign: 'center', includeFontPadding: false },
});
