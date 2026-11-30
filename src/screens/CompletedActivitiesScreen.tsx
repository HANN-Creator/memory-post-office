import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ActivityIcon } from '../components/ActivityIcon';
import { AppIcon } from '../components/AppIcon';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { activities } from '../data/activities';
import { useResponsiveTextStyles } from '../layout';
import type { RootStackParamList } from '../navigation/types';
import { useActivityHistory } from '../services/useActivityHistory';
import { colors, fonts } from '../theme';

const dateLabel = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });

export function CompletedActivitiesScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'CompletedActivities'>) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const { history, completedActivities, retry } = useActivityHistory();
  const ready = completedActivities.length > 0 || (history && !history.error);

  return <DetailLayout title="완료한 활동" badge={ready ? `총 ${completedActivities.length}개 완료` : ''}
    description="최근에 마친 활동부터 볼 수 있어요." drawingGestures={false} onBack={() => navigation.goBack()}>
    {!!history?.error && <>
      <ServiceNotice message={history.error} />
      <PrimaryButton title="다시 불러오기" onPress={retry} style={styles.retry} />
    </>}
    {completedActivities.length ? <View style={styles.list}>
      {completedActivities.map(item => {
        const domain = activities.find(activity => activity.id === item.activityId)!;
        const date = new Date(item.completedAt);
        return <View key={item.id} style={styles.card}>
          <View style={[styles.icon, { backgroundColor: domain.background }]} aria-hidden>
            <ActivityIcon name={item.activityId} size={29} />
          </View>
          <View style={styles.words}>
            <Text style={styles.domain}>{domain.domain}</Text>
            <Text style={styles.activityTitle}>{item.title}</Text>
            <View style={styles.completion}>
              <View style={styles.check}>
                <View aria-hidden><AppIcon name="check" size={17} color="#285F39" /></View>
                <Text style={styles.checkText}>완료</Text>
              </View>
              {Number.isFinite(date.getTime()) && <Text style={styles.note}>{dateLabel.format(date)}</Text>}
            </View>
          </View>
        </View>;
      })}
    </View> : !history ? <Text accessibilityLiveRegion="polite" style={styles.note}>완료한 활동을 불러오고 있어요.</Text>
      : !history.error && <View style={styles.card}>
      <Text style={styles.note}>아직 완료한 활동이 없어요. 활동을 마치고 기록하면 여기에 표시돼요.</Text>
    </View>}
  </DetailLayout>;
}

const baseStyles = StyleSheet.create({
  list: { gap: 12 },
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 15, borderWidth: 1.5, borderColor: '#E8DFCD', borderRadius: 19, backgroundColor: colors.white },
  icon: { width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, minWidth: 0, gap: 3 },
  domain: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 25, color: colors.goldInk },
  activityTitle: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: colors.ink },
  completion: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 8, rowGap: 4, marginTop: 4 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 12, backgroundColor: '#E4F1E6' },
  checkText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#285F39' },
  note: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 28, color: colors.body },
  retry: { marginTop: 14 },
});

const tabletStyles = {
  list: { gap: 16 },
  card: { padding: 20, gap: 16 },
  icon: { width: 54, height: 54 },
};
