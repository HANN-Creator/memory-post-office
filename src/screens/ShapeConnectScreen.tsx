import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { ShapeConnectBoard } from '../components/ShapeConnectBoard';
import { exampleConnections, shapePuzzles, type ShapeConnection } from '../data/shapeConnect';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { useSession } from '../services/session';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

type Phase = 'example' | 'puzzle' | 'done';

export function ShapeConnectScreen({ navigation }: HomeStackScreenProps<'ShapeConnect'>) {
  const session = useSession();
  const requestId = useRef('');
  const { width } = useWindowDimensions();
  const boardSize = Math.min(width - 48, 430);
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
    if (puzzleIndex === shapePuzzles.length - 1) {
      setPhase('done');
      return;
    }
    setPuzzleIndex(value => value + 1);
    setConnections([]);
    setBoardVersion(value => value + 1);
    setHint('새 그림이에요. 같은 모양 네 쌍을 찾아 연결해 주세요.');
  }

  async function finishActivity() {
    if (busy) return;
    setNotice('');
    if (session) {
      setBusy(true);
      try {
        if (!requestId.current) requestId.current = randomUUID();
        await dataService.submitExercise(requestId.current, 'shape-connect-worksheet-1', 'completed');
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
      activityId: 'spatial', count: 12, correct: 0, saved: !!session,
      activityTitle: '같은 모양 연결하기 · 1번', unscored: true,
      summary: '세 그림에서 같은 모양 열두 쌍을 선으로 연결했어요.',
    });
  }

  return <DetailLayout title="같은 모양 연결하기" badge="시공간능력 · 1번" description="같은 모양 두 개를 선으로 이어 보세요." onBack={() => navigation.goBack()}>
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
        <Text style={styles.progressLabel}>그림 {puzzle.number} / 4</Text>
        <Text accessibilityLiveRegion="polite" style={styles.progressNumber}>연결한 모양 {connections.length} / 4쌍</Text>
        <View accessibilityRole="progressbar" accessibilityLabel="같은 모양 연결 진행" accessibilityValue={{ min: 0, max: 4, now: connections.length }} style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${connections.length * 25}%` }]} />
        </View>
      </View>
      <ShapeConnectBoard key={`${puzzle.number}-${boardVersion}`} puzzle={puzzle} connections={connections} size={boardSize} onConnect={connect} onHint={setHint} disabled={complete} />
      <Text accessibilityLiveRegion="polite" style={styles.hint}>{complete ? '네 쌍을 모두 연결했어요!' : hint}</Text>
      {complete ? <PrimaryButton title={puzzleIndex === shapePuzzles.length - 1 ? '활동 마치기' : '다음 그림으로'} onPress={next} style={styles.primary} /> : <PrimaryButton title="마지막 선 지우기" disabled={!connections.length} onPress={undo} style={styles.secondary} />}
      <Pressable accessibilityRole="button" onPress={() => setPhase('example')} style={styles.exampleButton}><Text style={styles.exampleText}>예시 다시 보기</Text></Pressable>
    </>}

    {phase === 'done' && <View style={styles.doneCard}>
      <Text style={styles.doneEmoji}>🌼</Text>
      <Text style={styles.doneTitle}>같은 모양을 모두 찾았어요!</Text>
      <Text style={styles.doneText}>세 그림의 모양 열두 쌍을 선으로 연결했어요.</Text>
      <PrimaryButton title="활동 기록하고 마치기" busy={busy} onPress={() => void finishActivity()} style={styles.primary} />
      <ServiceNotice message={notice} />
    </View>}
  </DetailLayout>;
}

const styles = StyleSheet.create({
  noticeCard: { marginBottom: 15, padding: 17, borderRadius: 20, backgroundColor: '#FFF1CB' },
  noticeTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: colors.ink, includeFontPadding: false },
  noticeText: { marginTop: 4, fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, color: colors.body, includeFontPadding: false },
  instruction: { marginTop: 17, fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: colors.body, includeFontPadding: false },
  primary: { marginTop: 17 },
  secondary: { marginTop: 17, backgroundColor: '#ECEFE1' },
  progressCard: { marginBottom: 17, padding: 16, borderRadius: 19, backgroundColor: '#F0F4EB' },
  progressLabel: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: '#687861', includeFontPadding: false },
  progressNumber: { marginTop: 2, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  progressTrack: { height: 12, marginTop: 10, borderRadius: 8, backgroundColor: '#D7E1CE', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: '#E8BD55' },
  hint: { marginTop: 16, minHeight: 52, fontFamily: fonts.medium, fontSize: 17, lineHeight: 26, color: '#66735C', textAlign: 'center', includeFontPadding: false },
  exampleButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 9 },
  exampleText: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: '#7A7052', textDecorationLine: 'underline', includeFontPadding: false },
  doneCard: { alignItems: 'center', padding: 22, borderRadius: 24, backgroundColor: '#F5F3E9', gap: 10 },
  doneEmoji: { fontSize: 42, lineHeight: 58 },
  doneTitle: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  doneText: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.body, textAlign: 'center', includeFontPadding: false },
});
