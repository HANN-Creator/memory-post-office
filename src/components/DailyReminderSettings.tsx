import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { cancelDailyReminder, savedDailyReminder, scheduleDailyReminder, type ReminderSetting } from '../services/dailyReminder';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';

const times = [9, 13, 18] as const;
const timeLabel = (hour: number) => `${hour < 12 ? '오전' : '오후'} ${hour % 12 || 12}시`;

export function DailyReminderSettings() {
  const styles = useResponsiveTextStyles(sheet);
  const [setting, setSetting] = useState<ReminderSetting | null>(null);
  const [hour, setHour] = useState<number>(9);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    void savedDailyReminder().then(value => {
      setSetting(value);
      if (value) setHour(value.hour);
    });
  }, []);

  async function toggle() {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      if (setting) {
        await cancelDailyReminder();
        setSetting(null);
        setMessage('매일 알림을 껐어요.');
      } else {
        const next = await scheduleDailyReminder(hour);
        setSetting(next);
        setMessage(`매일 ${timeLabel(hour)}에 알려드릴게요.`);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '알림을 설정하지 못했어요. 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  async function selectTime(nextHour: number) {
    setHour(nextHour);
    if (!setting || busy) return;
    setBusy(true);
    setMessage('');
    try {
      setSetting(await scheduleDailyReminder(nextHour));
      setMessage(`매일 ${timeLabel(nextHour)}에 알려드릴게요.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '알림 시간을 바꾸지 못했어요.');
    } finally {
      setBusy(false);
    }
  }

  return <View style={styles.section}>
    <Text accessibilityRole="header" style={styles.title}>매일 활동 알림</Text>
    <Text style={styles.description}>{Platform.OS === 'web' ? '휴대전화 앱에서 알림을 설정할 수 있어요.'
      : setting ? `매일 ${timeLabel(setting.hour)}에 활동을 알려드려요.` : '원하는 시간에 오늘의 인지활동을 알려드려요.'}</Text>
    {Platform.OS !== 'web' && <>
      <View style={styles.times}>{times.map(value => <Pressable key={value} accessibilityRole="button"
        accessibilityLabel={`${timeLabel(value)} 알림`} accessibilityState={{ selected: hour === value, disabled: busy }}
        disabled={busy} onPress={() => void selectTime(value)} style={[styles.timeButton, hour === value && styles.selected]}>
        <Text style={[styles.timeText, hour === value && styles.selectedText]}>{timeLabel(value)}</Text>
      </Pressable>)}</View>
      <Pressable accessibilityRole="button" accessibilityState={{ busy }} disabled={busy} onPress={() => void toggle()}
        style={[styles.toggle, busy && styles.busy]}><Text style={styles.toggleText}>{busy ? '설정 중…' : setting ? '매일 알림 끄기' : '매일 알림 켜기'}</Text></Pressable>
    </>}
    {!!message && <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>}
  </View>;
}

const sheet = StyleSheet.create({
  section: { padding: 18, marginBottom: 14, borderRadius: 18, backgroundColor: '#F3F7EE', gap: 10 },
  title: { fontFamily: fonts.bold, fontSize: 21, color: colors.ink },
  description: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 27, color: colors.body },
  times: { flexDirection: 'row', gap: 8 },
  timeButton: { flex: 1, minHeight: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 13, borderWidth: 1, borderColor: '#B7C9B1', backgroundColor: '#FFFFFF' },
  selected: { borderColor: '#23543A', backgroundColor: '#23543A' },
  timeText: { fontFamily: fonts.bold, fontSize: 17, color: '#23543A' },
  selectedText: { color: '#FFFFFF' },
  toggle: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5D982' },
  toggleText: { fontFamily: fonts.bold, fontSize: 19, color: '#57430C' },
  message: { fontFamily: fonts.medium, fontSize: 17, color: '#23543A' },
  busy: { opacity: 0.6 },
});
