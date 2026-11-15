import { useRef, useState } from 'react';
import { randomUUID } from 'expo-crypto';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WalkFooter, WalkHeader } from '../components/WalkChrome';
import { PrimaryButton } from '../components/PrimaryButton';
import { AppIcon } from '../components/AppIcon';
import { formatWalkTime, walkCourses } from '../data/walks';
import { useWalk } from '../features/walk/WalkContext';
import { fonts } from '../theme';
import { useSession } from '../services/session';
import { dataService } from '../services/data';
import { authErrorMessage } from '../services/auth';
import { ServiceNotice } from '../components/ServiceNotice';
import { playSound } from '../features/sound/sounds';
import type { WalkScreenProps } from '../navigation/types';

export function WalkCompleteScreen({ navigation, route }: WalkScreenProps<'WalkComplete'>) {
  const { setSelectedId, roadRecommendation } = useWalk();
  const liveCourse = roadRecommendation?.courses.find(item => item.id === route.params.courseId);
  const course = liveCourse ?? walkCourses.find(item => item.id === route.params.courseId);
  const session = useSession();
  const requestId = useRef(randomUUID());
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  async function save() {
    if (busy || saved || !course || liveCourse) return;
    setBusy(true); setNotice('');
    try { await dataService.saveWalk(requestId.current, course.id, route.params.seconds); setSaved(true); setNotice('체험 기록을 저장했어요. 내 정보에서 확인할 수 있어요.'); void playSound('saved'); }
    catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }
  return <View style={styles.screen}>
    <StatusBar style="dark" /><WalkHeader title={liveCourse ? '산책 마무리' : '산책 체험 마무리'} step="완료" onClose={() => navigation.getParent()?.goBack()} />
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <View style={styles.check}><AppIcon name="check" size={52} color="#8D783B" /></View>
      <Text accessibilityRole="header" style={styles.heading}>{liveCourse ? '산책을 마쳤어요!' : '산책 화면을\n둘러보셨어요!'}</Text>
      <Text style={styles.description}>다음에는 어떤 길을 걸어볼까요?</Text>
      <View style={styles.card}><Text style={styles.label}>{liveCourse ? '산책 시간' : '체험 시간'}</Text><Text style={styles.time}>{formatWalkTime(route.params.seconds)}</Text><Text style={styles.route}>{course?.title ?? '선택한 예시 코스'}</Text><Text style={styles.label}>{liveCourse ? '이번 산책 시간은 이 화면에서만 확인할 수 있어요.\n실제 이동 거리와 걸음 수는 측정하지 않았어요.' : session ? '체험 시간만 저장해요.\n실제 걸음 수와 위치를 측정한 기록은 아니에요.' : '로그인하면 체험 시간을 저장할 수 있어요.'}</Text></View>
      {session && !liveCourse && <PrimaryButton title={saved ? '저장 완료' : '체험 기록 저장'} disabled={saved} busy={busy} onPress={save} style={styles.again} />}
      <ServiceNotice message={notice} />
      <PrimaryButton title="다른 코스 둘러보기" onPress={() => { setSelectedId(null); navigation.popTo('WalkPrepare'); }} style={styles.again} />
    </ScrollView>
    <WalkFooter><PrimaryButton title="홈으로 돌아가기" onPress={() => navigation.getParent()?.goBack()} /></WalkFooter>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 24, alignItems: 'center' },
  check: { width: 96, height: 96, borderRadius: 35, backgroundColor: '#FFF1BE', alignItems: 'center', justifyContent: 'center', marginVertical: 18 },
  heading: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 42, color: '#4D5644', textAlign: 'center' },
  description: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: '#777D68', marginTop: 12, textAlign: 'center' },
  card: { marginVertical: 28, alignSelf: 'stretch', alignItems: 'center', backgroundColor: '#F0F4E6', borderRadius: 24, padding: 24, gap: 10 },
  label: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 25, color: '#758060', textAlign: 'center' },
  time: { fontFamily: fonts.bold, fontSize: 38, lineHeight: 54, color: '#546447' },
  route: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#5F6E50' },
  again: { alignSelf: 'stretch', backgroundColor: '#F7F0D9' },
});
