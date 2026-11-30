import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useResponsiveTextStyles } from '../layout';
import { calendarWeeks, localDateKey, shiftMonth, type activityHistory } from '../data/activityHistory';
import { colors, fonts } from '../theme';
import { ActivityIcon } from './ActivityIcon';
import { AppIcon } from './AppIcon';

const weekdays = ['월', '화', '수', '목', '금', '토', '일'];
const domainColors = {
  attention: '#347A46', language: '#9A5916', spatial: '#7D4199',
  sequence: '#AE462F', reminiscence: '#795548', memory: '#216FA0',
};

type CalendarProps = {
  activeDays: ReadonlySet<string>;
  today: Date;
  month: Date;
  status?: string;
  onChangeMonth: (month: Date) => void;
};

export function ActivityCalendar({ activeDays, today, month, status, onChangeMonth }: CalendarProps) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const weeks = calendarWeeks(month);
  const todayKey = localDateKey(today);
  const monthLabel = `${month.getFullYear()}년 ${month.getMonth() + 1}월`;
  const monthCount = weeks.flat().filter(date => date && activeDays.has(localDateKey(date))).length;
  const isCurrentMonth = month.getTime() >= shiftMonth(today, 0).getTime();

  return <View style={styles.card}>
    <View style={styles.headingRow}>
      <AppIcon name="calendar" size={25} color="#427396" />
      <Text accessibilityRole="header" style={styles.heading}>나의 두뇌 활동 달력</Text>
    </View>
    <Text accessibilityLiveRegion="polite" style={styles.status}>
      {status ?? (monthCount ? `${month.getMonth() + 1}월에는 ${monthCount}일 활동했어요.` : '이 달에 저장한 활동이 없어요.')}
    </Text>
    <View style={styles.monthNav}>
      <Pressable accessibilityRole="button" accessibilityLabel="이전 달" onPress={() => onChangeMonth(shiftMonth(month, -1))} style={({ pressed }) => [styles.monthButton, pressed && styles.pressed]}>
        <AppIcon name="back" size={22} color={colors.ink} />
      </Pressable>
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.month}>{monthLabel}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="다음 달" accessibilityState={{ disabled: isCurrentMonth }} disabled={isCurrentMonth} onPress={() => onChangeMonth(shiftMonth(month, 1))} style={({ pressed }) => [styles.monthButton, isCurrentMonth && styles.disabled, pressed && styles.pressed]}>
        <AppIcon name="chevron" size={22} color={colors.ink} />
      </Pressable>
    </View>
    <View style={styles.calendarRow} importantForAccessibility="no-hide-descendants" aria-hidden>
      {weekdays.map((weekday, index) => <Text key={weekday} style={[styles.dayLabel, index === 5 && styles.saturday, index === 6 && styles.sunday]}>{weekday}</Text>)}
    </View>
    <View style={styles.weeks}>
      {weeks.map((week, row) => <View key={row} style={styles.calendarRow}>
        {week.map((date, column) => {
          if (!date) return <View key={column} style={styles.emptyDay} />;
          const key = localDateKey(date);
          const stamped = activeDays.has(key);
          const isToday = key === todayKey;
          return <View key={column} accessible accessibilityLabel={`${monthLabel} ${date.getDate()}일 ${weekdays[column]}요일${isToday ? ', 오늘' : ''}${stamped ? ', 활동 도장' : ''}`} style={[styles.day, stamped && styles.stamped, isToday && styles.today]}>
            <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.dayNumber, stamped && styles.stampedNumber]}>{date.getDate()}</Text>
            {stamped && <AppIcon name="brain" size={17} color="#B53977" />}
          </View>;
        })}
      </View>)}
    </View>
    <View style={styles.legend}>
      <AppIcon name="brain" size={18} color="#B53977" />
      <Text style={styles.legendText}>활동을 기록한 날</Text>
    </View>
  </View>;
}

type ProgressProps = { domains: ReturnType<typeof activityHistory>['domains']; ready: boolean };

export function ActivityProgress({ domains, ready }: ProgressProps) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const total = domains.reduce((sum, domain) => sum + domain.total, 0);
  const completed = domains.reduce((sum, domain) => sum + domain.completed, 0);

  return <View style={styles.card}>
    <View style={styles.progressHeader}>
      <Text accessibilityRole="header" style={styles.heading}>영역별 완료 현황</Text>
      <Text style={styles.total}>총 {ready ? completed : '–'} / {total}종</Text>
    </View>
    <View style={styles.domainList}>
      {domains.map(domain => {
        const color = domainColors[domain.id];
        const percent = ready && domain.total > 0 ? 100 * domain.completed / domain.total : 0;
        return <View key={domain.id} accessible accessibilityLabel={`${domain.label}, ${domain.total}종 중 ${ready ? `${domain.completed}종 완료` : '완료 현황 확인 중'}`} style={styles.domain}>
          <View style={styles.domainRow}>
            <View style={styles.domainLabel}><ActivityIcon name={domain.id} size={21} /><Text style={styles.domainName}>{domain.label}</Text></View>
            <Text style={[styles.domainCount, { color }]}>{ready ? domain.completed : '–'} / {domain.total}종</Text>
          </View>
          <View style={styles.progressTrack}>
            {percent > 0 && <View style={[styles.progressFill, { width: `${percent}%`, backgroundColor: color }]} />}
          </View>
        </View>;
      })}
    </View>
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { width: '100%', gap: 10, padding: 14, backgroundColor: colors.white, borderRadius: 23, borderWidth: 1.5, borderColor: '#E8DFCD' },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  heading: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: '#28382E' },
  status: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 29, color: colors.ink },
  monthNav: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 4, marginTop: 3 },
  monthButton: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#F4F0E6' },
  month: { flex: 1, fontFamily: fonts.bold, fontSize: 20, lineHeight: 31, color: colors.ink, textAlign: 'center' },
  pressed: { opacity: 0.72 },
  disabled: { opacity: 0.33 },
  calendarRow: { flexDirection: 'row', gap: 3 },
  dayLabel: { flex: 1, textAlign: 'center', fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, color: '#615B4C' },
  saturday: { color: '#2C6587' },
  sunday: { color: '#9C4B43' },
  weeks: { gap: 4 },
  emptyDay: { flex: 1, borderWidth: 1.5, borderColor: 'transparent' },
  day: { flex: 1, minHeight: 50, gap: 1, paddingVertical: 3, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, borderColor: '#EEE8DB', borderRadius: 11, backgroundColor: '#F9F7F1' },
  stamped: { backgroundColor: '#FDEAF4', borderColor: '#F0C9DF' },
  today: { borderColor: '#527652' },
  dayNumber: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 22, color: '#423C31', includeFontPadding: false },
  stampedNumber: { color: '#822458' },
  legend: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 5 },
  legendText: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: colors.body },
  progressHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 8 },
  total: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 27, color: '#5C684E' },
  domainList: { gap: 12 },
  domain: { gap: 5 },
  domainRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 4 },
  domainLabel: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  domainName: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27, color: '#28382E' },
  domainCount: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27 },
  progressTrack: { height: 10, borderRadius: 5, backgroundColor: '#E9E7DE', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 5 },
});

const tabletStyles = {
  card: { padding: 20, gap: 12 },
  monthButton: { width: 56, minHeight: 56 },
  calendarRow: { gap: 5 },
  weeks: { gap: 5 },
  day: { minHeight: 60 },
  domainList: { gap: 16 },
  progressTrack: { height: 13 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
