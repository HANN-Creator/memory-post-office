import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { PracticeQuestion } from '../components/PracticeQuestion';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAfterRoundFeedback } from '../components/useAfterRoundFeedback';
import { activities } from '../data/activities';
import { practiceParts } from '../data/practiceRounds';
import { memoryPracticeId, nextPracticePartLabel, practiceLimit, practiceOffset, questionProgress, roundCompletionMessage, type PracticeTrack } from '../data/practiceSequence';
import { worksheetFor } from '../data/worksheetCatalog';
import { useResponsiveTextStyles } from '../layout';
import type { ActivityStackScreenProps } from '../navigation/types';
import { usePracticeProgress } from '../services/practiceProgress';
import { useActivityHistory } from '../services/useActivityHistory';
import { fonts } from '../theme';

type Props = ActivityStackScreenProps<'DailyPractice'>;

export function DailyPracticeScreen({ navigation, route }: Props) {
  const id = route.params.id;
  const worksheet = worksheetFor(id);
  const lookupCheckpoint = (!!worksheet || id === memoryPracticeId) && route.params.checkpoint === undefined && !route.params.review;
  const { ownerId, history, worksheetProgress } = useActivityHistory(lookupCheckpoint);
  const owner = ownerId ?? 'local';
  const track: PracticeTrack | null = worksheet
    ? { id, source: worksheet.sourceNumber, domain: worksheet.activityId, title: worksheet.title }
    : id === memoryPracticeId ? { id, source: 'memory', domain: 'memory', title: '그림 기억하기' } : null;
  const { progress, ready } = usePracticeProgress(owner);
  const checkpoint = route.params.checkpoint ?? worksheetProgress.get(id)?.practiceDone ?? 0;
  const done = Math.max(progress.records[id]?.completed ?? 0, checkpoint);
  if (!track || !ready || (lookupCheckpoint && ownerId && !history)) return <DetailLayout title={track?.title ?? '활동을 찾을 수 없어요'} badge="" onBack={navigation.goBack}>
    <Text accessibilityLiveRegion="polite">{track ? '이어 풀 기록을 확인하고 있어요.' : '활동 목록에서 다시 골라주세요.'}</Text>
  </DetailLayout>;
  const entry = route.params.review ? `review:${route.params.reviewRound ?? 1}` : route.params.checkpoint ?? 'latest';
  const initial = route.params.review ? route.params.reviewRound ?? 1 : done + 1;
  return <PracticeSession key={`${owner}:${id}:${entry}`} track={track} initial={initial} checkpoint={checkpoint}
    review={route.params.review} navigation={navigation} />;
}

function PracticeSession({ track, initial, checkpoint, review, navigation }: {
  track: PracticeTrack; initial: number; checkpoint: number; review?: boolean; navigation: Props['navigation'];
}) {
  const styles = useResponsiveTextStyles(sheet);
  const [number] = useState(initial);
  const [step, setStep] = useState(0);
  const [correct, setCorrect] = useState(false);
  const finishing = useRef(false);
  const limit = practiceLimit(track.id);
  const offset = practiceOffset(track.id);
  const ended = number > limit;
  const current = Math.min(number, limit);
  const parts = useMemo(() => practiceParts(track.source, current, current + offset), [track.source, current, offset]);
  const part = parts[step];
  const domain = activities.find(item => item.id === track.domain)?.domain;
  const fraction = questionProgress(current + offset);
  const badge = domain ? `${domain} · ${fraction}` : fraction;
  const finalPart = step === parts.length - 1;
  const onCorrect = useCallback(() => setCorrect(true), []);

  function nextPart() {
    setCorrect(false);
    setStep(value => value + 1);
  }

  function finishRound() {
    if (finishing.current || !navigation.isFocused()) return;
    finishing.current = true;
    navigation.replace('ActivityComplete', {
      activityId: track.domain, activityTitle: track.title, count: 0, correct: 0, unscored: true,
      round: { kind: 'practice', id: track.id, number, checkpoint, review },
      summary: roundCompletionMessage(number + offset),
    });
  }

  useAfterRoundFeedback(!ended && correct && (finalPart || track.source === '79'), () => {
    if (finalPart) finishRound();
    else nextPart();
  });

  if (ended) return <DetailLayout title={track.title} badge={badge} onBack={navigation.goBack}>
    <View style={styles.actions}>
      <Text style={styles.note}>100문항을 모두 풀었어요! 🎉</Text>
      <PrimaryButton title={track.id === memoryPracticeId ? '처음부터 다시 풀기' : '추가 문제 다시 풀기'}
        onPress={() => navigation.push('DailyPractice', { id: track.id, review: true })} />
    </View>
  </DetailLayout>;
  return <PracticeQuestion track={track} part={part} number={number} displayedNumber={current + offset} step={step} partCount={parts.length}
    onBack={navigation.goBack} onCorrect={onCorrect}>
    {correct && !finalPart && track.source !== '79' && <View style={styles.actions}>
      <PrimaryButton title={nextPracticePartLabel(track.source, track.domain)} onPress={nextPart} />
    </View>}
    {correct && finalPart && <View style={styles.actions}>
      <PrimaryButton title="완료 화면 보기" onPress={finishRound} />
    </View>}
  </PracticeQuestion>;
}

const sheet = StyleSheet.create({
  actions: { gap: 11, marginTop: 16 },
  note: { color: '#28583A', fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, textAlign: 'center' },
});
