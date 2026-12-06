import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { AppIcon } from '../components/AppIcon';
import { ActivityIcon } from '../components/ActivityIcon';
import { PrimaryButton } from '../components/PrimaryButton';
import { memoryPracticeId, practiceCount, practiceOffset, worksheetProgressAt } from '../data/practiceSequence';
import { usePracticeProgress } from '../services/practiceProgress';
import { activities } from '../data/activities';
import { worksheetsFor } from '../data/worksheetCatalog';
import { koreanWordWrap, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import type { ActivityStackScreenProps } from '../navigation/types';
import { openWorksheet, worksheetDestination } from '../navigation/openWorksheet';
import { useActivityHistory } from '../services/useActivityHistory';

export function WorksheetLibraryScreen({ navigation, route }: ActivityStackScreenProps<'WorksheetLibrary'>) {
  const { contentWidth, fontScale, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const grid = contentWidth >= 810 && fontScale <= 1.25;
  const compactPreview = contentWidth < 310 || fontScale > 1.3;
  const previewSize = compactPreview ? 35 : tablet ? 56 : 47;
  const { ownerId, history, completedActivities, worksheetProgress } = useActivityHistory();
  const { progress, ready } = usePracticeProgress(ownerId ?? 'local');
  // Server history can be slow or unavailable; local progress is enough to open a worksheet.
  const loading = !ready;
  const activity = activities.find(item => item.id === route.params.id);
  const lessons = worksheetsFor(route.params.id);
  const completedInDomain = new Set(completedActivities.filter(item => item.activityId === route.params.id).map(item => item.id));
  if (!activity) return <DetailLayout title="활동을 찾을 수 없어요" onBack={() => navigation.goBack()}><Text style={styles.empty}>인지활동 목록에서 다시 골라주세요.</Text></DetailLayout>;
  if (activity.id === 'memory') {
    const saved = worksheetProgressAt(memoryPracticeId, progress.records[memoryPracticeId], worksheetProgress.get(memoryPracticeId));
    const done = saved.practiceDone;
    return <DetailLayout title='기억력' badge='' description='그림을 기억하고 처음에 없었던 그림을 찾아보세요.' onBack={navigation.goBack}>
      <PrimaryButton title={done >= practiceCount ? '그림 기억하기 다시 보기' : done > 0 ? '그림 기억하기 이어 풀기' : '그림 기억하기 시작하기'}
        disabled={loading} onPress={() => navigation.navigate('DailyPractice', worksheetDestination(memoryPracticeId, saved).params)} />
    </DetailLayout>;
  }
  return <DetailLayout title={activity.domain} badge={`활동 ${lessons.length}개`} description="하고 싶은 활동을 골라보세요." onBack={() => navigation.goBack()}>
    <View style={[styles.summary, { backgroundColor: activity.background, borderColor: activity.border }]}>
      <Text style={styles.summaryTitle}>{activity.domain} 활동</Text>
      <Text style={styles.summaryText}>답을 틀려도 괜찮아요. 천천히 보고, 편한 속도로 풀어보세요.</Text>
      {!!ownerId && <Text accessibilityLiveRegion="polite" style={styles.completedCount}>
        {!history ? '완료한 활동을 확인하고 있어요.' : history.error ? '완료 기록을 불러오지 못했어요.' : `완료 ${lessons.filter(worksheet => completedInDomain.has(worksheet.id)).length} / ${lessons.length}개`}
      </Text>}
    </View>
    <View style={[styles.list, grid && styles.grid]}>
      {lessons.map(worksheet => {
        const saved = worksheetProgressAt(worksheet.id, progress.records[worksheet.id], worksheetProgress.get(worksheet.id));
        const lastCompleted = saved.originalDone || saved.practiceDone > 0 ? saved.practiceDone + practiceOffset(worksheet.id) : 0;
        const complete = lastCompleted === practiceCount;
        const progressLabel = lastCompleted > 0 ? `${lastCompleted}번까지 완료` : '';
        const status = complete ? progressLabel : '이어서 풀기';
        const progressAccessibility = complete ? progressLabel : `${progressLabel}, ${status}`;
        return <Pressable key={worksheet.id} accessibilityRole="button" accessibilityLabel={`${worksheet.title}${progressLabel ? `, ${progressAccessibility}` : ''}, ${worksheet.instruction}`}
        accessibilityState={{ disabled: loading }} disabled={loading}
        onPress={() => openWorksheet(navigation, worksheet.id, saved)} style={({ pressed }) => [styles.card, grid && styles.gridCard, { borderColor: activity.border }, pressed && styles.pressed]}>
        <View style={[styles.preview, grid && styles.gridPreview, compactPreview && styles.compactPreview, { backgroundColor: activity.background }]} aria-hidden><ActivityIcon name={activity.id} size={previewSize} /></View>
        <View style={styles.words}>
          <View style={styles.cardHeader}>
            <Text lineBreakStrategyIOS="hangul-word" textBreakStrategy="balanced" style={[styles.title, koreanWordWrap]}>{worksheet.title}</Text>
            <View style={styles.arrow} aria-hidden><AppIcon name="chevron" size={23} color="#3F5541" /></View>
          </View>
          <Text lineBreakStrategyIOS="hangul-word" textBreakStrategy="balanced" style={[styles.instruction, koreanWordWrap]}>{worksheet.instruction}</Text>
          {!!progressLabel && <View style={styles.cardFoot}>
            <View style={styles.completed}>
              <View aria-hidden><AppIcon name={complete ? 'check' : 'replay'} size={17} color="#285F39" /></View>
              <Text style={styles.completedLabel}>{status}</Text>
            </View>
            {!complete && <Text style={styles.progressLabel}>{progressLabel}</Text>}
          </View>}
        </View>
      </Pressable>;
      })}
    </View>
  </DetailLayout>;
}

const baseStyles = StyleSheet.create({
  summary: { padding: 18, borderRadius: 21, borderWidth: 1, marginBottom: 18 },
  summaryTitle: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  summaryText: { marginTop: 4, fontFamily: fonts.regular, fontSize: 18, lineHeight: 28, color: colors.body, includeFontPadding: false },
  completedCount: { marginTop: 6, fontFamily: fonts.bold, fontSize: 18, lineHeight: 28, color: '#285F39' },
  list: { width: '100%', rowGap: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  gridCard: { width: '49%' },
  card: { width: '100%', minHeight: 178, flexDirection: 'row', overflow: 'hidden', borderRadius: 22, borderWidth: 2, backgroundColor: '#FFFFFF' },
  preview: { width: 76, alignItems: 'center', justifyContent: 'center' },
  gridPreview: { width: 80 },
  compactPreview: { width: 54 },
  words: { flex: 1, minWidth: 0, paddingHorizontal: 15, paddingVertical: 14 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  arrow: { width: 35, height: 35, borderRadius: 18, backgroundColor: '#ECF1E8', alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 28, lineHeight: 38, color: '#2F4032', includeFontPadding: false },
  instruction: { marginTop: 5, fontFamily: fonts.regular, fontSize: 21, lineHeight: 31, color: '#434F43', includeFontPadding: false },
  cardFoot: { marginTop: 6, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 10, rowGap: 5 },
  completed: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 2, borderRadius: 12, backgroundColor: '#E4F1E6' },
  completedLabel: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: '#285F39' },
  progressLabel: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 26, color: '#285F39', flexShrink: 1 },
  mode: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 19, lineHeight: 28, color: '#4A6445', includeFontPadding: false },
  pressed: { backgroundColor: '#F4F7EF' },
  empty: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 31, color: colors.body },
});

const tabletStyles = {
  summary: { padding: 22, marginBottom: 20 },
  list: { rowGap: 20 },
  card: { minHeight: 202 },
  preview: { width: 96 },
  words: { paddingHorizontal: 18, paddingVertical: 16 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
