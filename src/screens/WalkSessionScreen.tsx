import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WalkMap } from '../components/WalkMap';
import { WalkFooter, WalkHeader } from '../components/WalkChrome';
import { PrimaryButton } from '../components/PrimaryButton';
import { AppIcon } from '../components/AppIcon';
import { formatWalkTime, walkCourses } from '../data/walks';
import { fonts } from '../theme';
import { playSound } from '../features/sound/sounds';
import { useWalk } from '../features/walk/WalkContext';
import { canStartWalkCourse } from '../features/walk/walkRecommendations';
import { canStartRoadCourse } from '../features/walk/roadRoutes';
import { NearbyMap } from '../features/walk/NearbyMap';
import type { WalkScreenProps } from '../navigation/types';

export function WalkSessionScreen({ navigation, route }: WalkScreenProps<'WalkSession'>) {
  const { plan, selectedPlaces, selectedAvoidPlaces, roadRecommendation } = useWalk();
  const liveCourse = roadRecommendation?.courses.find(item => item.id === route.params.courseId);
  const previewCourse = walkCourses.find(item => item.id === route.params.courseId);
  const course = liveCourse ?? previewCourse;
  const entryTime = useRef(Date.now());
  const courseAllowed = liveCourse ? canStartRoadCourse(liveCourse, roadRecommendation,
    { plan, visits: selectedPlaces, avoids: selectedAvoidPlaces }, entryTime.current)
    : canStartWalkCourse(previewCourse, plan, selectedAvoidPlaces) && !selectedPlaces.length;
  const startedAt = useRef<number | null>(Date.now());
  const elapsedBefore = useRef(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(true);
  const { width, height, fontScale } = useWindowDimensions();
  const mapHeight = height < 600 && fontScale <= 1.25
    ? Math.max(200, height * 0.62)
    : Math.max(310, Math.min(width, 480) * 0.93);

  function elapsed() { return elapsedBefore.current + (startedAt.current === null ? 0 : (Date.now() - startedAt.current) / 1000); }
  useEffect(() => {
    if (!running || !courseAllowed) return;
    const timer = setInterval(() => setSeconds(elapsed()), 500);
    return () => clearInterval(timer);
  }, [running, courseAllowed]);
  function togglePause() {
    if (running) { elapsedBefore.current = elapsed(); startedAt.current = null; setSeconds(elapsedBefore.current); }
    else startedAt.current = Date.now();
    setRunning(!running);
  }
  function finish() {
    if (!courseAllowed) return;
    const finalSeconds = elapsed();
    startedAt.current = null;
    setRunning(false);
    void playSound('complete');
    navigation.replace('WalkComplete', { seconds: Math.floor(finalSeconds), courseId: route.params.courseId });
  }
  if (!course || !courseAllowed) return <View style={styles.screen}><WalkHeader title="코스를 다시 골라주세요" step="3 / 3" onClose={() => navigation.getParent()?.goBack()} /><PrimaryButton title="코스 선택으로" onPress={() => navigation.popTo('WalkRoutes')} /></View>;

  return <View style={styles.screen}>
    <StatusBar style="dark" />
    <ScrollView showsVerticalScrollIndicator={false}>
      <View>{liveCourse ? <View style={{ height: mapHeight }}><NearbyMap position={roadRecommendation!.origin}
        places={selectedPlaces} avoidPlaces={selectedAvoidPlaces} routeCoordinates={liveCourse.coordinates} detailed={false} topInset={110} recenterVersion={0} /></View>
        : <WalkMap height={mapHeight} course={previewCourse} showNotice={false} />}
        <WalkHeader title={liveCourse ? '선택한 산책길' : '산책 화면 체험'} step="3 / 3" onClose={() => navigation.getParent()?.goBack()} overMap /></View>
      <View style={styles.content}>
        <View style={styles.status} accessibilityLiveRegion="polite"><View style={[styles.dot, !running && styles.pausedDot]} /><Text style={styles.statusText}>{running ? liveCourse ? '산책 시간을 기록하고 있어요' : '체험 중이에요' : '잠시 쉬고 있어요'}</Text></View>
        <Text style={styles.timerLabel}>{liveCourse ? '산책 시간' : '체험 시간'}</Text>
        <Text accessibilityLabel={`${liveCourse ? '산책' : '체험'} 시간 ${Math.floor(seconds / 60)}분 ${Math.floor(seconds % 60)}초`} style={styles.timer}>{formatWalkTime(seconds)}</Text>
        <View style={styles.course}><AppIcon name="walk" size={30} /><View style={styles.courseCopy}><Text style={styles.courseTitle}>{course.title}</Text><Text style={styles.courseInfo}>{liveCourse ? '예상 경로' : '예시 코스'} {course.distance} km · 약 {course.minutes}분</Text></View></View>
        <Text style={styles.note}>{liveCourse ? '출발할 때 조회한 경로예요. 실시간 위치 추적과 방향 안내는 아직 제공하지 않아요.\n도보 경로: TMAP' : '지금은 산책 화면을 체험하고 있어요.\n현재 위치와 걸음 수는 측정하지 않아요.'}</Text>
      </View>
    </ScrollView>
    <WalkFooter><View style={[styles.actions, (width < 350 || fontScale > 1.25) && { flexDirection: 'column' }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={running ? '잠시 멈춤' : '계속 걷기'} onPress={togglePause} style={({ pressed }) => [styles.pause, pressed && { opacity: 0.75 }]}><AppIcon name={running ? 'pause' : 'play'} size={20} color="#65734E" /><Text style={styles.pauseLabel}>{running ? '잠시 멈춤' : '계속 걷기'}</Text></Pressable>
      <PrimaryButton title={liveCourse ? '산책 마치기' : '체험 끝내기'} onPress={finish} style={styles.finish} />
    </View></WalkFooter>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 24, paddingBottom: 22, alignItems: 'center' },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 18, backgroundColor: '#EEF3E4' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#8AA761' },
  pausedDot: { backgroundColor: '#C1A465' },
  statusText: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: '#69784F' },
  timerLabel: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: '#7B806C', marginTop: 20 },
  timer: { fontFamily: fonts.bold, fontSize: 48, lineHeight: 70, color: '#4D5644', fontVariant: ['tabular-nums'] },
  course: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#FFF3CE', borderRadius: 20, padding: 18, marginTop: 12 },
  courseCopy: { flex: 1, gap: 4 },
  courseTitle: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#655A37' },
  courseInfo: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: '#817552' },
  note: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 25, color: '#7B806C', textAlign: 'center', marginTop: 20 },
  actions: { flexDirection: 'row', gap: 12 },
  pause: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 53, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 26, backgroundColor: '#ECF1DF' },
  pauseLabel: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 29, color: '#65734E', flexShrink: 1 },
  finish: { flex: 1 },
});
