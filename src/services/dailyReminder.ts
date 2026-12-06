import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const storageKey = 'noechun:daily-reminder:v1';
const channelId = 'daily-practice';
export type ReminderSetting = { id: string; hour: number };

export async function savedDailyReminder(): Promise<ReminderSetting | null> {
  const raw = await AsyncStorage.getItem(storageKey);
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as ReminderSetting;
    return typeof value.id === 'string' && Number.isInteger(value.hour) && value.hour >= 0 && value.hour < 24 ? value : null;
  } catch { return null; }
}

export async function configureReminderPresentation() {
  if (Platform.OS === 'web') return;
  const Notifications = await import('expo-notifications');
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

export async function scheduleDailyReminder(hour: number): Promise<ReminderSetting> {
  if (Platform.OS === 'web') throw new Error('휴대전화 앱에서 알림을 설정해 주세요.');
  const Notifications = await import('expo-notifications');
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(channelId, {
    name: '매일 인지활동 알림', importance: Notifications.AndroidImportance.DEFAULT,
  });
  const existingPermission = await Notifications.getPermissionsAsync();
  const permission = existingPermission.granted ? existingPermission : await Notifications.requestPermissionsAsync();
  if (!permission.granted) throw new Error('휴대전화 설정에서 알림을 허용해 주세요.');
  const previous = await savedDailyReminder();
  if (previous) await Notifications.cancelScheduledNotificationAsync(previous.id);
  const id = await Notifications.scheduleNotificationAsync({
    content: { title: '오늘의 인지활동 시간이에요', body: '그림, 낱말, 숫자 문제를 하나씩 풀어보세요.', sound: true },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute: 0,
      ...(Platform.OS === 'android' ? { channelId } : {}) },
  });
  const next = { id, hour };
  await AsyncStorage.setItem(storageKey, JSON.stringify(next));
  return next;
}

export async function cancelDailyReminder() {
  const previous = await savedDailyReminder();
  if (!previous) return;
  if (Platform.OS !== 'web') {
    const Notifications = await import('expo-notifications');
    await Notifications.cancelScheduledNotificationAsync(previous.id);
  }
  await AsyncStorage.removeItem(storageKey);
}
