import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { useAppLayout, useResponsiveTextStyles } from '../layout';
import { DetailLayout } from '../components/DetailLayout';
import { PracticeQuestion } from '../components/PracticeQuestion';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { QuestionDetailContext } from '../components/QuestionAudio';
import { WorksheetActivity, worksheetActivityLabel, worksheetDomainLabel } from '../components/WorksheetActivity';
import { worksheetFor } from '../data/worksheetCatalog';
import { worksheetStarterParts } from '../data/practiceRounds';
import { executionWorksheetCounts, isContinuousWorksheet, nextPracticePartLabel, nextQuestionDelayMs, questionProgress, recallWorksheetCounts, spatialWorksheetCounts } from '../data/practiceSequence';
import type { ActivityStackScreenProps } from '../navigation/types';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { recordOriginal } from '../services/practiceProgress';
import { useSession } from '../services/session';
import { colors, fonts } from '../theme';

const outcomes: Record<string, { count?: number; summary: string; progressHint?: string }> = {
  'worksheet-language-7': { count: 4, summary: '과일 네 개의 이름을 모두 완성했어요.' },
  'worksheet-language-13': { count: 5, summary: '김치에서 시작해 낱말 다섯 개를 이었어요.' },
  'worksheet-language-14': { count: 5, summary: '그림에 맞는 낱말 다섯 개를 완성했어요.' },
  'worksheet-language-20': { count: 1, summary: '단서를 읽고 알맞은 주방 도구를 골랐어요.' },
  'worksheet-language-26': { count: 1, summary: '문학 작품을 읽고 빈칸에 들어갈 말을 맞혔어요.' },
  'worksheet-language-31': { count: 1, summary: '보기에서 알맞은 말을 골라 속담을 완성했어요.' },
  'worksheet-language-35': { count: 1, summary: '빠진 글자를 골라 음식 이름을 완성했어요.' },
  'worksheet-attention-17': { count: 4, summary: '덧셈 네 문제를 모두 맞혔어요.', progressHint: '네 문제를 모두 맞혀 보세요' },
  'worksheet-attention-39': { count: 8, summary: '과일 여덟 종류의 개수를 모두 맞혔어요.', progressHint: '과일 개수를 모두 맞혀 보세요' },
  'worksheet-spatial-18': { count: 4, summary: '네 미로의 도착점에 모두 도달했어요.' },
  'worksheet-spatial-19': { count: 28, summary: '28개 원을 알맞은 색으로 모두 채웠어요.', progressHint: '28개 원을 모두 칠해 보세요' },
  'worksheet-spatial-25': { count: 3, summary: '세 그림의 점을 순서대로 모두 이었어요.', progressHint: '세 그림의 점을 모두 이어 보세요' },
  'worksheet-spatial-27': { count: 5, summary: '다섯 나무의 그림자를 모두 찾았어요.', progressHint: '다섯 그림자를 모두 찾아보세요' },
  'worksheet-spatial-29': { count: 10, summary: '삼각형 10칸을 예시와 같은 색으로 칠했어요.', progressHint: '10칸을 모두 칠해 보세요' },
  'worksheet-spatial-32': { count: 4, summary: '네 시계의 시간을 모두 읽었어요.', progressHint: '네 시계의 시간을 모두 맞혀 보세요' },
  'worksheet-spatial-33': { count: 3, summary: '세 모양을 점 사이에 따라 그렸어요.', progressHint: '세 모양을 모두 그려 보세요' },
  'worksheet-spatial-36': { summary: '아이스크림을 원하는 색으로 꾸몄어요.' },
};

