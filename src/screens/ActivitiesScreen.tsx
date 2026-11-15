import { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from '../components/AppIcon';
import { ActivityIcon } from '../components/ActivityIcon';
import { HandPose } from '../components/HandPose';
import { activities, type ActivityId } from '../data/activities';
import { exercises, lessonFor } from '../data/exercises';
import { selectMostRecentActivity } from '../data/recentActivity';
import { rpsColoringRounds } from '../data/rpsColoring';
import { gostopCardGroups } from '../data/gostopScore';
import { worksheetFor, worksheetsFor } from '../data/worksheetCatalog';
import { dataService, type LatestActivity } from '../services/data';
import { useSession } from '../services/session';
import { fonts } from '../theme';
import { useAppLayout } from '../layout';
import type { HomeStackScreenProps } from '../navigation/types';

export function ActivitiesScreen({ navigation }: HomeStackScreenProps<'Activities'>) {
  const session = useSession();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useAppLayout(true);
  const wide = width >= 720 && fontScale <= 1.25;
  const layoutWidth = wide ? width : Math.min(width, 560);
  const contentWidth = layoutWidth - 44;
  const stacked = width < 350 || fontScale > 1.25;
  const gridWidth = wide ? contentWidth * 0.58 - 20 : contentWidth;
  const cardWidth = stacked ? gridWidth : (gridWidth - 14) / 2;
  const [latestRecords, setLatestRecords] = useState<{ ownerId: string; attempts: Partial<Record<ActivityId, LatestActivity>> } | null>(null);
  const [recordState, setRecordState] = useState<'ready' | 'loading' | 'error'>('ready');
  const latestAttempts = latestRecords && session && latestRecords.ownerId === session.user.id ? latestRecords.attempts : {};
  const featureLoading = !!session && (recordState === 'loading' || (recordState === 'ready' && latestRecords?.ownerId !== session.user.id));

  useFocusEffect(useCallback(() => {
    let active = true;
    if (!session) {
      setLatestRecords(null);
      setRecordState('ready');
      return () => { active = false; };
    }
    setRecordState('loading');
    dataService.latestActivityAttempts().then(value => {
      if (active) { setLatestRecords({ ownerId: session.user.id, attempts: value }); setRecordState('ready'); }
    }).catch(() => {
      if (active) setRecordState('error');
    });
    return () => { active = false; };
  }, [session]));

  const latest = recordState === 'ready' && !featureLoading ? selectMostRecentActivity(activities, latestAttempts) : null;
  const recentExercise = latest ? exercises.find(item => item.id === latest.attempt.exerciseId) : undefined;
  const firstHand = !latest || latest.attempt.exerciseId === 'finger-exercise-step1';
  const secondHand = latest?.attempt.exerciseId === 'finger-exercise-step2';
  const rpsColoring = latest?.attempt.exerciseId === 'rps-color-worksheet-5';
  const gostopScore = latest?.attempt.exerciseId === 'gostop-score-worksheet-6';
  const recentWorksheet = worksheetFor(latest?.attempt.exerciseId);
  const featureTitle = recentWorksheet?.title ?? latest?.attempt.title ?? '손가락 운동하기';
  let featureDescription = '양손을 천천히 움직이며 따라 해보세요.';
  if (recordState === 'error') featureDescription = '최근 기록을 불러오지 못했어요. 손가락 운동부터 시작할 수 있어요.';
  else if (secondHand) featureDescription = '왼손과 오른손을 번갈아 움직여 보세요.';
  else if (rpsColoring) featureDescription = '지는 손을 찾아 같은 색으로 칠해 보세요.';
  else if (gostopScore) featureDescription = '모은 화투 패를 보고 점수를 더해 보세요.';
  else if (latest?.attempt.exerciseId === 'shape-connect-worksheet-1') featureDescription = '다른 도형을 피해 같은 모양을 선으로 이어 보세요.';
  else if (latest?.attempt.exerciseId === 'picture-match-v1') featureDescription = '같은 꽃 그림을 천천히 찾아보세요.';
  else if (recentWorksheet) featureDescription = recentWorksheet.instruction;
  else if (latest && !firstHand) featureDescription = recentExercise?.prompt ?? latest.activity.description;
  const featureMeta = featureLoading ? '' : latest ? new Date(latest.attempt.createdAt).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' }) : '20회 × 4세트';

  function openFeatured() {
    const exerciseId = latest?.attempt.exerciseId;
    if (!exerciseId || exerciseId === 'finger-exercise-step1') navigation.navigate('HandExercise');
    else if (exerciseId === 'finger-exercise-step2') navigation.navigate('AlternatingHands');
    else if (exerciseId === 'rps-color-worksheet-5') navigation.navigate('RpsColoring');
    else if (exerciseId === 'gostop-score-worksheet-6') navigation.navigate('GostopScore');
    else if (exerciseId === 'shape-connect-worksheet-1') navigation.navigate('ShapeConnect');
    else if (exerciseId === 'flower-shadow-worksheet-4') navigation.navigate('FlowerShadow');
    else if (exerciseId === 'picture-match-v1') navigation.navigate('PictureMatch');
    else if (worksheetFor(exerciseId)) navigation.navigate('WorksheetPlay', { id: exerciseId });
    else if (latest && recentExercise) navigation.navigate('ActivityPlay', { id: latest.activity.id, startExerciseId: exerciseId });
    else if (latest) navigation.navigate('ActivityDetail', { id: latest.activity.id });
  }

  function cardSubtitle(id: ActivityId) {
    if (recordState === 'loading') return '최근 활동 확인 중…';
    if (recordState === 'error') return '최근 활동을 불러오지 못했어요';
    const recent = latestAttempts[id];
    if (recent) return `최근 · ${worksheetFor(recent.exerciseId)?.title ?? recent.title}`;
    const firstTitle = worksheetsFor(id)[0]?.title ?? lessonFor(id)[0]?.title ?? '활동 시작하기';
    return `1번 · ${firstTitle}`;
  }

  return <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { maxWidth: layoutWidth, paddingTop: Math.max(47, insets.top + 8) }]} showsVerticalScrollIndicator={false}>
    <StatusBar style="dark" />
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="홈으로 돌아가기" onPress={() => navigation.goBack()} style={({ pressed }) => [styles.back, pressed && styles.pressed]}><AppIcon name="back" color="#687055" /></Pressable>
      <Text accessibilityRole="header" style={styles.heading}>인지활동</Text>
    </View>
    <Text style={styles.instruction}>하고 싶은 활동을 골라보세요.</Text>

    <View style={[styles.columns, wide && styles.wideColumns]}>
    <View style={[styles.featureColumn, wide && { width: contentWidth * 0.42 }]}>
    <View style={styles.firstActivity}>
      <View style={styles.featureHeader}>
        <Text style={styles.featureBadge}>{featureLoading ? '최근 활동 확인 중' : latest ? `가장 최근 · ${latest.activity.domain}` : recordState === 'error' ? '기록 확인 실패 · 추천 활동' : '첫 활동 추천'}</Text>
        <Text style={styles.repetitionBadge}>{featureMeta}</Text>
      </View>
      {featureLoading ? <View style={styles.activityPreview}><ActivityIcon name="attention" size={78} /><Text style={styles.previewLabel}>기록 확인 중…</Text></View> : firstHand ? <View style={styles.handDemo}>
        <View style={styles.handItem}><HandPose pose="fist" size={wide ? 58 : 72} /><Text style={styles.handLabel}>주먹을 쥐고</Text></View>
        <Text accessibilityElementsHidden style={styles.handArrow}>→</Text>
        <View style={styles.handItem}><HandPose pose="open" size={wide ? 58 : 72} /><Text style={styles.handLabel}>손을 펴요</Text></View>
        <Text accessibilityElementsHidden style={styles.handArrow}>→</Text>
        <View style={styles.handItem}><HandPose pose="fist" size={wide ? 58 : 72} /><Text style={styles.handLabel}>다시 쥐어요</Text></View>
      </View> : secondHand ? <View style={styles.handDemo}>
        <View style={styles.handItem}><HandPose pose="open" hand="left" size={wide ? 64 : 78} /><Text style={styles.handLabel}>왼손 펴기</Text></View>
        <Text accessibilityElementsHidden style={styles.handArrow}>↔</Text>
        <View style={styles.handItem}><HandPose pose="fist" hand="right" size={wide ? 64 : 78} /><Text style={styles.handLabel}>오른손 쥐기</Text></View>
      </View> : rpsColoring ? <View style={styles.rpsPreview} accessible accessibilityLabel="최근 활동, 초록색 보, 노란색 가위, 빨간색 바위">
        {rpsColoringRounds.map(round => <View key={round.reference} style={styles.rpsPreviewHand}>
          <Image source={round.sample} style={styles.rpsPreviewImage} resizeMode="contain" accessible={false} />
          <Text style={styles.handLabel}>{round.referenceLabel}</Text>
        </View>)}
      </View> : gostopScore ? <View style={styles.gostopPreview} accessible accessibilityLabel="최근 활동, 고스톱 점수 계산하기, 광 패 네 장">
        <Image source={gostopCardGroups[0].image} style={styles.gostopPreviewImage} resizeMode="contain" accessible={false} />
      </View> : latest && <View style={styles.activityPreview}><ActivityIcon name={latest.activity.id} size={94} /><Text style={styles.previewLabel}>{latest.activity.domain}</Text></View>}
      <Text style={styles.featureTitle}>{featureLoading ? '최근 활동을 확인하고 있어요' : featureTitle}</Text>
      <Text style={styles.featureDescription}>{featureLoading ? '잠시만 기다려 주세요.' : featureDescription}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={featureLoading ? '최근 활동 확인 중' : `${featureTitle} ${latest ? '다시 하기' : '시작하기'}`}
        accessibilityHint={featureLoading ? undefined : latest ? '최근에 한 인지활동을 다시 시작합니다' : '첫 손가락 운동을 시작합니다'}
        accessibilityState={{ disabled: featureLoading }} disabled={featureLoading}
        onPress={openFeatured}
        style={({ pressed }) => [styles.start, featureLoading && styles.startDisabled, pressed && styles.pressed]}>
        <Text style={styles.startLabel}>{featureLoading ? '확인 중…' : latest ? '다시 해보기' : '운동 시작하기'}</Text><AppIcon name="chevron" size={20} color="#8C6E2E" />
      </Pressable>
    </View>
    </View>

    <View style={[styles.gridColumn, wide && { width: contentWidth * 0.58 - 20 }]}>
    <Text accessibilityRole="header" style={styles.sectionTitle}>영역별로 활동하기</Text>
    <View style={styles.grid}>
      {activities.map(activity => <Pressable key={activity.id} accessibilityRole="button" accessibilityLabel={`${activity.domain}, ${cardSubtitle(activity.id)}`}
        onPress={() => navigation.navigate('WorksheetLibrary', { id: activity.id })}
        style={({ pressed }) => [styles.card, { width: cardWidth, backgroundColor: activity.background, borderColor: activity.border }, pressed && styles.pressed]}>
        <View style={styles.cardTop}><ActivityIcon name={activity.id} size={32} /><AppIcon name="chevron" size={16} color="#9B9F87" /></View>
        <Text style={styles.cardTitle}>{activity.domain}</Text>
        <Text style={styles.cardSubtitle} numberOfLines={2}>{cardSubtitle(activity.id)}</Text>
      </Pressable>)}
    </View>
    </View>
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  content: { width: '100%', alignSelf: 'center', paddingHorizontal: 22, paddingBottom: 18 },
  columns: { gap: 0 },
  wideColumns: { flexDirection: 'row', gap: 20, alignItems: 'flex-start' },
  featureColumn: { width: '100%' },
  gridColumn: { width: '100%' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  back: { width: 48, minHeight: 48, backgroundColor: '#F8F3E5', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  heading: { flex: 1, fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: '#454D3D', includeFontPadding: false },
  instruction: { marginTop: 10, marginBottom: 16, fontFamily: fonts.regular, fontSize: 17.5, lineHeight: 27, color: '#727660', includeFontPadding: false },
  firstActivity: { marginTop: 4, padding: 18, borderRadius: 24, backgroundColor: '#FFF1C8', borderWidth: 1, borderColor: '#ECD9A3' },
  featureHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  featureBadge: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 13, backgroundColor: '#FFFCED', fontFamily: fonts.bold, fontSize: 15, lineHeight: 22, color: '#80652F', includeFontPadding: false },
  repetitionBadge: { fontFamily: fonts.medium, fontSize: 14.5, lineHeight: 22, color: '#776645', includeFontPadding: false },
  handDemo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 },
  handItem: { flex: 1, alignItems: 'center', gap: 2 },
  handLabel: { fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 19, color: '#625E4F', textAlign: 'center', includeFontPadding: false },
  handArrow: { fontFamily: fonts.bold, fontSize: 19, color: '#9A8D6D' },
  rpsPreview: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 },
  rpsPreviewHand: { flex: 1, alignItems: 'center' },
  rpsPreviewImage: { width: 86, height: 86 },
  gostopPreview: { minHeight: 122, marginTop: 12, borderRadius: 17, backgroundColor: '#FFFAE9', alignItems: 'center', justifyContent: 'center' },
  gostopPreviewImage: { width: 240, height: 112 },
  activityPreview: { minHeight: 110, marginTop: 12, borderRadius: 18, backgroundColor: '#FFFAE9', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 16 },
  previewLabel: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: '#6A704E', includeFontPadding: false },
  featureTitle: { marginTop: 11, fontFamily: fonts.bold, fontSize: 24, lineHeight: 35, color: '#5C4A2B', includeFontPadding: false },
  featureDescription: { marginTop: 1, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: '#776445', includeFontPadding: false },
  start: { minHeight: 52, borderRadius: 17, backgroundColor: '#FFD66B', paddingVertical: 10, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 10 },
  startDisabled: { backgroundColor: '#E8DFC4' },
  startLabel: { flex: 1, marginLeft: 30, textAlign: 'center', fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: '#604D28', includeFontPadding: false },
  sectionTitle: { marginTop: 22, marginBottom: 14, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: '#49533F', includeFontPadding: false },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 12 },
  card: { minHeight: 112, paddingHorizontal: 15, paddingVertical: 10, borderWidth: 1, borderRadius: 19 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 28, color: '#4C5641', includeFontPadding: false },
  cardSubtitle: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: '#72775F', includeFontPadding: false },
  pressed: { opacity: 0.75 },
});
