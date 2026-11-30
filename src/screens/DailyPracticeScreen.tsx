import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { PracticeQuestion } from '../components/PracticeQuestion';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { activities } from '../data/activities';
import { practiceParts } from '../data/practiceRounds';
import { memoryPracticeId, practiceLimit, practiceOffset, questionProgress, type PracticeTrack } from '../data/practiceSequence';
import { worksheetFor } from '../data/worksheetCatalog';
import { useResponsiveTextStyles } from '../layout';
import type { ActivityStackScreenProps } from '../navigation/types';
import { recordPractice, usePracticeProgress } from '../services/practiceProgress';
import { syncPracticeHistory } from '../services/syncPracticeHistory';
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
  const entry = route.params.review ? 'review' : route.params.checkpoint ?? 'latest';
  return <PracticeSession key={`${owner}:${id}:${entry}`} owner={owner} track={track} initial={done + 1} checkpoint={checkpoint} review={route.params.review}
    navigation={navigation} />;
}

function PracticeSession({ owner, track, initial, checkpoint, review, navigation }: {
  owner: string; track: PracticeTrack; initial: number; checkpoint: number; review?: boolean; navigation: Props['navigation'];
}) {
  const styles = useResponsiveTextStyles(sheet);
  const [number, setNumber] = useState(review ? 1 : initial);
  const [step, setStep] = useState(0);
  const [correct, setCorrect] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [finished, setFinished] = useState(0);
  const [notice, setNotice] = useState('');
  const mountActive = useRef(true);
  useEffect(() => { mountActive.current = true; return () => { mountActive.current = false; }; }, []);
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

  const saveRound = useCallback(() => {
    setNotice('');
    if (review) {setRecorded(true);setFinished(count=>count+1);return;}
    void recordPractice(owner, track.id, track.domain, number, checkpoint).then(() => {
      if (owner !== 'local') void syncPracticeHistory(owner).catch(() => {});
      if (!mountActive.current) return;
      setRecorded(true);
      setFinished(count=>count+1);
    }).catch(() => { if (mountActive.current) setNotice('진행 기록을 저장하지 못했어요. 다시 눌러주세요.'); });
  }, [number, owner, checkpoint, review, track.domain, track.id]);

  useEffect(() => {
    if (correct && finalPart) saveRound();
  }, [correct, finalPart, saveRound]);

  const advance = useCallback(() => {
    setCorrect(false);
    setNotice('');
    if (!finalPart) { setStep(s=>s+1); return; }
    setStep(0);
    setRecorded(false);
    setNumber(value=>value+1);
  }, [finalPart]);

  useEffect(() => {
    if (!correct || (finalPart && !recorded) || track.source !== '79') return;
    const timer = setTimeout(advance, 1400);
    return () => clearTimeout(timer);
  }, [advance, correct, finalPart, recorded, track.source]);

  function finish() {
    if (!finished || !navigation.isFocused()) return;
    const completed = number - (recorded ? 0 : 1);
    navigation.replace('ActivityComplete', {
      activityId: track.domain, activityTitle: track.title, count: finished, correct: finished,
      nextPracticeId: !review && completed < limit ? track.id : undefined,
      summary: `오늘 문항 ${finished}개를 풀었어요.`,
    });
  }

  if (ended) return <DetailLayout title={track.title} badge={badge} onBack={navigation.goBack}>
    <View style={styles.actions}>
      <Text style={styles.note}>100문항을 모두 풀었어요! 🎉</Text>
      {!!finished && <PrimaryButton title="오늘의 활동 마치기" onPress={finish} />}
      <PrimaryButton title={track.id === memoryPracticeId ? '처음부터 다시 풀기' : '추가 문제 다시 풀기'}
        onPress={() => navigation.push('DailyPractice', { id: track.id, review: true })} />
      <ServiceNotice message={notice} />
    </View>
  </DetailLayout>;
  return <PracticeQuestion track={track} part={part} number={number} displayedNumber={current + offset} step={step}
    onBack={navigation.goBack} onCorrect={onCorrect}>
    <View style={styles.actions}>
      {!!notice && correct && finalPart && !recorded && <PrimaryButton title="진행 기록 다시 저장하기" onPress={saveRound} />}
      {correct && (!finalPart || recorded) && (!finalPart || number < limit) && track.source !== '79' && <PrimaryButton
        title={finalPart ? '다음 문항 풀기' : '다음 칸 풀기'} onPress={advance} />}
      {correct && finalPart && recorded && number === limit && <Text style={styles.note}>100문항을 모두 풀었어요! 🎉</Text>}
      {!!finished && <PrimaryButton title="오늘의 활동 마치기" onPress={finish} />}
      <ServiceNotice message={notice} />
    </View>
  </PracticeQuestion>;
}

const sheet = StyleSheet.create({
  actions: { gap: 11, marginTop: 16 },
  note: { color: '#28583A', fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, textAlign: 'center' },
});
