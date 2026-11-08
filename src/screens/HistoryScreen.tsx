import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { dataService, type Attempt, type WalkRecord } from '../services/data';
import { authErrorMessage } from '../services/auth';
import { useSession } from '../services/session';
import { walkCourses, formatWalkTime } from '../data/walks';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../navigation/types';

export function HistoryScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'History'>) {
  const session = useSession();
  const [tab, setTab] = useState<'activity' | 'walk'>('activity');
  const [items, setItems] = useState<(Attempt | WalkRecord)[]>([]);
  const [page, setPage] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [reload, setReload] = useState(0);
  useFocusEffect(useCallback(() => {
    let active = true;
    setItems([]); setHasNext(false); setPage(0); setNotice('');
    if (session) {
      setBusy(true);
      (tab === 'activity' ? dataService.attempts() : dataService.walks()).then(result => { if (active) { setItems(result.items); setHasNext(result.hasNext); } }).catch(error => { if (active) setNotice(authErrorMessage(error)); }).finally(() => { if (active) setBusy(false); });
    }
    return () => { active = false; };
  }, [tab, session, reload]));
  async function more() {
    if (busy) return; setBusy(true); setNotice('');
    try { const result = await (tab === 'activity' ? dataService.attempts(page + 1) : dataService.walks(page + 1)); setItems(old => [...old, ...result.items]); setPage(result.page); setHasNext(result.hasNext); }
    catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }
  return <DetailLayout title="활동·산책 기록" badge="내 기록" description="차곡차곡 모은 나의 기록이에요." onBack={() => navigation.goBack()}>
    {!session ? <PrimaryButton title="로그인하러 가기" onPress={() => navigation.navigate('Login')} /> : <>
      <View accessibilityRole="tablist" style={styles.tabs}>{([{ id: 'activity', label: '인지활동' }, { id: 'walk', label: '산책 체험' }] as const).map(item => <Pressable key={item.id} accessibilityRole="tab" accessibilityState={{ selected: tab === item.id }} aria-selected={tab === item.id} disabled={busy} onPress={() => setTab(item.id)} style={[styles.tab, tab === item.id && styles.selected]}><Text style={styles.tabText}>{item.label}</Text></Pressable>)}</View>
      {tab === 'walk' && <Text style={styles.note}>실제 걸음 수가 아닌, 산책 화면의 체험 기록이에요.</Text>}
      {busy && !items.length && <Text style={styles.note}>기록을 불러오고 있어요.</Text>}
      {!busy && !notice && !items.length && <Text style={styles.note}>아직 저장한 기록이 없어요.</Text>}
      {items.map(item => <View key={item.id} style={styles.card}><Text style={styles.name}>{'correct' in item ? item.title : walkCourses.find(course => course.id === item.courseId)?.title ?? '산책 체험'}</Text><Text style={styles.detail} numberOfLines={'scored' in item && !item.scored ? 4 : undefined}>{'correct' in item ? !item.scored ? item.exerciseId === 'finger-exercise-step1' ? '20회씩 네 세트를 마쳤어요.' : item.exerciseId === 'finger-exercise-step2' ? '왼손과 오른손을 번갈아 20회 움직였어요.' : item.exerciseId === 'shape-connect-worksheet-1' ? '같은 모양 열두 쌍을 선으로 연결했어요.' : item.answer : item.correct ? '알맞은 답을 찾았어요' : '차근차근 살펴보았어요' : `체험 시간 ${formatWalkTime(item.durationSeconds)}`}</Text><Text style={styles.date}>{new Date(item.createdAt).toLocaleString('ko-KR')}</Text>{'scored' in item && !item.scored && !item.exerciseId.startsWith('finger-exercise-step') && item.exerciseId !== 'shape-connect-worksheet-1' && <PrimaryButton title="이야기로 엽서 쓰기" onPress={() => navigation.navigate('PostcardEditor', { draft: { title: '어릴 적 우리 동네', message: item.answer, theme: 'postoffice' } })} />}</View>)}
      <ServiceNotice message={notice} />
      {!!notice && <PrimaryButton title="다시 불러오기" onPress={() => setReload(value => value + 1)} />}
      {hasNext && <PrimaryButton title="이전 기록 더 보기" busy={busy} onPress={more} />}
    </>}
  </DetailLayout>;
}
const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 8, marginBottom: 20 }, tab: { flex: 1, borderRadius: 18, minHeight: 54, backgroundColor: '#F0EFE8', alignItems: 'center', justifyContent: 'center', padding: 10 }, selected: { backgroundColor: '#FFDA70' }, tabText: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  note: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 27, color: colors.body, marginBottom: 20 }, card: { padding: 20, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8E5D8', marginBottom: 14, gap: 8 }, name: { fontFamily: fonts.bold, fontSize: 20, color: colors.ink }, detail: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 27, color: colors.body }, date: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, color: colors.body },
});
