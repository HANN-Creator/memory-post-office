import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { PracticeQuestion } from '../components/PracticeQuestion';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { activities } from '../data/activities';
import { practiceParts } from '../data/practiceRounds';
import { memoryPracticeId, nextPracticePartLabel, nextQuestionDelayMs, practiceLimit, practiceOffset, questionProgress, type PracticeTrack } from '../data/practiceSequence';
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
  const initial = route.params.review ? route.params.startNumber ?? 1 : done + 1;
  const entry = route.params.review ? `review:${initial}` : route.params.checkpoint ?? 'latest';
  return <PracticeSession key={`${owner}:${id}:${entry}`} owner={owner} track={track} initial={initial} checkpoint={checkpoint} review={route.params.review}
    navigation={navigation} />;
}

function PracticeSession({ owner, track, initial, checkpoint, review, navigation }: {
  owner: string; track: PracticeTrack; initial: number; checkpoint: number; review?: boolean; navigation: Props['navigation'];
}) {
  const styles = useResponsiveTextStyles(sheet);
  const focused = useIsFocused();
  // A late history refresh must not replace the question already on screen.
  const [number] = useState(initial);
  const [startingCheckpoint] = useState(checkpoint);
  const [step, setStep] = useState(0);
  const [correct, setCorrect] = useState(false);
  const [recorded, setRecorded] = useState(false);
  const [notice, setNotice] = useState('');
  const mountActive = useRef(true);
  const finishing = useRef(false);
  const savingRound = useRef(false);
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
    if (recorded || savingRound.current) return;
    setNotice('');
    if (review) { setRecorded(true); return; }
    savingRound.current = true;
    void recordPractice(owner, track.id, track.domain, number, startingCheckpoint).then(() => {
      if (owner !== 'local') void syncPracticeHistory(owner).catch(() => {});
      if (!mountActive.current) return;
      setRecorded(true);
    }).catch(() => { if (mountActive.current) setNotice('진행 기록을 저장하지 못했어요. 다시 눌러주세요.'); })
      .finally(() => { savingRound.current = false; });
  }, [number, owner, recorded, review, startingCheckpoint, track.domain, track.id]);

  useEffect(() => {
    if (correct && finalPart && !ended && !recorded) saveRound();
  }, [correct, ended, finalPart, recorded, saveRound]);

  const advancePart = useCallback(() => {
    if (finalPart) return;
    setCorrect(false);
    setNotice('');
    setStep(s => s + 1);
  }, [finalPart]);

  const finish = useCallback(() => {
    if (!recorded || ended || finishing.current || !navigation.isFocused()) return;
    finishing.current = true;
    navigation.replace('ActivityComplete', {
      activityId: track.domain, activityTitle: track.title, count: 1, correct: 1,
      nextPracticeId: number < limit ? track.id : undefined,
      nextPracticeCheckpoint: review ? undefined : number,
      nextPracticeReview: review,
      nextPracticeNumber: review && number < limit ? number + 1 : undefined,
      summary: `${questionProgress(number + offset)} 문항을 마쳤어요.`,
    });
  }, [ended, limit, navigation, number, offset, recorded, review, track.domain, track.id, track.title]);

  useEffect(() => {
    if (ended || !focused || !correct || (finalPart ? !recorded : track.source !== '79')) return;
    const afterFeedback = finalPart ? finish : advancePart;
    const timer = setTimeout(afterFeedback, finalPart ? nextQuestionDelayMs : 1400);
    return () => clearTimeout(timer);
  }, [advancePart, correct, ended, finalPart, finish, focused, recorded, track.source]);

  if (ended) return <DetailLayout title={track.title} badge={badge} onBack={navigation.goBack}>
    <View style={styles.actions}>
      <Text style={styles.note}>100문항을 모두 풀었어요! 🎉</Text>
      <PrimaryButton title={track.id === memoryPracticeId ? '처음부터 다시 풀기' : '추가 문제 다시 풀기'}
        onPress={() => navigation.push('DailyPractice', { id: track.id, review: true })} />
      <ServiceNotice message={notice} />
    </View>
  </DetailLayout>;
  return <PracticeQuestion track={track} part={part} number={number} displayedNumber={current + offset} step={step} partCount={parts.length}
    onBack={navigation.goBack} onCorrect={onCorrect}>
    <View style={styles.actions}>
      {!!notice && correct && finalPart && !recorded && <PrimaryButton title="진행 기록 다시 저장하기" onPress={saveRound} />}
      {correct && !finalPart && track.source !== '79' && <PrimaryButton
        title={nextPracticePartLabel(track.source, track.domain)} onPress={advancePart} />}
      {correct && finalPart && recorded && number === limit && <Text style={styles.note}>100문항을 모두 풀었어요! 🎉</Text>}
      {correct && finalPart && recorded && <PrimaryButton title="완료 화면 보기" onPress={finish} />}
      <ServiceNotice message={notice} />
    </View>
  </PracticeQuestion>;
}

const sheet = StyleSheet.create({
  actions: { gap: 11, marginTop: 16 },
  note: { color: '#28583A', fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, textAlign: 'center' },
});