export function WorksheetPlayScreen({ navigation, route }: ActivityStackScreenProps<'WorksheetPlay'>) {
  const { tablet } = useAppLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const worksheet = worksheetFor(route.params.id);
  const focused = useIsFocused();
  const session = useSession();
  const saving = useRef(false);
  const request = useRef<{ id: string; exerciseId: string; answer: string } | null>(null);
  const [response, setResponse] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [pageChangeCount, setPageChangeCount] = useState(0);
  const [starterStep, setStarterStep] = useState(0);
  const [starterCorrect, setStarterCorrect] = useState(false);
  const [questionDetail, setQuestionDetail] = useState<{ worksheetId: string; text: string; page?: number }>();
  const handleResponseChange = useCallback((value: string) => setResponse(value), []);
  const handlePageChange = useCallback(() => setPageChangeCount(count => count + 1), []);
  const handleStarterCorrect = useCallback(() => setStarterCorrect(true), []);
  const nextStarterPart = useCallback(() => {
    setStarterCorrect(false);
    setStarterStep(step => step + 1);
  }, []);
  const worksheetId = route.params.id;
  const handleQuestionDetail = useCallback((text: string, page?: number) => setQuestionDetail({ worksheetId, text, page }), [worksheetId]);

  const continuous = !!worksheet && isContinuousWorksheet(worksheet.sourceNumber);
  const source = worksheet?.sourceNumber;
  const starterParts = useMemo(() => source ? worksheetStarterParts(source) : undefined, [source]);
  const lastStarterPart = !!starterParts && starterStep === starterParts.length - 1;
  const detail = questionDetail?.worksheetId === worksheetId ? questionDetail : undefined;
  let answer = response.trim();
  if (starterParts && lastStarterPart && starterCorrect) {
    const correct = source && (spatialWorksheetCounts[source] ?? executionWorksheetCounts[source] ?? recallWorksheetCounts[source]);
    if (correct) {
      answer = JSON.stringify({ correct });
    } else {
      const answers = starterParts.flatMap(part => part.kind === 'language-group'
        ? part.questions.flatMap(question => question.kind === 'word-choices'
          ? question.segments.flatMap(segment => typeof segment === 'string' ? [] : [segment.answer])
          : [question.answer])
        : 'answer' in part ? [part.answer] : []);
      answer = JSON.stringify({ answers, picks: [], drawn: false });
    }
  }
  const ready = !!answer;
  const outcome = outcomes[worksheetId];

  const finishActivity = useCallback(async () => {
    if (!worksheet || !answer || saving.current || !navigation.isFocused()) return;
    saving.current = true;
    Keyboard.dismiss();
    setBusy(true);
    setNotice('');
    try {
      if (session) {
        if (request.current?.exerciseId !== worksheet.id || request.current.answer !== answer) {
          request.current = { id: randomUUID(), exerciseId: worksheet.id, answer };
        }
        await dataService.submitExercise(request.current.id, worksheet.id, answer);
      }
      if (continuous) {
        await recordOriginal(session?.user.id ?? 'local', worksheet.id, worksheet.activityId);
        if (navigation.isFocused()) navigation.replace('DailyPractice', {
          id: worksheet.id, checkpoint: 0, originalFinishedThisSession: true,
        });
      } else if (navigation.isFocused()) navigation.replace('ActivityComplete', {
        activityId: worksheet.activityId,
        count: outcome?.count ?? 0,
        correct: outcome?.count ?? 0,
        saved: !!session,
        unscored: outcome?.count === undefined,
        activityTitle: worksheet.title,
        practiceId: worksheet.id,
        summary: outcome?.summary,
      });
    } catch (error) {
      setNotice(authErrorMessage(error));
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }, [answer, continuous, navigation, outcome, session, worksheet]);

  useEffect(() => {
    if (!continuous || !ready || !focused || notice) return;
    const timer = setTimeout(() => void finishActivity(), nextQuestionDelayMs);
    return () => clearTimeout(timer);
  }, [continuous, finishActivity, focused, notice, ready]);
  useEffect(() => {
    if (source !== '79' || !focused || !starterCorrect || lastStarterPart) return;
    const timer = setTimeout(nextStarterPart, 1400);
    return () => clearTimeout(timer);
  }, [focused, lastStarterPart, nextStarterPart, source, starterCorrect]);

  if (!worksheet) return <DetailLayout title="활동을 찾을 수 없어요" onBack={() => navigation.goBack()}>
    <PrimaryButton title="인지활동으로" onPress={() => navigation.popTo('Activities')} />
  </DetailLayout>;
  const audio = detail?.text || worksheet.instruction;
  const interaction = worksheetActivityLabel(worksheet);
  const showFinishAction = !continuous || (ready && (busy || !!notice));
  const finishTitle = continuous ? '다음 문제 풀기' : '활동 마치기';

  if (starterParts) return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <PracticeQuestion track={{ id: worksheet.id, source: worksheet.sourceNumber, domain: worksheet.activityId, title: worksheet.title }}
      part={starterParts[starterStep]} number={0} displayedNumber={1} step={starterStep} partCount={starterParts.length}
      disabled={busy} onBack={navigation.goBack} onCorrect={handleStarterCorrect}>
      <View style={styles.starterActions}>
        <ServiceNotice message={notice} />
        {starterCorrect && (lastStarterPart
          ? showFinishAction && <PrimaryButton title={finishTitle} busy={busy} onPress={() => void finishActivity()} />
          : source !== '79' && <PrimaryButton title={nextPracticePartLabel(worksheet.sourceNumber, worksheet.activityId)} onPress={nextStarterPart} />)}
      </View>
    </PracticeQuestion>
  </KeyboardAvoidingView>;

  return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <DetailLayout title={worksheet.title} badge={`${worksheetDomainLabel(worksheet)} · ${questionProgress(1)}`} description={worksheet.instruction}
      questionAudio={audio} questionPage={detail?.page} questionResetKey={busy ? 'saving' : null}
      onBack={() => navigation.goBack()} scrollToTopKey={pageChangeCount}>
      {!tablet && worksheet.activityId === 'attention' && !['21', '24', '38', '39', '40', '45', '49', '50', '58', '65', '74', '77', '78', '88', '95', '100'].includes(worksheet.sourceNumber) && <View style={styles.tipCard}>
        <Text style={styles.tipTitle}>앱 화면에서 풀어봐요</Text>
        <Text style={styles.tipText}>종이 학습지 사진이 아니라, 글자와 버튼을 크게 만든 {interaction} 화면이에요.</Text>
      </View>}
      <QuestionDetailContext.Provider value={handleQuestionDetail}>
        <WorksheetActivity worksheet={worksheet} disabled={busy} onResponseChange={handleResponseChange} onPageChange={handlePageChange} />
      </QuestionDetailContext.Provider>
      {!continuous && <Text style={styles.recordNote}>{session ? '활동을 마치면 내 기록에 저장돼요.' : '지금은 미리보기예요. 로그인하면 활동 기록을 남길 수 있어요.'}</Text>}
    </DetailLayout>
    {showFinishAction && <View style={styles.footer}>
      <ServiceNotice message={notice} />
      <PrimaryButton title={!ready && outcome?.progressHint ? outcome.progressHint : finishTitle} disabled={!ready} busy={busy}
        onPress={() => void finishActivity()} />
    </View>}
  </KeyboardAvoidingView>;
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  starterActions: { gap: 11, marginTop: 16 },
  tipCard: { marginBottom: 14, padding: 16, borderRadius: 19, backgroundColor: '#FFF2C9' },
  tipTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: colors.ink, includeFontPadding: false },
  tipText: { marginTop: 4, fontFamily: fonts.regular, fontSize: 18, lineHeight: 28, color: colors.body, includeFontPadding: false },
  recordNote: { marginTop: 17, fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.body, includeFontPadding: false },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, backgroundColor: '#FFFDF8', borderTopWidth: 1, borderTopColor: '#EBE8DA' },
});

const tabletStyles = {
  footer: { width: '100%', maxWidth: 860, alignSelf: 'center', paddingHorizontal: 32 },
} satisfies Partial<Record<keyof typeof baseStyles, ViewStyle>>;
