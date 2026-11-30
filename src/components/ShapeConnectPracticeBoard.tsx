import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ShapeConnectRound } from '../data/practiceRounds';
import type { ShapeConnection } from '../data/shapeConnect';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { ShapeConnectBoard } from './ShapeConnectBoard';
import { playSound } from '../features/sound/sounds';

export function ShapeConnectPracticeBoard({ round, disabled, onCorrect }: { round: ShapeConnectRound; disabled?: boolean; onCorrect: () => void }) {
  const { contentWidth, tablet, height } = useActivityLayout();
  const styles = useResponsiveTextStyles(sheet);
  const size = fitActivityBoard(contentWidth, Math.min(tablet ? 610 : 460, Math.max(240, height * .76)), 26);
  const [connections, setConnections] = useState<ShapeConnection[]>([]);
  const [hint, setHint] = useState('모양에서 출발해 다른 도형을 피해 선을 그어 주세요.');
  const complete = connections.length === round.puzzle.pairs.length;
  function connect(connection: ShapeConnection) {
    if (connections.some(item => item.kind === connection.kind)) return;
    const next = [...connections, connection];
    setConnections(next);
    if (next.length === round.puzzle.pairs.length) onCorrect();
    else void playSound('correct');
  }
  return <View style={styles.wrap}>
    <Text style={styles.heading}>같은 모양끼리 선으로 이어보세요</Text>
    <Text style={styles.help}>색 모양에서 출발해 빈 칸을 따라 그린 뒤 같은 모양에서 손을 떼세요.</Text>
    <Text style={styles.progress}>{connections.length} / {round.puzzle.pairs.length}쌍 연결했어요</Text>
    <ShapeConnectBoard puzzle={round.puzzle} connections={connections} size={size}
      disabled={disabled || complete} onConnect={connect} onHint={setHint} />
    <Text accessibilityLiveRegion="polite" style={styles.hint}>{complete ? '네 쌍을 모두 바르게 이었어요!' : hint}</Text>
    {!disabled && connections.length > 0 && !complete && <Pressable accessibilityRole="button"
      onPress={() => { setConnections(current => current.slice(0, -1)); setHint('마지막 선을 지웠어요.'); }}
      style={styles.undo}><Text style={styles.undoText}>마지막 선 지우기</Text></Pressable>}
  </View>;
}

const sheet = StyleSheet.create({
  wrap: { padding: 12, borderRadius: 22, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7', gap: 10 },
  heading: { fontFamily: fonts.bold, fontSize: 25, lineHeight: 38, color: colors.ink },
  help: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 32, color: colors.body },
  progress: { fontFamily: fonts.bold, fontSize: 20, color: '#56724E' },
  hint: { minHeight: 40, fontFamily: fonts.medium, fontSize: 19, lineHeight: 29, color: '#486444', textAlign: 'center' },
  undo: { minHeight: 54, backgroundColor: '#EDEFE8', borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  undoText: { fontFamily: fonts.bold, fontSize: 18, color: '#526A4A' },
});
