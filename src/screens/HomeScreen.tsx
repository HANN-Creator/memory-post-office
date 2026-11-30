import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useIsFocused, useScrollToTop } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import * as Speech from 'expo-speech';
import { ActivityIcon } from '../components/ActivityIcon';
import { AppIcon } from '../components/AppIcon';
import { BrainMascot } from '../components/BrainMascot';
import { TodayDateCard } from '../components/TodayDateCard';
import { activities, type ActivityId } from '../data/activities';
import { practiceLimit } from '../data/practiceSequence';
import { selectTodayActivity } from '../data/todayActivity';
import { worksheetFor } from '../data/worksheetCatalog';
import { usePracticeProgress } from '../services/practiceProgress';
import { greetingForName } from '../data/displayName';
import { useAppLayout, useResponsiveTextStyles } from '../layout';
import type { HomeStackScreenProps } from '../navigation/types';
import { worksheetDestination } from '../navigation/openWorksheet';
import { useSession } from '../services/session';
import { useActivityHistory } from '../services/useActivityHistory';
import { fonts } from '../theme';

const dailyGoal = 3;
const dateLabel = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'long' });
const activityArt = require('../../assets/images/story-activities.png');
const domains: { id: ActivityId; hint: string; background: string }[] = [
  { id: 'attention', hint: '같은 그림 찾기 · 화투 점수', background: '#E8F5E9' },
  { id: 'language', hint: '속담 · 끝말잇기', background: '#FFF0DF' },
  { id: 'spatial', hint: '시계 · 그림자 맞추기', background: '#F1E7F7' },
  { id: 'sequence', hint: '숫자 · 순서 맞추기', background: '#FCEAE3' },
  { id: 'reminiscence', hint: '전래동화 · 추억 이야기', background: '#F2EAE3' },
  { id: 'memory', hint: '그림을 보고 기억하기', background: '#E6F0FB' },
];

