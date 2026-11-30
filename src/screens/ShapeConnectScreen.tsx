import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { ShapeConnectBoard } from '../components/ShapeConnectBoard';
import { exampleConnections, shapePuzzles, type ShapeConnection } from '../data/shapeConnect';
import { questionProgress } from '../data/practiceSequence';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { recordOriginal } from '../services/practiceProgress';
import { useSession } from '../services/session';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import type { ActivityStackScreenProps } from '../navigation/types';

type Phase = 'example' | 'puzzle';

export function ShapeConnectScreen({ navigation }: ActivityStackScreenProps<'ShapeConnect'>) {
  const session = useSession();
  const requestId = useRef('');
  const { contentWidth, tablet, height } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const boardSize = fitActivityBoard(contentWidth, Math.min(tablet ? 610 : 460, Math.max(240, height * 0.76)));
  const [phase, setPhase] = useState<Phase>('example');
  const [started, setStarted] = useState(false);
  const [puzzleIndex, setPuzzleIndex] = useState(1);
  const [connections, setConnections] = useState<ShapeConnection[]>([]);
  const [boardVersion, setBoardVersion] = useState(0);
  const [hint, setHint] = useState('다른 도형을 피하며 같은 모양까지 손가락으로 선을 그어 주세요.');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const puzzle = shapePuzzles[puzzleIndex];
  const complete = connections.length === puzzle.pairs.length;
  const lastPuzzle = puzzleIndex === shapePuzzles.length - 1;

  function connect(connection: ShapeConnection) {
    setConnections(previous => previous.some(item => item.kind === connection.kind) ? previous : [...previous, connection]);
    void playSound('correct');
  }

  function undo() {
    setConnections(previous => previous.slice(0, -1));
    setBoardVersion(value => value + 1);
    setHint('마지막 선을 지웠어요. 다시 연결해 보세요.');
  }

  function next() {
    if (!complete) return;
    if (lastPuzzle) {
      void finishActivity();
      return;
    }
    setPuzzleIndex(value => value + 1);
    setConnections([]);
    setBoardVersion(value => value + 1);
    setHint('새 그림이에요. 같은 모양 네 쌍을 찾아 연결해 주세요.');
  }

  async function finishActivity() {
    if (busy || !complete || !lastPuzzle) return;
    setNotice('');
    setBusy(true);
    try {
      if (session) {
        if (!requestId.current) requestId.current = randomUUID();
        await dataService.submitExercise(requestId.current, 'shape-connect-worksheet-3', 'completed');
      }
      await recordOriginal(session?.user.id ?? 'local', 'worksheet-spatial-3', 'spatial');
      if (navigation.isFocused()) navigation.replace('ActivityComplete', {
        activityId: 'spatial', activityTitle: '같은 모양 연결하기',
        count: shapePuzzles.length - 1, correct: shapePuzzles.length - 1, saved: !!session,
        summary: '세 장의 그림에서 같은 모양을 모두 연결했어요.',
        nextPracticeId: 'worksheet-spatial-3', nextPracticeCheckpoint: 0,
      });
    } catch (error) {
      setNotice(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  const audio = '다른 도형을 피해 같은 모양끼리 손가락으로 선을 그어 이어 주세요.';

  return <DetailLayout title="같은 모양 연결하기" badge={`시공간능력 · ${questionProgress(1)}`} description="같은 모양 두 개를 선으로 이어 보세요."
    questionAudio={audio} questionPage={phase === 'puzzle' ? puzzleIndex : undefined}
    questionResetKey={busy ? 'saving' : null} onBack={() => navigation.goBack()}>
    {phase === 'example' && <>
      <View style={styles.noticeCard}>
        <Text style={styles.noticeTitle}>먼저 예시를 살펴봐요</Text>
        <Text style={styles.noticeText}>동그라미끼리, 세모끼리 같은 모양이 이어져 있어요.</Text>
      </View>
      <ShapeConnectBoard puzzle={shapePuzzles[0]} connections={exampleConnections} size={boardSize} disabled />
      <Text style={styles.instruction}>모양을 손가락으로 누른 채 다른 도형을 피해 선을 그으세요. 같은 모양 위에 도착하면 손을 떼세요.</Text>
      <PrimaryButton title={started ? '계속 연결하기' : '직접 연결해 보기'} onPress={() => { setStarted(true); setPhase('puzzle'); }} style={styles.primary} />
    </>}

    {phase === 'puzzle' && <>
      <View style={styles.progressCard}>
        <Text accessibilityLiveRegion="polite" style={styles.progressNumber}>연결한 모양 {connections.length} / 4쌍</Text>
        <View accessibilityRole="progressbar" accessibilityLabel="같은 모양 연결 진행" accessibilityValue={{ min: 0, max: 4, now: connections.length }} style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${connections.length * 25}%` }]} />
        </View>
      </View>
      <ShapeConnectBoard key={`${puzzle.number}-${boardVersion}`} puzzle={puzzle} connections={connections} size={boardSize} onConnect={connect} onHint={setHint} disabled={complete} />
      <Text accessibilityLiveRegion="polite" style={styles.hint}>{complete ? '네 쌍을 모두 연결했어요!' : hint}</Text>
      <ServiceNotice message={notice} />
      {complete ? <PrimaryButton title={lastPuzzle ? '활동 마치기' : '다음 그림으로'} busy={busy} onPress={next} style={styles.primary} /> : <PrimaryButton title="마지막 선 지우기" disabled={!connections.length} onPress={undo} style={styles.secondary} />}
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => setPhase('example')} style={styles.exampleButton}><Text style={styles.exampleText}>예시 다시 보기</Text></Pressable>
    </>}

  </DetailLayout>;
}

const baseStyles = StyleSheet.create({
  noticeCard: { marginBottom: 15, padding: 17, borderRadius: 20, backgroundColor: '#FFF1CB' },
  noticeTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: colors.ink, includeFontPadding: false },
  noticeText: { marginTop: 4, fontFamily: fonts.regular, fontSize: 20, lineHeight: 30, color: colors.body, includeFontPadding: false },
  instruction: { marginTop: 17, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  primary: { marginTop: 17 },
  secondary: { marginTop: 17, backgroundColor: '#ECEFE1' },
  progressCard: { marginBottom: 17, padding: 16, borderRadius: 19, backgroundColor: '#F0F4EB' },
  progressNumber: { marginTop: 2, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  progressTrack: { height: 12, marginTop: 10, borderRadius: 8, backgroundColor: '#D7E1CE', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: '#E8BD55' },
  hint: { marginTop: 16, minHeight: 52, fontFamily: fonts.medium, fontSize: 20, lineHeight: 30, color: '#66735C', textAlign: 'center', includeFontPadding: false },
  exampleButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 9 },
  exampleText: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: '#7A7052', textDecorationLine: 'underline', includeFontPadding: false },
});
