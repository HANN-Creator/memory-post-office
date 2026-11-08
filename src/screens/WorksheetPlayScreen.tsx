import { useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { WorksheetDrawingBoard } from '../components/WorksheetDrawingBoard';
import { worksheetFor } from '../data/worksheetCatalog';
import { playSound } from '../features/sound/sounds';
import type { HomeStackScreenProps } from '../navigation/types';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { useSession } from '../services/session';
import { colors, fonts } from '../theme';

type SavedResult = { saved: boolean; feedback: string };

function modeCopy(mode: 'draw' | 'write' | 'number') {
  if (mode === 'draw') return { title: '학습지 위에 직접 표시해 보세요', detail: '정답을 찾은 곳에 동그라미를 치거나 선을 그을 수 있어요.', placeholder: '', button: '표시를 마쳤어요' };
  if (mode === 'number') return { title: '계산한 답을 적어보세요', detail: '답이 여러 개라면 쉼표로 나누어 적어도 좋아요.', placeholder: '예: 5, 12, 8', button: '답을 기록하기' };
  return { title: '떠오른 답을 적어보세요', detail: '짧게 적어도 괜찮아요. 학습지의 모든 빈칸을 다 채울 필요는 없어요.', placeholder: '여기에 답을 적어보세요', button: '답을 기록하기' };
}

export function WorksheetPlayScreen({ navigation, route }: HomeStackScreenProps<'WorksheetPlay'>) {
  const foundWorksheet = worksheetFor(route.params.id);
  const session = useSession();
  const { width } = useWindowDimensions();
  const requestId = useRef('');
  const [answer, setAnswer] = useState('');
  const [marked, setMarked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [result, setResult] = useState<SavedResult | null>(null);

  if (!foundWorksheet) return <DetailLayout title="학습지를 찾을 수 없어요" onBack={() => navigation.goBack()}>
    <PrimaryButton title="인지활동으로" onPress={() => navigation.popTo('Activities')} />
  </DetailLayout>;
  const worksheet = foundWorksheet;

  const copy = modeCopy(worksheet.mode);
  const boardWidth = Math.min(Math.max(280, width - 48), 480);
  const boardHeight = boardWidth * 1.414;
  const ready = worksheet.mode === 'draw' ? marked : !!answer.trim();

  async function submit() {
    if (!ready || busy || result) return;
    Keyboard.dismiss();
    setBusy(true);
    setNotice('');
    const response = answer.trim() || 'marked-on-worksheet';
    try {
      if (session) {
        if (!requestId.current) requestId.current = randomUUID();
        const saved = await dataService.submitExercise(requestId.current, worksheet.id, response);
        setResult({ saved: true, feedback: saved.feedback });
        void playSound('saved');
      } else {
        setResult({ saved: false, feedback: '학습지에 직접 표시하거나 답을 적었어요.' });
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
      count: 1,
      correct: 1,
      saved: !!result?.saved,
      unscored: true,
      activityTitle: worksheet.title,
      summary: worksheet.mode === 'draw' ? '학습지 위에 답을 직접 표시했어요.' : '학습지 답을 차근차근 적어봤어요.',
    });
  }

  return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <DetailLayout title={worksheet.title} badge={`${worksheet.sourceNumber}번 · ${worksheet.activityId === 'sequence' ? '실행기능' : worksheet.activityId === 'reminiscence' ? '회상활동' : worksheet.activityId === 'spatial' ? '시공간능력' : worksheet.activityId === 'language' ? '언어능력' : worksheet.activityId === 'memory' ? '기억력' : '주의집중력'}`} description={worksheet.instruction} onBack={() => navigation.goBack()}>
      <View style={styles.tipCard}>
        <Text style={styles.tipTitle}>학습지로 직접 풀어봐요</Text>
        <Text style={styles.tipText}>{worksheet.mode === 'draw' ? '그림 위를 손가락으로 문질러 선을 그리거나 동그라미를 표시할 수 있어요.' : '학습지를 살펴본 뒤 아래 큰 칸에 떠오른 답을 적어보세요.'}</Text>
      </View>
      <WorksheetDrawingBoard image={worksheet.image} width={boardWidth} height={boardHeight} disabled={result !== null || worksheet.mode !== 'draw'} onChanged={setMarked} />
      <View style={styles.answerCard}>
        <Text style={styles.answerTitle}>{copy.title}</Text>
        <Text style={styles.answerDetail}>{copy.detail}</Text>
        {worksheet.mode !== 'draw' && <TextInput accessibilityLabel={`${worksheet.title} 답 입력`} placeholder={copy.placeholder} placeholderTextColor={colors.placeholder}
          value={answer} onChangeText={setAnswer} editable={!busy && !result} keyboardType={worksheet.mode === 'number' ? 'numbers-and-punctuation' : 'default'}
          multiline={worksheet.mode === 'write'} maxLength={worksheet.mode === 'write' ? 600 : 120} style={[styles.answerInput, worksheet.mode === 'write' && styles.longInput]} />}
        {worksheet.mode === 'draw' && <Text style={styles.drawNote}>{marked ? '표시했어요. 아래 버튼으로 활동을 마칠 수 있어요.' : '아직 표시한 선이 없어요. 정답을 찾은 곳에 직접 표시해 보세요.'}</Text>}
      </View>
      {result && <View accessibilityLiveRegion="polite" style={styles.resultCard}>
        <Text style={styles.resultTitle}>잘하셨어요!</Text>
        <Text style={styles.resultText}>{result.feedback}</Text>
        <Text style={styles.resultSmall}>{result.saved ? '내 활동 기록에 저장했어요.' : '미리보기 활동이에요. 로그인하면 기록을 남길 수 있어요.'}</Text>
      </View>}
      {!result && <><ServiceNotice message={notice} /><Text style={styles.recordNote}>{session ? '활동을 마치면 내 기록에 저장돼요.' : '지금은 미리보기예요. 로그인하면 활동 기록을 남길 수 있어요.'}</Text></>}
    </DetailLayout>
    <View style={styles.footer}><PrimaryButton title={result ? '활동 마치기' : copy.button} disabled={!result && !ready} busy={busy} onPress={() => result ? finish() : void submit()} /></View>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  tipCard: { marginBottom: 14, padding: 16, borderRadius: 19, backgroundColor: '#FFF2C9' },
  tipTitle: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 29, color: colors.ink, includeFontPadding: false },
  tipText: { marginTop: 4, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  answerCard: { marginTop: 20, padding: 18, borderRadius: 21, backgroundColor: '#F1F5EB' },
  answerTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: colors.ink, includeFontPadding: false },
  answerDetail: { marginTop: 3, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  answerInput: { minHeight: 60, marginTop: 14, paddingHorizontal: 17, paddingVertical: 12, borderWidth: 2, borderColor: '#B9C9A6', borderRadius: 16, backgroundColor: '#FFFFFF', color: colors.ink, fontFamily: fonts.medium, fontSize: 21, lineHeight: 30, includeFontPadding: false },
  longInput: { minHeight: 128, textAlignVertical: 'top' },
  drawNote: { marginTop: 15, fontFamily: fonts.medium, fontSize: 17, lineHeight: 27, color: '#516C4C', includeFontPadding: false },
  recordNote: { marginTop: 17, fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, color: colors.body, includeFontPadding: false },
  resultCard: { marginTop: 18, padding: 19, borderRadius: 21, backgroundColor: '#EAF4E4' },
  resultTitle: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  resultText: { marginTop: 4, fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.ink, includeFontPadding: false },
  resultSmall: { marginTop: 7, fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, color: colors.body, includeFontPadding: false },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, backgroundColor: '#FFFDF8', borderTopWidth: 1, borderTopColor: '#EBE8DA' },
});