export function HomeScreen({ navigation }: HomeStackScreenProps<'HomeOverview'>) {
  const { width, fontScale, tablet } = useAppLayout(true);
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const scrollRef = useRef<ScrollView>(null);
  useScrollToTop(scrollRef);
  const session = useSession();
  const owner = session?.user.id;
  const { progress: practice, ready: practiceReady } = usePracticeProgress(owner ?? 'local');
  const { history, attempts, worksheetProgress, loading: historyLoading } = useActivityHistory();
  const recent = practice.recent ? practice.records[practice.recent] : undefined;
  const [startingActivity, setStartingActivity] = useState(false);
  const [speechError, setSpeechError] = useState('');
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);
  const completed = history && !history.error
    ? Math.min(dailyGoal, history.attempts.filter(item => Date.parse(item.createdAt) >= dayStart.getTime()).length)
    : null;
  const stackGreeting = width < 370 || fontScale > 1.25;
  const stackCards = width < 335 || fontScale > 1.25;
  const wide = width >= 720 && fontScale <= 1.25;
  const showArt = width >= 350 && fontScale <= 1.25;
  const greeting = greetingForName(session?.user.name);
  const invitation = '매일의 작은 훈련이 건강한 두뇌를 만듭니다.';

  useEffect(() => {
    if (!startingActivity || !focused || !practiceReady || historyLoading) return;
    const { id, progress, review } = selectTodayActivity(attempts, worksheetProgress, practice.records);
    setStartingActivity(false);
    navigation.navigate('Activity', { ...worksheetDestination(id, progress, review), initial: false });
  }, [startingActivity, focused, practiceReady, historyLoading, attempts, worksheetProgress, practice.records, navigation]);

  useFocusEffect(useCallback(() => () => {
    setStartingActivity(false);
    void Speech.stop().catch(() => {});
  }, []));

  function readGreeting() {
    setSpeechError('');
    const onError = () => setSpeechError('음성 안내를 재생하지 못했어요. 기기의 한국어 음성 설정을 확인해 주세요.');
    if (Platform.OS === 'web' && (typeof window.speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined')) {
      onError();
      return;
    }
    void Speech.stop().catch(() => {});
    try {
      Speech.speak(greeting + ' ' + invitation, { language: 'ko-KR', rate: 0.9, onError });
    } catch {
      onError();
    }
  }

  function openDomain(id: ActivityId) {
    navigation.navigate('Activity', { screen: 'WorksheetLibrary', params: { id }, initial: false });
  }

  let progressNote = '건강한 두뇌를 위한 오늘의 인지훈련';
  if (!session) progressNote = '내 정보에서 로그인하면 기록할 수 있어요.';
  else if (history?.error) progressNote = '오늘 활동 기록을 불러오지 못했어요.';
  else if (completed === null) progressNote = '오늘의 기록을 불러오고 있어요.';

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {focused && <StatusBar style="dark" />}
      <ScrollView ref={scrollRef} style={styles.screen} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={[
        styles.page, { paddingTop: Math.max(19, insets.top + 10) },
      ]}>
        <View style={styles.header}>
          <View style={[styles.greetingRow, stackGreeting && styles.stackedGreetingRow]}>
            <View style={styles.greetingCopy}>
              <View style={styles.dateRow}>
                <AppIcon name="sun" size={17} color="#9C531C" />
                <Text style={styles.date}>{dateLabel.format(new Date())}</Text>
              </View>
              <Text accessibilityRole="header" style={[styles.greeting, wide && styles.wideGreeting]}>{greeting}</Text>
              <Text style={styles.invitation}>{invitation}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="인사말 듣기" onPress={readGreeting} style={({ pressed }) => [styles.listen, stackGreeting && styles.stackedListen, pressed && styles.pressed]}>
              <AppIcon name="sound" size={21} color="#23543A" />
              <Text style={styles.listenText}>듣기</Text>
            </Pressable>
          </View>
          {!!speechError && <Text accessibilityRole="alert" style={styles.progressNote}>{speechError}</Text>}
        </View>

        {recent && recent.completed < practiceLimit(recent.id) && <Pressable accessibilityRole='button' onPress={() => navigation.navigate('Activity', { screen: 'DailyPractice', params: { id: recent.id }, initial: false })}
          style={({pressed}) => [styles.danceShortcut, pressed && styles.pressed]}>
          <AppIcon name='replay' size={26} color='#23543A' />
          <Text style={styles.danceText}>{worksheetFor(recent.id)?.title ?? '그림 기억하기'} · 이어서 풀기</Text>
          <AppIcon name='chevron' size={18} color='#23543A' />
        </Pressable>}
        <TodayDateCard />

        <View style={[styles.overview, wide && styles.wideOverview]}>
          <Pressable accessibilityRole="button"
            accessibilityLabel={startingActivity ? '오늘의 인지활동을 고르고 있어요' : '오늘의 인지활동 시작하기'}
            accessibilityState={{ busy: startingActivity, disabled: startingActivity }}
            disabled={startingActivity} onPress={() => setStartingActivity(true)}
            style={({ pressed }) => [styles.feature, wide && styles.wideFeature, pressed && styles.pressed]}>
            <View style={styles.featureCopy}>
              <Text style={styles.featureTitle}>오늘의 인지활동</Text>
              <Text style={styles.featureHint}>그림 · 낱말 · 숫자 놀이</Text>
              <View style={styles.featureAction}>
                <Text style={styles.featureActionText}>{startingActivity ? '활동 고르는 중…' : '활동 시작하기'}</Text>
                <AppIcon name="chevron" color="#223F2C" size={17} />
              </View>
            </View>
            {showArt && <View style={[styles.featureIllustration, tablet && styles.wideIllustration]} aria-hidden>
              <Image source={activityArt} resizeMode="cover" accessible={false} style={styles.illustration} />
            </View>}
          </Pressable>

          <View style={[styles.progressCard, wide && styles.wideProgress]}>
            <View style={[styles.progressRow, wide && styles.wideProgressRow]}>
              <View style={styles.flowerTile} aria-hidden><BrainMascot size={tablet ? 45 : 38} /></View>
              <View style={[styles.progressCopy, wide && styles.wideProgressCopy]}>
                <Text style={styles.progressTitle}>오늘의 뇌청춘</Text>
                <Text style={styles.progressNote}>{progressNote}</Text>
              </View>
              {completed !== null && <Text style={[styles.count, wide && styles.wideCount]}>{completed}/{dailyGoal}</Text>}
            </View>
            <View
              accessibilityRole={completed !== null ? 'progressbar' : undefined}
              accessibilityLabel={completed !== null ? '오늘 완료한 활동' : undefined}
              accessibilityValue={completed !== null ? { min: 0, max: dailyGoal, now: completed } : undefined}
              style={styles.track}>
              {Array.from({ length: dailyGoal }, (_, index) =>
                <View key={index} style={[styles.trackSegment, index < (completed ?? 0) && styles.trackFill]} />)}
            </View>
          </View>
        </View>

        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('DanceAlong')}
          style={({ pressed }) => [styles.danceShortcut, pressed && styles.pressed]}>
          <View style={styles.danceIcon} aria-hidden>
            <AppIcon name="play" size={tablet ? 27 : 23} color="#884929" />
          </View>
          <Text style={styles.danceText}>율동 따라하기</Text>
          <View aria-hidden><AppIcon name="chevron" size={18} color="#4F5A4F" /></View>
        </Pressable>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeading}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>영역별 활동</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Activity', { screen: 'Activities', pop: true })} style={({ pressed }) => [styles.viewAll, pressed && styles.pressed]}>
              <Text style={styles.viewAllText}>전체 보기</Text>
              <AppIcon name="chevron" size={16} color="#23543A" />
            </Pressable>
          </View>
          <View style={styles.grid}>
            {domains.map(domain => {
              const activity = activities.find(item => item.id === domain.id)!;
              return <Pressable key={domain.id} accessibilityRole="button" accessibilityLabel={activity.domain}
                onPress={() => openDomain(domain.id)}
                style={({ pressed }) => [styles.domainCard, { flexBasis: stackCards ? '100%' : wide ? '31%' : '46%' }, pressed && styles.pressed]}>
                <View style={styles.domainTop}>
                  <View style={[styles.iconTile, { backgroundColor: domain.background }]} aria-hidden><ActivityIcon name={domain.id} size={tablet ? 38 : 31} /></View>
                </View>
                <Text style={styles.domainTitle}>{activity.domain}</Text>
                <Text style={styles.domainHint}>{domain.hint}</Text>
              </Pressable>;
            })}
          </View>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F7EF' },
  page: { width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: 18, paddingBottom: 28, gap: 15 },
  header: { gap: 6, paddingHorizontal: 3, paddingBottom: 2 },
  greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  stackedGreetingRow: { flexDirection: 'column', alignItems: 'stretch', gap: 6 },
  greetingCopy: { flex: 1, minWidth: 0, gap: 3 },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 1 },
  date: { color: '#575E4D', fontFamily: fonts.medium, fontSize: 17, lineHeight: 25, flexShrink: 1 },
  greeting: { color: '#193D2C', fontFamily: fonts.bold, fontSize: 34, lineHeight: 47, letterSpacing: -1 },
  wideGreeting: { fontSize: 39, lineHeight: 53 },
  invitation: { color: '#4D594D', fontFamily: fonts.regular, fontSize: 20, lineHeight: 30 },
  listen: { minHeight: 48, paddingVertical: 9, paddingHorizontal: 11, borderRadius: 16, borderWidth: 1, borderColor: '#CFDACB', backgroundColor: '#F1F6EC', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  stackedListen: { alignSelf: 'flex-start' },
  listenText: { color: '#23543A', fontFamily: fonts.bold, fontSize: 17, lineHeight: 27 },
  overview: { gap: 12 },
  wideOverview: { flexDirection: 'row', gap: 20 },
  feature: { minHeight: 167, padding: 16, borderRadius: 24, backgroundColor: '#214C36', flexDirection: 'row', alignItems: 'center', gap: 10 },
  wideFeature: { flex: 2, gap: 15 },
  featureCopy: { flex: 1, minWidth: 0, gap: 4 },
  featureTitle: { color: '#FFFCEF', fontFamily: fonts.bold, fontSize: 27, lineHeight: 38, letterSpacing: -0.6 },
  featureHint: { color: '#E9F1DB', fontFamily: fonts.medium, fontSize: 17, lineHeight: 27 },
  featureAction: { alignSelf: 'flex-start', maxWidth: '100%', minHeight: 44, marginTop: 8, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 13, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F8DF91' },
  featureActionText: { color: '#223F2C', fontFamily: fonts.bold, fontSize: 18, lineHeight: 26, flexShrink: 1 },
  featureIllustration: { width: '34%', height: 118, padding: 4, borderRadius: 20, backgroundColor: '#F3D287', transform: [{ rotate: '3deg' }] },
  wideIllustration: { height: 168, width: '37%', maxWidth: 230 },
  illustration: { width: '100%', height: '100%', borderRadius: 16 },
  progressCard: { borderRadius: 19, padding: 13, gap: 9, backgroundColor: '#E9F0DF', borderWidth: 1, borderColor: '#D5E1CB', justifyContent: 'center' },
  wideProgress: { flex: 1, minWidth: 220 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  wideProgressRow: { flexDirection: 'column', alignItems: 'stretch' },
  flowerTile: { width: 42, height: 42, backgroundColor: '#F8FAEE', borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  progressCopy: { flex: 1, minWidth: 0 },
  wideProgressCopy: { flex: 0 },
  progressTitle: { color: '#234331', fontFamily: fonts.bold, fontSize: 20, lineHeight: 29 },
  progressNote: { color: '#4F5A4F', fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  count: { color: '#1F5236', fontFamily: fonts.bold, fontSize: 22, lineHeight: 31 },
  wideCount: { position: 'absolute', right: 0, top: 6 },
  track: { height: 7, flexDirection: 'row', gap: 5 },
  trackSegment: { height: '100%', flex: 1, borderRadius: 6, backgroundColor: '#C6D8BA' },
  trackFill: { backgroundColor: '#2C6946' },
  section: { gap: 8, paddingTop: 3 },
  sectionHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 8 },
  sectionHeading: { flexShrink: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8 },
  sectionTitle: { color: '#223F2F', fontFamily: fonts.bold, fontSize: 25, lineHeight: 36, letterSpacing: -0.5 },
  viewAll: { minHeight: 46, paddingHorizontal: 2, flexDirection: 'row', alignItems: 'center', gap: 3 },
  viewAllText: { color: '#23543A', fontFamily: fonts.bold, fontSize: 17, lineHeight: 27, textDecorationLine: 'underline' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  domainCard: { flexGrow: 1, minHeight: 117, minWidth: 0, gap: 2, padding: 13, borderRadius: 18, borderColor: '#E0E2D5', borderWidth: 1, backgroundColor: '#FFFDF8' },
  domainTop: { flexDirection: 'row', flexWrap: 'wrap', gap: 3, justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  iconTile: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  domainTitle: { color: '#263F30', fontFamily: fonts.bold, fontSize: 22, lineHeight: 32 },
  domainHint: { color: '#525D52', fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  danceShortcut: { minHeight: 61, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 17, backgroundColor: '#FFFDF8', borderWidth: 1, borderColor: '#DCE3D6' },
  danceIcon: { width: 35, height: 35, borderRadius: 11, backgroundColor: '#F8E7D8', alignItems: 'center', justifyContent: 'center' },
  danceText: { flex: 1, minWidth: 0, color: '#304638', fontFamily: fonts.bold, fontSize: 20, lineHeight: 30 },
  pressed: { opacity: 0.75 },
});

const tabletStyles = {
  page: { maxWidth: 1200, paddingHorizontal: 28, paddingBottom: 36, gap: 21 },
  header: { gap: 10 },
  listen: { minHeight: 58, paddingHorizontal: 16 },
  feature: { minHeight: 230, padding: 22, gap: 16 },
  featureAction: { minHeight: 53, paddingHorizontal: 14 },
  progressCard: { padding: 18, gap: 14 },
  flowerTile: { width: 49, height: 49 },
  progressRow: { gap: 12 },
  track: { height: 9 },
  viewAll: { minHeight: 54 },
  grid: { gap: 14 },
  domainCard: { minHeight: 152, padding: 16, gap: 5 },
  iconTile: { width: 49, height: 49 },
  danceShortcut: { minHeight: 74, paddingHorizontal: 16, gap: 14 },
  danceIcon: { width: 43, height: 43 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
