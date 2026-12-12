import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppIcon, type IconName } from '../components/AppIcon';
import { greetingForName } from '../data/displayName';
import { colors, fonts } from '../theme';
import { useSession } from '../services/session';
import { authService } from '../services/auth';
import { SoundSettings } from '../components/SoundSettings';
import { DailyReminderSettings } from '../components/DailyReminderSettings';
import { useAppLayout, useResponsiveTextStyles } from '../layout';
import type { MainTabScreenProps } from '../navigation/types';

type RowProps = { title: string; icon: IconName; onPress: () => void; busy?: boolean };
function MenuRow({ title, icon, onPress, busy = false }: RowProps) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{ busy, disabled: busy }} disabled={busy} onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}><AppIcon name={icon} /><Text style={styles.rowText}>{title}</Text><AppIcon name="chevron" size={20} /></Pressable>;
}

export function ProfileScreen({ navigation }: MainTabScreenProps<'Profile'>) {
  const insets = useSafeAreaInsets();
  const { width, fontScale, tablet } = useAppLayout(true);
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const session = useSession();
  const focused = useIsFocused();
  const [busy, setBusy] = useState(false);
  const loggingOut = useRef(false);

  async function logout() {
    if (loggingOut.current) return;
    loggingOut.current = true;
    setBusy(true);
    await authService.logout();
  }

  if (!session) return null;

  const wide = width >= 760 && fontScale <= 1.25;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: Math.max(tablet ? 34 : 52, insets.top + 16) }]}>
      {focused && <StatusBar style="dark" />}
      <Text accessibilityRole="header" style={styles.title}>내 정보</Text>
      <View style={wide && styles.columns}>
        <View style={wide && styles.column}>
          <View style={[styles.visitor, wide && styles.wideVisitor]}>
            <View style={styles.avatar}><AppIcon name="profile" size={tablet ? 38 : 30} color="#8D763E" /></View>
            <Text style={styles.name}>{greetingForName(session.user.name)}</Text>
            <Text style={styles.description}>{`${session.user.email ?? '센터에 등록된 이용자예요.'}\n활동 기록을 계정에 저장할 수 있어요.`}</Text>
          </View>
          <MenuRow title="내 기록" icon="book" onPress={() => navigation.navigate('History')} />
          <SoundSettings />
          <DailyReminderSettings />
        </View>
        <View style={wide && styles.column}>
          {session.user.role !== 'MEMBER' && <MenuRow title="내 정보 수정" icon="profile" onPress={() => navigation.navigate('Account')} />}
          <MenuRow title="이용권 안내" icon="ticket" onPress={() => navigation.navigate('Feature', { feature: 'membership' })} />
          <MenuRow title="주문·결제 내역" icon="album" onPress={() => navigation.navigate('Orders')} />
          <MenuRow title="사용 도움말" icon="book" onPress={() => navigation.navigate('Help')} />
          <MenuRow title={busy ? '로그아웃 중이에요' : '로그아웃'} icon="exit" onPress={logout} busy={busy} />
        </View>
      </View>
    </ScrollView>
  );
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 24, paddingBottom: 24 },
  columns: { flexDirection: 'row', gap: 24, marginTop: 24 },
  column: { flex: 1, minWidth: 0 },
  title: { fontFamily: fonts.bold, fontSize: 31, lineHeight: 45, color: colors.ink },
  visitor: { marginVertical: 26, padding: 24, borderRadius: 24, backgroundColor: '#FFF1C6', alignItems: 'center' },
  wideVisitor: { marginTop: 0 },
  avatar: { width: 62, height: 62, borderRadius: 22, backgroundColor: '#FFFBF0', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  name: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 37, color: colors.goldInk, textAlign: 'center' },
  description: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 30, color: '#706144', textAlign: 'center', marginTop: 10 },
  row: { flexDirection: 'row', gap: 14, alignItems: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: '#E6E5D8', borderRadius: 18, padding: 18, minHeight: 70, marginBottom: 14 },
  rowText: { flex: 1, fontFamily: fonts.medium, fontSize: 20, lineHeight: 31, color: colors.ink },
});

const tabletStyles = {
  content: { maxWidth: 1120, paddingHorizontal: 32 },
  visitor: { padding: 30 },
  avatar: { width: 74, height: 74 },
  row: { minHeight: 83, padding: 20, marginBottom: 17 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
