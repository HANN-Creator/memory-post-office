import { useCallback, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PracticeQuestion } from '../components/PracticeQuestion';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { activities } from '../data/activities';
import { singlePracticeQuestion } from '../data/singlePracticeQuestion';
import { memoryPracticeId, practiceLimit, practiceOffset, roundCompletionMessage, type PracticeLevel, type PracticeTrack } from '../data/practiceSequence';
import { worksheetFor } from '../data/worksheetCatalog';
import { useResponsiveTextStyles } from '../layout';
import type { ActivityStackScreenProps } from '../navigation/types';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { queueQuestionOutcome, recordOriginal, recordQuestion, usePracticeProgress } from '../services/practiceProgress';
import { useActivityHistory } from '../services/useActivityHistory';
import { syncPracticeHistory } from '../services/syncPracticeHistory';
import { getSession } from '../services/session';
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
  const remote = worksheetProgress.get(id);
  const checkpoint = route.params.checkpoint ?? remote?.practiceDone ?? 0;
  const done = Math.max(progress.records[id]?.completed ?? 0, checkpoint);
  const originalDone = !!(progress.records[id]?.originalDone || remote?.originalDone || route.params.originalDone);
  const savedNumbers = new Set([...(progress.records[id]?.solved ?? []), ...(remote?.solved ?? []), ...(route.params.solved ?? [])]);
  if (originalDone) savedNumbers.add(1);
  for (let n = 1; n <= done + practiceOffset(id); n++) {
    if (n === 1 && !originalDone && id !== memoryPracticeId && done === 0) continue;
    savedNumbers.add(n);
  }
  if (!track || !ready || (lookupCheckpoint && ownerId && !history)) return <DetailLayout title={track?.title ?? '활동을 찾을 수 없어요'} badge="" onBack={navigation.goBack}>
    <Text accessibilityLiveRegion="polite">{track ? '이어 풀 기록을 확인하고 있어요.' : '활동 목록에서 다시 골라주세요.'}</Text>
  </DetailLayout>;
  const entry = route.params.review ? `review:${route.params.reviewRound ?? 1}` : route.params.checkpoint ?? 'latest';
  const initial = route.params.review ? route.params.reviewRound ?? (id === memoryPracticeId ? 1 : 0)
    : id === memoryPracticeId ? done + 1 : originalDone || done > 0 ? done + 1 : 0;
  return <PracticeSession key={`${owner}:${id}:${entry}`} track={track} initial={initial}
    initialSaved={[...savedNumbers]} owner={owner} navigation={navigation} />;
}

