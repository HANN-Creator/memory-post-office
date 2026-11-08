import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from '../components/AppIcon';
import { ActivityIcon } from '../components/ActivityIcon';
import { activities } from '../data/activities';
import { worksheets } from '../data/worksheets';
import { fonts } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

export function ActivitiesScreen({ navigation }: HomeStackScreenProps<'Activities'>) {
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const contentWidth = Math.min(width, 480) - 44;
  const stacked = width < 350 || fontScale > 1.25;
  const illustration = require('../../assets/images/activities-banner.png');

  return <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: Math.max(47, insets.top + 8) }]} showsVerticalScrollIndicator={false}>
    <StatusBar style="dark" />
    <View style={styles.header}>
      <Pressable accessibilityRole="button" accessibilityLabel="홈으로 돌아가기" onPress={() => navigation.goBack()} style={({ pressed }) => [styles.back, pressed && styles.pressed]}><AppIcon name="back" color="#687055" /></Pressable>
      <Text accessibilityRole="header" style={styles.heading}>인지활동</Text>
    </View>
    <Text style={styles.instruction}>하고 싶은 활동을 골라보세요.</Text>

    <View style={styles.recommendation}>
      {stacked ? <Image source={illustration} accessible={false} style={[styles.stackedArt, { height: contentWidth * 832 / 1536 }]} /> : <Image source={illustration} accessible={false} resizeMode="stretch" style={styles.artwork} />}
      <View style={styles.recommendationContent}>
        <View style={[styles.copy, !stacked && { width: '66%', minHeight: 111 }]}>
          <Text style={styles.badge}>오늘의 추천</Text>
          <Text style={styles.recommendationTitle}>같은 그림 찾기</Text>
          <Text style={styles.recommendationDescription}>꽃 그림을 찾아볼까요?</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="같은 그림 찾기 시작하기" accessibilityHint="꽃 그림을 고르는 예시 활동을 시작합니다" onPress={() => navigation.navigate('PictureMatch')}
          style={({ pressed }) => [styles.start, pressed && styles.pressed]}>
          <Text style={styles.startLabel}>시작하기</Text><AppIcon name="chevron" size={20} color="#8C6E2E" />
        </Pressable>
      </View>
    </View>

    <Pressable accessibilityRole="button" accessibilityLabel={`원본 인지 학습지 ${worksheets.length}장 보기`}
      accessibilityHint="인지 영역을 고르고 큰 학습지 그림을 볼 수 있어요"
      onPress={() => navigation.navigate('WorksheetLibrary')}
      style={({ pressed }) => [styles.worksheetCard, pressed && styles.pressed]}>
      <View style={styles.worksheetIcon}><AppIcon name="book" size={30} color="#83682D" /></View>
      <View style={styles.worksheetCopy}>
        <Text style={styles.worksheetBadge}>새로 추가했어요</Text>
        <Text style={styles.worksheetTitle}>원본 인지 학습지 {worksheets.length}장</Text>
        <Text style={styles.worksheetDescription}>여섯 가지 영역에서 골라 천천히 해봐요.</Text>
      </View>
      <AppIcon name="chevron" size={22} color="#83682D" />
    </Pressable>

    <Text accessibilityRole="header" style={styles.sectionTitle}>다른 활동도 해볼까요?</Text>
    <View style={styles.grid}>
      {activities.map(activity => <Pressable key={activity.id} accessibilityRole="button" accessibilityLabel={`${activity.title}, ${activity.domain}`}
        onPress={() => activity.id === 'attention' ? navigation.navigate('PictureMatch') : navigation.navigate('ActivityDetail', { id: activity.id })}
        style={({ pressed }) => [styles.card, { width: stacked ? contentWidth : (contentWidth - 14) / 2, backgroundColor: activity.background, borderColor: activity.border }, pressed && styles.pressed]}>
        <View style={styles.cardTop}><ActivityIcon name={activity.id} size={32} /><AppIcon name="chevron" size={16} color="#9B9F87" /></View>
        <Text style={styles.cardTitle}>{activity.title}</Text>
        <Text style={styles.domain}>{activity.domain}</Text>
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
  recommendation: { borderRadius: 24, overflow: 'hidden', backgroundColor: '#FFF0C5' },
  worksheetCard: { marginTop: 18, paddingHorizontal: 16, paddingVertical: 17, borderRadius: 22, backgroundColor: '#F8F2DF', borderWidth: 1, borderColor: '#E9DCA9', flexDirection: 'row', alignItems: 'center', gap: 13 },
  worksheetIcon: { width: 52, height: 52, borderRadius: 18, backgroundColor: '#FFE8A7', alignItems: 'center', justifyContent: 'center' },
  worksheetCopy: { flex: 1 },
  worksheetBadge: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 21, color: '#846A36', includeFontPadding: false },
  worksheetTitle: { marginTop: 3, fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#4C5641', includeFontPadding: false },
  worksheetDescription: { marginTop: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: '#727660', includeFontPadding: false },
  artwork: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  stackedArt: { width: '100%' },
  recommendationContent: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 17 },
  copy: { paddingBottom: 12 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 2, borderRadius: 13, backgroundColor: '#FFFCED', fontFamily: fonts.bold, fontSize: 14.5, lineHeight: 22, color: '#8A6C32', includeFontPadding: false },
  recommendationTitle: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: '#5C4A2B', marginTop: 7, includeFontPadding: false },
  recommendationDescription: { fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 24, color: '#776445', marginTop: 2, includeFontPadding: false },
  start: { minHeight: 52, borderRadius: 17, backgroundColor: '#FFD66B', paddingVertical: 10, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 10 },
  startLabel: { flex: 1, marginLeft: 30, textAlign: 'center', fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: '#604D28', includeFontPadding: false },
  sectionTitle: { marginTop: 18, marginBottom: 14, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: '#49533F', includeFontPadding: false },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 12 },
  card: { minHeight: 100, paddingHorizontal: 15, paddingVertical: 8, borderWidth: 1, borderRadius: 19 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 28, color: '#4C5641', includeFontPadding: false },
  domain: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: '#72775F', includeFontPadding: false },
  pressed: { opacity: 0.75 },
});
