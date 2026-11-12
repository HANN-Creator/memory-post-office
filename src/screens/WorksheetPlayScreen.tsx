import { useCallback, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { WorksheetActivity, worksheetActivityLabel, worksheetDomainLabel } from '../components/WorksheetActivity';
import { worksheetFor } from '../data/worksheetCatalog';
import { playSound } from '../features/sound/sounds';
import type { HomeStackScreenProps } from '../navigation/types';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { useSession } from '../services/session';
import { colors, fonts } from '../theme';

type SavedResult = { saved: boolean; feedback: string };

export function WorksheetPlayScreen({ navigation, route }: HomeStackScreenProps<'WorksheetPlay'>) {
  const foundWorksheet = worksheetFor(route.params.id);
  const session = useSession();
  const requestId = useRef('');
  const [response, setResponse] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [result, setResult] = useState<SavedResult | null>(null);
  const handleResponseChange = useCallback((value: string) => setResponse(value), []);

  if (!foundWorksheet) return <DetailLayout title="활동을 찾을 수 없어요" onBack={() => navigation.goBack()}>
    <PrimaryButton title="인지활동으로" onPress={() => navigation.popTo('Activities')} />
  </DetailLayout>;
  const worksheet = foundWorksheet;
  const ready = !!response.trim();
  const interaction = worksheetActivityLabel(worksheet);
  const isAttention17 = worksheet.id === 'worksheet-attention-17';

  async function submit() {
    if (!ready || busy || result) return;
    Keyboard.dismiss();
    setBusy(true);
    setNotice('');
    try {
      if (session) {
        if (!requestId.current) requestId.current = randomUUID();
        const saved = await dataService.submitExercise(requestId.current, worksheet.id, response.trim());
        setResult({ saved: true, feedback: saved.feedback });
        void playSound('saved');
      } else {
        setResult({ saved: false, feedback: isAttention17 ? '덧셈 네 문제를 모두 맞혔어요.' : '화면에서 직접 문제를 풀어봤어요.' });
      }
    } catch (error) {
      setNotice(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  function finish() {
    void playSound('complete');
    navigation.replace('ActivityComplete', {
      activityId: worksheet.activityId,
      count: isAttention17 ? 4 : 1,
      correct: isAttention17 ? 4 : 1,
      saved: !!result?.saved,
      unscored: !isAttention17,
      activityTitle: worksheet.title,
      summary: isAttention17 ? '덧셈 네 문제를 모두 맞혔어요.' : `${interaction} 방식으로 ${worksheet.title} 활동을 해봤어요.`,
    });
  }

  return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <DetailLayout title={worksheet.title} badge={`${worksheet.sourceNumber}번 · ${worksheetDomainLabel(worksheet)}`} description={worksheet.instruction} onBack={() => navigation.goBack()}>
      {worksheet.activityId === 'attention' && !['21', '24', '38', '39', '40', '45', '49', '50', '58', '65', '74', '77', '78', '88', '95', '100'].includes(worksheet.sourceNumber) && <View style={styles.tipCard}>
        <Text style={styles.tipTitle}>앱 화면에서 풀어봐요</Text>
        <Text style={styles.tipText}>종이 학습지 사진이 아니라, 글자와 버튼을 크게 만든 {interaction} 화면이에요.</Text>
      </View>}
      <WorksheetActivity worksheet={worksheet} disabled={result !== null || busy} onResponseChange={handleResponseChange} />
      {result && <View accessibilityLiveRegion="polite" style={styles.resultCard}>
        <Text style={styles.resultTitle}>잘하셨어요!</Text>
        <Text style={styles.resultText}>{result.feedback}</Text>
        <Text style={styles.resultSmall}>{result.saved ? '내 활동 기록에 저장했어요.' : '미리보기 활동이에요. 로그인하면 기록을 남길 수 있어요.'}</Text>
      </View>}
      {!result && <><ServiceNotice message={notice} /><Text style={styles.recordNote}>{session ? '활동을 마치면 내 기록에 저장돼요.' : '지금은 미리보기예요. 로그인하면 활동 기록을 남길 수 있어요.'}</Text></>}
    </DetailLayout>
    <View style={styles.footer}><PrimaryButton title={result ? '활동 마치기' : isAttention17 && !ready ? '네 문제를 맞히면 기록할 수 있어요' : worksheet.sourceNumber === '21' && !ready ? '8줄을 마치면 기록할 수 있어요' : worksheet.sourceNumber === '38' && !ready ? '37개 점을 이으면 기록할 수 있어요' : '이 활동 기록하기'} disabled={!result && !ready} busy={busy} onPress={() => result ? finish() : void submit()} /></View>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  tipCard: { marginBottom: 14, padding: 16, borderRadius: 19, backgroundColor: '#FFF2C9' },
  tipTitle: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 29, color: colors.ink, includeFontPadding: false },
  tipText: { marginTop: 4, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  recordNote: { marginTop: 17, fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, color: colors.body, includeFontPadding: false },
  resultCard: { marginTop: 18, padding: 19, borderRadius: 21, backgroundColor: '#EAF4E4' },
  resultTitle: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  resultText: { marginTop: 4, fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.ink, includeFontPadding: false },
  resultSmall: { marginTop: 7, fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, color: colors.body, includeFontPadding: false },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, backgroundColor: '#FFFDF8', borderTopWidth: 1, borderTopColor: '#EBE8DA' },
});
