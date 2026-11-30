import { useResponsiveTextStyles } from '../layout';
import { StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { ActivityIcon } from '../components/ActivityIcon';
import { PrimaryButton } from '../components/PrimaryButton';
import { activities } from '../data/activities';
import { activityInstructions, lessonFor } from '../data/exercises';
import { colors, fonts } from '../theme';
import type { ActivityStackScreenProps } from '../navigation/types';

export function ActivityDetailScreen({ navigation, route }: ActivityStackScreenProps<'ActivityDetail'>) {
  const styles = useResponsiveTextStyles(baseStyles);
  const activity = activities.find(item => item.id === route.params.id);
  if (!activity) return <DetailLayout title="활동을 찾을 수 없어요" onBack={() => navigation.goBack()}><PrimaryButton title="활동 선택으로" onPress={() => navigation.popTo('Activities')} /></DetailLayout>;
  return <DetailLayout title={activity.title} badge="오늘의 작은 활동" description={activity.description} onBack={() => navigation.goBack()}>
    <View style={[styles.summary, { backgroundColor: activity.background, borderColor: activity.border }]}>
      <ActivityIcon name={activity.id} size={100} /><Text style={styles.domain}>{activity.id === 'reminiscence' ? '한 편의 이야기를 남겨요' : `${lessonFor(activity.id).length || 1}개의 작은 문제`}</Text><Text style={styles.soft}>시간 제한 없이, 나의 속도로 해요.</Text>
    </View>
    <Text style={styles.noticeTitle}>이렇게 해보세요</Text>
    {activityInstructions[activity.id].map((line, i) => <View key={line} style={styles.step}><Text style={styles.number}>{i + 1}</Text><Text style={styles.line}>{line}</Text></View>)}
    <PrimaryButton title="학습지 목록 보기" onPress={() => navigation.navigate('WorksheetLibrary', { id: activity.id })} style={{ marginTop: 24 }} />
  </DetailLayout>;
}

const baseStyles = StyleSheet.create({
  summary: { alignItems: 'center', padding: 30, borderRadius: 24, borderWidth: 1, gap: 18 },
  domain: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 37, color: colors.ink },
  noticeTitle: { marginTop: 26, marginBottom: 18, fontFamily: fonts.bold, fontSize: 24, lineHeight: 37, color: colors.ink },
  soft: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 29, color: colors.body },
  step: { flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 14 },
  number: { width: 32, height: 32, textAlign: 'center', lineHeight: 32, borderRadius: 16, backgroundColor: '#F5E8BD', fontFamily: fonts.bold, fontSize: 17, color: colors.goldInk },
  line: { flex: 1, fontFamily: fonts.regular, fontSize: 20, lineHeight: 32, color: colors.ink },
  notice: { marginTop: 10, marginBottom: 26, fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: colors.body },
});
