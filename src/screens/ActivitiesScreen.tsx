import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from '../components/AppIcon';
import { ActivityIcon } from '../components/ActivityIcon';
import { HandPose } from '../components/HandPose';
import { activities, type ActivityId } from '../data/activities';
import { lessonFor } from '../data/exercises';
import { dataService, type LatestActivity } from '../services/data';
import { useSession } from '../services/session';
import { fonts } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

export function ActivitiesScreen({ navigation }: HomeStackScreenProps<'Activities'>) {
  const session = useSession();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const contentWidth = Math.min(width, 480) - 44;
  const stacked = width < 350 || fontScale > 1.25;
  const [latestAttempts, setLatestAttempts] = useState<Partial<Record<ActivityId, LatestActivity>>>({});
  const [recordState, setRecordState] = useState<'ready' | 'loading' | 'error'>('ready');

  useFocusEffect(useCallback(() => {
    let active = true;
    if (!session) {
      setLatestAttempts({});
      setRecordState('ready');
      return () => { active = false; };
    }
    setRecordState('loading');
    dataService.latestActivityAttempts().then(value => {
      if (active) { setLatestAttempts(value); setRecordState('ready'); }
    }).catch(() => {
      if (active) setRecordState('error');
    });
    return () => { active = false; };
  }, [session]));

  function cardSubtitle(id: ActivityId) {
    if (recordState === 'loading') return '최근 활동 확인 중…';
    if (recordState === 'error') return '최근 활동을 불러오지 못했어요';
    const recent = latestAttempts[id];
    if (recent) return `최근 · ${recent.title}`;
    const firstTitle = id === 'attention' ? '손가락 운동하기' : lessonFor(id)[0]?.title ?? '활동 시작하기';
    return `1번 · ${firstTitle}`;
  }

  return <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: Math.max(47, insets.top + 8) }]} showsVerticalScrollIndicator={false}>
    <StatusBar style="dark" />
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="홈으로 돌아가기" onPress={() => navigation.goBack()} style={({ pressed }) => [styles.back, pressed && styles.pressed]}><AppIcon name="back" color="#687055" /></Pressable>
      <Text accessibilityRole="header" style={styles.heading}>인지활동</Text>
    </View>
    <Text style={styles.instruction}>하고 싶은 활동을 골라보세요.</Text>

    <View style={styles.firstActivity}>
      <View style={styles.featureHeader}>
        <Text style={styles.featureBadge}>오늘의 손 운동 · 1단계</Text>
        <Text style={styles.repetitionBadge}>20회 × 4세트</Text>
      </View>
      <View style={styles.handDemo}>
        <View style={styles.handItem}><HandPose pose="fist" size={72} /><Text style={styles.handLabel}>주먹을 쥐고</Text></View>
        <Text accessibilityElementsHidden style={styles.handArrow}>→</Text>
        <View style={styles.handItem}><HandPose pose="open" size={72} /><Text style={styles.handLabel}>손을 펴요</Text></View>
        <Text accessibilityElementsHidden style={styles.handArrow}>→</Text>
        <View style={styles.handItem}><HandPose pose="fist" size={72} /><Text style={styles.handLabel}>다시 쥐어요</Text></View>
      </View>
      <Text style={styles.featureTitle}>손가락 운동하기</Text>
      <Text style={styles.featureDescription}>양손을 천천히 움직이며 따라 해보세요.</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="손가락 운동 1단계 시작하기"
        accessibilityHint="20회씩 네 세트로 된 손 운동을 시작합니다"
        onPress={() => navigation.navigate('HandExercise')}
        style={({ pressed }) => [styles.start, pressed && styles.pressed]}>
        <Text style={styles.startLabel}>운동 시작하기</Text><AppIcon name="chevron" size={20} color="#8C6E2E" />
      </Pressable>
    </View>

    <Text accessibilityRole="header" style={styles.sectionTitle}>영역별로 활동하기</Text>
    <View style={styles.grid}>
      {activities.map(activity => <Pressable key={activity.id} accessibilityRole="button" accessibilityLabel={`${activity.domain}, ${cardSubtitle(activity.id)}`}
        onPress={() => activity.id === 'attention' ? navigation.navigate(recordState === 'ready' && latestAttempts.attention?.exerciseId === 'picture-match-v1' ? 'PictureMatch' : 'HandExercise') : navigation.navigate('ActivityDetail', { id: activity.id })}
        style={({ pressed }) => [styles.card, { width: stacked ? contentWidth : (contentWidth - 14) / 2, backgroundColor: activity.background, borderColor: activity.border }, pressed && styles.pressed]}>
        <View style={styles.cardTop}><ActivityIcon name={activity.id} size={32} /><AppIcon name="chevron" size={16} color="#9B9F87" /></View>
        <Text style={styles.cardTitle}>{activity.domain}</Text>
        <Text style={styles.cardSubtitle} numberOfLines={2}>{cardSubtitle(activity.id)}</Text>
      </Pressable>)}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  content: { paddingHorizontal: 22, paddingBottom: 18 },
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
  featureTitle: { marginTop: 11, fontFamily: fonts.bold, fontSize: 24, lineHeight: 35, color: '#5C4A2B', includeFontPadding: false },
  featureDescription: { marginTop: 1, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: '#776445', includeFontPadding: false },
  start: { minHeight: 52, borderRadius: 17, backgroundColor: '#FFD66B', paddingVertical: 10, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 10 },
  startLabel: { flex: 1, marginLeft: 30, textAlign: 'center', fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: '#604D28', includeFontPadding: false },
  sectionTitle: { marginTop: 22, marginBottom: 14, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: '#49533F', includeFontPadding: false },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 12 },
  card: { minHeight: 112, paddingHorizontal: 15, paddingVertical: 10, borderWidth: 1, borderRadius: 19 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 28, color: '#4C5641', includeFontPadding: false },
  cardSubtitle: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: '#72775F', includeFontPadding: false },
  pressed: { opacity: 0.75 },
});
