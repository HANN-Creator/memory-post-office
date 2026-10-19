import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WalkFooter, WalkHeader } from '../components/WalkChrome';
import { WalkMap } from '../components/WalkMap';
import { PrimaryButton } from '../components/PrimaryButton';
import { AppIcon } from '../components/AppIcon';
import { avoidOptions, findWalkCourses } from '../data/walks';
import { useWalk } from '../features/walk/WalkContext';
import { fonts } from '../theme';
import { useSession } from '../services/session';
import { dataService } from '../services/data';
import { authErrorMessage } from '../services/auth';
import type { WalkCourse } from '../data/walks';
import type { WalkScreenProps } from '../navigation/types';

export function WalkRoutesScreen({ navigation }: WalkScreenProps<'WalkRoutes'>) {
  const { plan, selectedId, setSelectedId } = useWalk();
  const [showSelectionHint, setShowSelectionHint] = useState(false);
  const session = useSession();
  const [remoteCourses, setRemoteCourses] = useState<WalkCourse[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [reload, setReload] = useState(0);
  useEffect(() => {
    let active = true; setRemoteCourses(null); setLoadError('');
    if (session) dataService.courses(plan).then(result => { if (active) setRemoteCourses(result.courses); }).catch(error => { if (active) setLoadError(authErrorMessage(error)); });
    return () => { active = false; };
  }, [plan, session, reload]);
  const { height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const courses = session ? remoteCourses ?? [] : findWalkCourses(plan);
  const selected = courses.find(course => course.id === selectedId);
  const mapHeight = Math.max(260, height - 298 - Math.max(0, insets.bottom - 12));
  return <View style={styles.screen}>
    <StatusBar style="dark" />
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View><WalkMap key={selectedId ?? 'overview'} height={mapHeight} course={selected} /><WalkHeader minimal onBack={() => navigation.goBack()} onClose={() => navigation.getParent()?.goBack()} overMap />{showSelectionHint && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.selectionHint}>아래에서 코스를 먼저 골라주세요.</Text>}</View>
      {courses.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.courseStrip} contentContainerStyle={styles.courses} accessibilityRole="radiogroup" accessibilityLabel="산책 코스를 골라주세요">
        {courses.map((course, index) => {
          const checked = selected?.id === course.id;
          return <Pressable key={course.id} accessibilityRole="radio" accessibilityLabel={`${index + 1}번 ${course.title}, 약 ${course.minutes}분, ${course.distance}킬로미터`} accessibilityState={{ checked }} aria-checked={checked} onPress={() => { setSelectedId(course.id); setShowSelectionHint(false); }}
            style={({ pressed }) => [styles.card, { width: fontScale > 1.25 ? 204 : 145 }, checked && styles.selected, pressed && { opacity: 0.8 }]}>
            <View style={styles.cardTop}><Text style={[styles.number, checked && styles.selectedNumber]}>{index + 1}</Text>{index < 2 && <Text style={[styles.recommend, checked && styles.recommendSelected]}>추천</Text>}{checked && <View style={styles.selectionCheck}><AppIcon name="check" size={15} color="#6F561D" /></View>}</View>
            <Text style={[styles.time, checked && styles.selectedInk]}>약 {course.minutes}분</Text>
            <Text style={[styles.distance, checked && styles.selectedInk]}>{course.distance} km</Text>
            <Text style={[styles.detail, checked && styles.selectedInk]}>{course.obstacles.length ? course.obstacles.map(id => avoidOptions.find(option => option.id === id)?.label).join(' · ') : '평지 위주'}{ '\n' }횡단보도 {course.crossings}곳</Text>
          </Pressable>;
        })}
      </ScrollView> : <View style={styles.empty}>{loadError ? <><Text style={styles.description}>{loadError}</Text><PrimaryButton title="다시 불러오기" onPress={() => setReload(value => value + 1)} /></> : session && remoteCourses === null ? <Text style={styles.description}>산책 코스를 불러오고 있어요.</Text> : <><Text style={styles.emptyTitle}>맞는 예시 코스가 없어요</Text><Text style={styles.description}>시간이나 장소 조건을 바꿔주세요.</Text><PrimaryButton title="산책 조건 바꾸기" onPress={() => navigation.goBack()} /></>}</View>}
    </ScrollView>
    <WalkFooter><PrimaryButton title="산책 시작" disabled={!courses.length} style={styles.start} accessibilityHint={selected ? '선택한 예시 코스로 산책 화면을 체험합니다' : '위의 코스 카드를 먼저 선택해주세요'} onPress={() => { if (selected) navigation.navigate('WalkSession', { courseId: selected.id }); else setShowSelectionHint(true); }} /></WalkFooter>
  </View>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F7F4' },
  scrollContent: { flexGrow: 1 },
  courseStrip: { flexGrow: 0, marginTop: -12 },
  courses: { alignItems: 'flex-start', gap: 10, paddingHorizontal: 22, paddingTop: 12, paddingBottom: 4 },
  selectionHint: { position: 'absolute', bottom: 15, alignSelf: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: '#665321' },
  card: { minHeight: 205, backgroundColor: '#FFFFFF', borderRadius: 17, paddingHorizontal: 14, paddingTop: 9, paddingBottom: 16 },
  selected: { backgroundColor: '#FFDA70', transform: [{ translateY: -7 }] },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 2, position: 'relative' },
  number: { fontFamily: fonts.medium, fontSize: 43, lineHeight: 57, color: '#BD9032' },
  selectedNumber: { color: '#6F561D' },
  recommend: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 18, color: '#A18136', borderWidth: 1, borderColor: '#E6D197', borderRadius: 9, paddingHorizontal: 7, marginTop: 9 },
  recommendSelected: { color: '#715B27', borderColor: '#BA963F' },
  selectionCheck: { position: 'absolute', right: 0, bottom: 6 },
  time: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 29, color: '#60615B' },
  distance: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 26, color: '#70716A' },
  detail: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, color: '#73746D', marginTop: 4 },
  selectedInk: { color: '#665321' },
  start: { minHeight: 56, backgroundColor: '#FFDA70' },
  empty: { padding: 22, margin: 22, marginTop: 0, backgroundColor: '#FFFFFF', borderRadius: 17, gap: 12 },
  emptyTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: '#52534F' },
  description: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, color: '#73746D' },
});