function PracticeSession({ track, initial, initialSaved, owner, navigation }: {
  track: PracticeTrack; initial: number; initialSaved: number[];
  owner: string; navigation: Props['navigation'];
}) {
  const styles = useResponsiveTextStyles(sheet);
  const [number, setNumber] = useState(initial);
  const [correct, setCorrect] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [savedNumbers, setSavedNumbers] = useState(() => new Set(initialSaved));
  const savingNow = useRef(false);
  const originalRequestId = useRef<string | null>(null);
  const offset = practiceOffset(track.id);
  const limit = practiceLimit(track.id);
  const first = track.id === memoryPracticeId ? 1 : 0;
  const ended = number > limit;
  const current = Math.min(number, limit);
  const displayed = current + offset;
  const part = useMemo(() => singlePracticeQuestion(track.source, displayed), [track.source, displayed]);
  const domain = activities.find(item => item.id === track.domain)?.domain;
  const alreadySaved = savedNumbers.has(displayed);
  const canAdvance = !saving && (correct || alreadySaved);
  const outcome = useMemo(() => ({ reported: false }), [displayed]);
  const report = useCallback((wasCorrect: boolean) => {
    if (outcome.reported || getSession()?.user.role !== 'MEMBER' || getSession()?.user.id !== owner) return;
    outcome.reported = true;
    void queueQuestionOutcome(owner, { requestId: randomUUID(), exerciseId: track.id, questionNumber: displayed, correct: wasCorrect })
      .then(() => syncPracticeHistory(owner))
      .catch(() => {});
  }, [displayed, outcome, owner, track.id]);
  const onCorrect = useCallback(() => {
    setCorrect(true);
    report(true);
  }, [report]);
  const onMistake = useCallback(() => report(false), [report]);

  function summaryFor(solved: ReadonlySet<number>, focus: number) {
    let contiguous = 0;
    while (solved.has(contiguous + 1)) contiguous++;
    if (focus > contiguous && contiguous > 0) return `${contiguous}번까지 연속으로 완료했고, ${focus}번 문제도 풀었어요.`;
    if (contiguous > 0) return roundCompletionMessage(contiguous);
    if (focus > 0) return `${focus}번 문제를 풀었어요.`;
    return solved.size ? `${solved.size}개 문제를 풀었어요.` : '오늘의 활동을 마쳤어요.';
  }

  async function saveCurrent() {
    if (alreadySaved) return true;
    if (savingNow.current) return false;
    savingNow.current = true;
    setSaving(true);
    setNotice('');
    try {
      if (current === 0) {
        if (owner !== 'local') {
          originalRequestId.current ??= randomUUID();
          await dataService.submitExercise(originalRequestId.current, track.id, 'completed');
        }
        await recordOriginal(owner, track.id, track.domain);
      } else {
        await recordQuestion(owner, track.id, track.domain, displayed);
        if (owner !== 'local') void syncPracticeHistory(owner).catch(() => {});
      }
      const nextSaved = new Set(savedNumbers).add(displayed);
      setSavedNumbers(nextSaved);
      return true;
    } catch (error) {
      setNotice(authErrorMessage(error));
      return false;
    } finally {
      savingNow.current = false;
      setSaving(false);
    }
  }

  async function next() {
    if (!canAdvance || current >= limit) return;
    if (!await saveCurrent()) return;
    setCorrect(false);
    setNumber(current + 1);
  }

  async function finish() {
    if (saving || !navigation.isFocused()) return;
    if (correct && !await saveCurrent()) return;
    const finished = new Set(savedNumbers);
    if (correct) finished.add(displayed);
    navigation.replace('ActivityComplete', {
      activityId: track.domain, activityTitle: track.title, count: 0, correct: 0, unscored: true,
      saved: finished.size ? owner !== 'local' : undefined, summary: summaryFor(finished, correct ? displayed : 0),
    });
  }

  async function moveTo(target: number) {
    if (saving || target === current || target < first || target > limit) return;
    if (correct && !await saveCurrent()) return;
    setNotice('');
    setCorrect(false);
    setNumber(target);
  }

  function chooseLevel(level: PracticeLevel) {
    const target = level === 1 ? 1 : level === 2 ? track.source === '8' ? 31 : 36 : track.source === '8' ? 66 : 71;
    void moveTo(target - offset);
  }

  if (ended) return <DetailLayout title={track.title} badge={domain ?? ''} onBack={navigation.goBack}>
    <View style={styles.ended}>
      <Text style={styles.note}>100문항을 모두 풀었어요! 🎉</Text>
      <PrimaryButton title="오늘의 활동 마치기" onPress={() => navigation.replace('ActivityComplete', {
        activityId: track.domain, activityTitle: track.title, count: 0, correct: 0, unscored: true,
        saved: owner !== 'local', summary: roundCompletionMessage(100),
      })} />
      <PrimaryButton title="처음부터 다시 풀기" onPress={() => navigation.replace('DailyPractice', { id: track.id, review: true, reviewRound: first })} />
    </View>
  </DetailLayout>;

  const footer = <View style={styles.footerContent}>
    <View style={styles.historyActions}>
      <Pressable accessibilityRole="button" disabled={saving || current === first} onPress={() => void moveTo(current - 1)}
        style={[styles.historyButton, current === first && styles.muted]}><Text style={styles.historyLabel}>이전 문제로 돌아가기</Text></Pressable>
      <Pressable accessibilityRole="button" disabled={saving || current === first} onPress={() => void moveTo(first)}
        style={[styles.historyButton, current === first && styles.muted]}><Text style={styles.historyLabel}>처음으로 돌아가기</Text></Pressable>
    </View>
    {!!notice && <ServiceNotice message={notice} />}
    <PrimaryButton title={saving ? '기록 저장 중…' : current === limit ? '100문항을 모두 풀었어요' : '다음 문제 풀기'}
      disabled={!canAdvance || current === limit} onPress={() => void next()} />
    <PrimaryButton title="오늘의 활동 마치기" disabled={saving} onPress={() => void finish()} style={styles.finishButton} />
  </View>;

  return <PracticeQuestion track={track} part={part} number={current} displayedNumber={displayed} step={0}
    onBack={navigation.goBack} onCorrect={onCorrect} onMistake={onMistake} disabled={saving} onSelectLevel={chooseLevel} footer={footer} />;
}

const sheet = StyleSheet.create({
  ended: { gap: 12, marginTop: 18 },
  note: { color: '#28583A', fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, textAlign: 'center' },
  footerContent: { width: '100%', maxWidth: 700, alignSelf: 'center', gap: 8 },
  historyActions: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  historyButton: { minHeight: 42, flex: 1, justifyContent: 'center' },
  historyLabel: { fontFamily: fonts.medium, fontSize: 16, color: '#28583A', textAlign: 'center', textDecorationLine: 'underline' },
  muted: { opacity: 0.38 },
  finishButton: { backgroundColor: '#EAF3E7', borderWidth: 1, borderColor: '#96B89A' },
});
