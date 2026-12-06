import { useCallback, useState } from 'react';
import { useAppLayout, useResponsiveTextStyles } from '../layout';
import { StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { DetailLayout } from '../components/DetailLayout';
import { ActivityFamilyShare } from '../components/ActivityFamilyShare';
import { ActivityCalendar, ActivityProgress } from '../components/HistoryOverview';
import { PrimaryButton } from '../components/PrimaryButton';
import { returnToWelcome } from '../navigation/returnToWelcome';
import { ServiceNotice } from '../components/ServiceNotice';
import { activityRecordDetail, activityRecordQuestion, activityRecordTitle, latestActivityAttempts, shiftMonth } from '../data/activityHistory';
import type { MainTabScreenProps } from '../navigation/types';
import { useActivityHistory } from '../services/useActivityHistory';
import { colors, fonts } from '../theme';

const recordBatchSize = 10;

export function HistoryScreen({ navigation }: MainTabScreenProps<'History'>) {
  const { width, fontScale } = useAppLayout(true);
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const sideBySide = width >= 860 && fontScale <= 1.25;
  const shareBesideRecord = width >= 700 && fontScale <= 1.25;
  const { ownerId, history, attempts, activeDays, domains, completedActivities, retry, syncPending } = useActivityHistory();
  const [today, setToday] = useState(() => new Date());
  const [selectedMonth, setSelectedMonth] = useState<Date | null>(null);
  const [recordLimit, setRecordLimit] = useState(recordBatchSize);
  const thisMonth = shiftMonth(today, 0);
  const month = selectedMonth ?? thisMonth;
  const recordAttempts = latestActivityAttempts(attempts);
  const haveRecords = recordAttempts.length > 0;

  useFocusEffect(useCallback(() => {
    setToday(new Date());
  }, []));

  return <DetailLayout title="내 기록" badge="" drawingGestures={false}>
    <View style={styles.sections}>
      {ownerId && <PrimaryButton
        title={haveRecords || (history && !history.error) ? `완료한 활동 보기 · ${completedActivities.length}개` : '완료한 활동 보기'}
        onPress={() => navigation.navigate('CompletedActivities')} />}
      <View style={sideBySide ? styles.overviewRow : styles.overviewStack}>
        <View style={sideBySide && styles.overviewColumn}>
          <ActivityCalendar
            activeDays={activeDays}
            today={today}
            month={month}
            onChangeMonth={date => setSelectedMonth(date.getTime() === thisMonth.getTime() ? null : date)}
            status={!ownerId ? '로그인하고 활동을 기록하면 도장을 받아요.' : !history ? '기록을 불러오고 있어요.' : history.error ? '활동 기록을 불러오지 못했어요.' : undefined}
          />
        </View>
        <View style={sideBySide && styles.overviewColumn}>
          <ActivityProgress domains={domains} ready={!ownerId || haveRecords || (!!history && !history.error)} />
        </View>
      </View>
      <View style={styles.history}>
        <Text accessibilityRole="header" style={styles.heading}>활동 내역</Text>
        {syncPending && <Text accessibilityLiveRegion="polite" style={styles.note}>이 기기에 저장한 일부 기록을 서버로 보내는 중이에요.</Text>}
        {!ownerId ? <>
          <Text style={styles.note}>로그인하면 저장한 활동 기록을 볼 수 있어요.</Text>
          <PrimaryButton title="로그인하러 가기" onPress={() => returnToWelcome(navigation)} />
        </> : haveRecords ? <>
          {recordAttempts.slice(0, recordLimit).map(attempt => {
            const title = activityRecordTitle(attempt);
            return <View key={attempt.id} style={[styles.record, shareBesideRecord && styles.recordRow]}>
              <View style={styles.recordCopy}>
                <Text style={styles.recordTitle}>{title}</Text>
                <Text style={styles.note} numberOfLines={attempt.scored ? undefined : 4}>{activityRecordDetail(attempt)}</Text>
                <Text style={styles.date}>{new Date(attempt.createdAt).toLocaleString('ko-KR')}</Text>
              </View>
              <ActivityFamilyShare activityTitle={title} question={activityRecordQuestion(attempt)}
                onSettings={() => navigation.navigate('FamilySharing')} record={{
                createdAt: attempt.createdAt,
                detail: activityRecordDetail(attempt, { includeReflection: false }),
              }} />
            </View>;
          })}
          {recordAttempts.length > recordLimit && <PrimaryButton title="이전 기록 더 보기" onPress={() => setRecordLimit(limit => limit + recordBatchSize)} />}
        </> : !history ? <Text style={styles.note}>기록을 불러오고 있어요.</Text>
          : !history.error && <Text style={styles.note}>아직 저장한 기록이 없어요.</Text>}
        {!!history?.error && <>
          <ServiceNotice message={history.error} />
          <PrimaryButton title="다시 불러오기" onPress={retry} />
        </>}
      </View>
    </View>
  </DetailLayout>;
}

const baseStyles = StyleSheet.create({
  sections: { gap: 16, marginTop: 14 },
  overviewRow: { flexDirection: 'row', alignItems: 'stretch', gap: 20 },
  overviewStack: { gap: 16 },
  overviewColumn: { flex: 1, minWidth: 0 },
  history: { gap: 12, padding: 14, borderRadius: 23, borderWidth: 1.5, borderColor: '#E8DFCD', backgroundColor: colors.white },
  heading: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: '#28382E' },
  note: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 29, color: colors.body },
  record: { padding: 14, borderRadius: 15, backgroundColor: '#F9F7F1', gap: 12 },
  recordRow: { flexDirection: 'row', justifyContent: 'space-between' },
  recordCopy: { flexShrink: 1, minWidth: 0, gap: 4 },
  recordTitle: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: colors.ink },
  date: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, color: colors.body },
});

const tabletStyles = {
  sections: { gap: 20, marginTop: 18 },
  overviewStack: { gap: 20 },
  history: { gap: 16, padding: 22 },
  record: { padding: 18 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
