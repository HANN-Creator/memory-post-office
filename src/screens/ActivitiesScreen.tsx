import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from '../components/AppIcon';
import { ActivityIcon } from '../components/ActivityIcon';
import { activities, type ActivityId } from '../data/activities';
import { activityDomainForExercise, activityRecordTitle, worksheetForExercise } from '../data/activityHistory';
import { memoryPracticeId, practiceLimit, worksheetProgressAt } from '../data/practiceSequence';
import { usePracticeProgress } from '../services/practiceProgress';
import { useActivityHistory } from '../services/useActivityHistory';
import { exercises, lessonFor } from '../data/exercises';
import { selectMostRecentActivity } from '../data/recentActivity';
import { worksheetFor, worksheetsFor } from '../data/worksheetCatalog';
import type { LatestActivity } from '../services/data';
import { fonts } from '../theme';
import { useAppLayout, useResponsiveTextStyles } from '../layout';
import { openWorksheet } from '../navigation/openWorksheet';
import type { ActivityStackScreenProps } from '../navigation/types';

export function ActivitiesScreen({ navigation }: ActivityStackScreenProps<'Activities'>) {
  const { ownerId, history, attempts, worksheetProgress } = useActivityHistory();
  const { progress, ready } = usePracticeProgress(ownerId ?? 'local');
  const insets = useSafeAreaInsets();
  const { width, fontScale, tablet } = useAppLayout(true);
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const wide = width >= 840 && fontScale <= 1.25;
  const layoutWidth = Math.min(width, tablet ? 1200 : 560);
  const padding = tablet ? 28 : 22;
  const gap = tablet ? 18 : 14;
  const contentWidth = layoutWidth - padding * 2;
  const featureWidth = wide ? contentWidth * 0.42 : contentWidth;
  const gridWidth = wide ? contentWidth - featureWidth - 22 : contentWidth;
  const columns = width < 350 || fontScale > 1.25 ? 1 : 2;
  const cardWidth = (gridWidth - (columns - 1) * gap) / columns;
  const splitFeature = width >= 710 && !wide && fontScale <= 1.25;
  const previewWidth = (featureWidth - (tablet ? 52 : 38)) * 0.4;
  const availableAttempts = useMemo(() => {
    const byDomain: Partial<Record<ActivityId, LatestActivity>> = {};
    for (const attempt of attempts) {
      const domain = activityDomainForExercise(attempt.exerciseId);
      if (!domain) continue;
      const previous = byDomain[domain];
      if (!previous || Date.parse(attempt.createdAt) > Date.parse(previous.createdAt)) byDomain[domain] = attempt;
    }
    return byDomain;
  }, [attempts]);
  const featureLoading = !ready || (!!ownerId && !history);
  const latest = selectMostRecentActivity(activities, availableAttempts);
  const recentExercise = latest ? exercises.find(item => item.id === latest.attempt.exerciseId) : undefined;
  const newestPractice = progress.recent ? progress.records[progress.recent] : undefined;
  const memoryPractice = newestPractice?.id === memoryPracticeId || (!newestPractice && latest?.activity.id === 'memory');
  const featuredWorksheet = newestPractice ? worksheetFor(newestPractice.id) : latest
    ? worksheetForExercise(latest.attempt.exerciseId) : worksheetsFor('attention')[0];
  const featureTitle = featuredWorksheet?.title ?? (memoryPractice ? '그림 기억하기' : latest ? activityRecordTitle(latest.attempt) : '활동 시작하기');
  const featureDescription = featuredWorksheet?.instruction ?? (memoryPractice ? '처음에 없었던 그림을 찾아보세요.'
    : latest?.attempt.exerciseId === 'picture-match-v1' ? '같은 꽃 그림을 천천히 찾아보세요.'
    : recentExercise?.prompt ?? latest?.activity.description ?? '하고 싶은 활동을 골라보세요.');
  const saved = featuredWorksheet ? worksheetProgressAt(featuredWorksheet.id, progress.records[featuredWorksheet.id], worksheetProgress.get(featuredWorksheet.id)) : undefined;
  const canResume = saved?.originalDone || !!saved?.practiceDone ||
    (memoryPractice && newestPractice && newestPractice.completed < practiceLimit(newestPractice.id));
  const featureAction = canResume ? '이어서 풀기'
    : newestPractice || latest ? '다시 해보기' : '활동 시작하기';
  const previewDomain = newestPractice?.domain ?? latest?.activity.id ?? 'attention';
  const previewLabel = activities.find(activity => activity.id === previewDomain)?.domain;
  const activityDate = !newestPractice && !featureLoading && latest
    ? new Date(latest.attempt.createdAt).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' })
    : null;

  function openFeatured() {
    if (featuredWorksheet) openWorksheet(navigation, featuredWorksheet.id, saved);
    else if (memoryPractice) navigation.navigate('DailyPractice', { id: memoryPracticeId });
    else if (latest?.attempt.exerciseId === 'picture-match-v1') navigation.navigate('PictureMatch');
    else if (latest && recentExercise) navigation.navigate('ActivityPlay', { id: latest.activity.id, startExerciseId: recentExercise.id });
    else if (latest) navigation.navigate('WorksheetLibrary', { id: latest.activity.id });
  }

  function cardSubtitle(id: ActivityId) {
    const practice = Object.values(progress.records).filter(item => item.domain === id && item.completed < practiceLimit(item.id)).sort((a,b)=> b.lastDay.localeCompare(a.lastDay))[0];
    if (practice) return `최근 · ${worksheetFor(practice.id)?.title ?? '그림 기억하기'}`;
    if (featureLoading) return '최근 활동 확인 중…';
    if (history?.error) return '최근 활동을 불러오지 못했어요';
    const recent = availableAttempts[id];
    if (recent) return `최근 · ${activityRecordTitle(recent)}`;
    const firstWorksheet = worksheetsFor(id)[0];
    if (firstWorksheet) return firstWorksheet.title;
    return `추천 · ${lessonFor(id)[0]?.title ?? '활동 시작하기'}`;
  }

  return <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { maxWidth: layoutWidth, paddingHorizontal: padding, paddingTop: Math.max(tablet ? 32 : 47, insets.top + 8) }]} showsVerticalScrollIndicator={false}>
    <StatusBar style="dark" />
    <Text accessibilityRole="header" style={styles.heading}>인지활동</Text>
    <Text style={styles.instruction}>하고 싶은 활동을 골라보세요.</Text>

    <View style={[styles.columns, wide && styles.wideColumns]}>
    <View style={[styles.featureColumn, wide && { width: featureWidth }]}>
    <View style={styles.firstActivity}>
      <View style={styles.featureHeader}>
        <Text style={styles.featureBadge}>{featureLoading ? '최근 활동 확인 중' : newestPractice || latest ? `가장 최근 · ${previewLabel}` : history?.error ? '기록 확인 실패 · 추천 활동' : '첫 활동 추천'}</Text>
        {activityDate && <Text style={styles.activityDate}>{activityDate}</Text>}
      </View>
      <View style={splitFeature && styles.splitFeature}>
        <View style={splitFeature && { width: previewWidth }}>
          <View style={styles.activityPreview}><ActivityIcon name={previewDomain} size={tablet ? 76 : 54} />
            <Text style={styles.previewLabel}>{previewLabel}</Text></View>
        </View>
        <View style={splitFeature && styles.splitFeatureCopy}>
          <Text style={styles.featureTitle}>{featureLoading ? '최근 활동을 확인하고 있어요' : featureTitle}</Text>
          <Text style={styles.featureDescription}>{featureLoading ? '잠시만 기다려 주세요.' : featureDescription}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={featureLoading ? '최근 활동 확인 중' : `${featureTitle} ${featureAction}`}
            accessibilityState={{ disabled: featureLoading }} disabled={featureLoading}
            onPress={openFeatured}
            style={({ pressed }) => [styles.start, featureLoading && styles.startDisabled, pressed && styles.pressed]}>
            <Text style={styles.startLabel}>{featureLoading ? '확인 중…' : featureAction}</Text><AppIcon name="chevron" size={20} color="#8C6E2E" />
          </Pressable>
        </View>
      </View>
    </View>
    </View>

    <View style={[styles.gridColumn, wide && { width: gridWidth }]}>
    <Text accessibilityRole="header" style={styles.sectionTitle}>영역별로 활동하기</Text>
    <View style={styles.grid}>
      {activities.map(activity => <Pressable key={activity.id} accessibilityRole="button" accessibilityLabel={`${activity.domain}, ${cardSubtitle(activity.id)}`}
        onPress={() => navigation.navigate('WorksheetLibrary', { id: activity.id })}
        style={({ pressed }) => [styles.card, { width: cardWidth, backgroundColor: activity.background, borderColor: activity.border }, pressed && styles.pressed]}>
        <View style={styles.cardTop}><ActivityIcon name={activity.id} size={tablet ? 40 : 32} /><AppIcon name="chevron" size={16} color="#9B9F87" /></View>
        <Text style={styles.cardTitle}>{activity.domain}</Text>
        <Text style={styles.cardSubtitle}>{cardSubtitle(activity.id)}</Text>
      </Pressable>)}
    </View>
    </View>
    </View>
  </ScrollView>;
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  content: { width: '100%', alignSelf: 'center', paddingHorizontal: 22, paddingBottom: 18 },
  columns: { gap: 0 },
  wideColumns: { flexDirection: 'row', gap: 22, alignItems: 'flex-start' },
  featureColumn: { width: '100%' },
  gridColumn: { width: '100%' },
  heading: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 42, color: '#454D3D', includeFontPadding: false },
  instruction: { marginTop: 10, marginBottom: 16, fontFamily: fonts.regular, fontSize: 20, lineHeight: 31, color: '#727660', includeFontPadding: false },
  firstActivity: { marginTop: 4, padding: 18, borderRadius: 24, backgroundColor: '#FFF1C8', borderWidth: 1, borderColor: '#ECD9A3' },
  featureHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  splitFeature: { flexDirection: 'row', alignItems: 'center', gap: 22 },
  splitFeatureCopy: { flex: 1, minWidth: 0 },
  featureBadge: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 13, backgroundColor: '#FFFCED', fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: '#80652F', includeFontPadding: false },
  activityDate: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 26, color: '#776645', includeFontPadding: false },
  handDemo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  handItem: { flex: 1, alignItems: 'center', gap: 2 },
  handLabel: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 23, color: '#625E4F', textAlign: 'center', includeFontPadding: false },
  handArrow: { fontFamily: fonts.bold, fontSize: 19, color: '#9A8D6D' },
  rpsPreview: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 },
  rpsPreviewHand: { flex: 1, alignItems: 'center' },
  rpsPreviewImage: { width: 86, height: 86 },
  gostopPreview: { minHeight: 122, marginTop: 12, borderRadius: 17, backgroundColor: '#FFFAE9', alignItems: 'center', justifyContent: 'center' },
  gostopPreviewImage: { width: 240, height: 112 },
  activityPreview: { minHeight: 110, marginTop: 12, borderRadius: 18, backgroundColor: '#FFFAE9', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 16 },
  previewLabel: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 23, lineHeight: 35, color: '#6A704E', includeFontPadding: false },
  featureTitle: { marginTop: 11, fontFamily: fonts.bold, fontSize: 26, lineHeight: 38, color: '#5C4A2B', includeFontPadding: false },
  featureDescription: { marginTop: 1, fontFamily: fonts.regular, fontSize: 18, lineHeight: 28, color: '#776445', includeFontPadding: false },
  start: { minHeight: 52, borderRadius: 17, backgroundColor: '#FFD66B', paddingVertical: 10, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 10 },
  startDisabled: { backgroundColor: '#E8DFC4' },
  startLabel: { flex: 1, marginLeft: 30, textAlign: 'center', fontFamily: fonts.bold, fontSize: 23, lineHeight: 35, color: '#604D28', includeFontPadding: false },
  sectionTitle: { marginTop: 22, marginBottom: 14, fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: '#49533F', includeFontPadding: false },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 12 },
  card: { minHeight: 112, paddingHorizontal: 15, paddingVertical: 10, borderWidth: 1, borderRadius: 19 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 31, color: '#4C5641', includeFontPadding: false },
  cardSubtitle: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 25, color: '#72775F', includeFontPadding: false },
  pressed: { opacity: 0.75 },
});

const tabletStyles = {
  content: { paddingBottom: 32 },
  firstActivity: { padding: 25 },
  start: { minHeight: 64, marginTop: 8 },
  startLabel: { marginLeft: 20 },
  grid: { columnGap: 18, rowGap: 16 },
  card: { minHeight: 144, paddingHorizontal: 18, paddingVertical: 14 },
  cardTop: { marginBottom: 3 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
