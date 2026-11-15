import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppIcon, type IconName } from '../components/AppIcon';
import { colors, fonts } from '../theme';
import { useSession } from '../services/session';
import { authService, authErrorMessage } from '../services/auth';
import { ServiceNotice } from '../components/ServiceNotice';
import { SoundSettings } from '../components/SoundSettings';
import type { MainTabScreenProps, RootStackParamList } from '../navigation/types';

type RowProps = { title: string; icon: IconName; onPress: () => void };
function MenuRow({ title, icon, onPress }: RowProps) {
  return <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}><AppIcon name={icon} /><Text style={styles.rowText}>{title}</Text><AppIcon name="chevron" size={20} /></Pressable>;
}

export function ProfileScreen({ navigation }: MainTabScreenProps<'Profile'>) {
  const insets = useSafeAreaInsets();
  const session = useSession();
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  function resetTo(name: 'Login' | 'Story') {
    const root = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
    root?.reset({ index: 0, routes: [name === 'Story' ? { name, params: { step: 0 } } : { name }] });
  }
  async function logout() {
    if (busy) return;
    setBusy(true); setNotice('');
    try { await authService.logout(); resetTo('Login'); }
    catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: Math.max(52, insets.top + 16) }]}>
      <StatusBar style="dark" />
      <Text accessibilityRole="header" style={styles.title}>내 정보</Text>
      <View style={styles.visitor}>
        <View style={styles.avatar}><AppIcon name="profile" size={30} color="#8D763E" /></View>
        <Text style={styles.name}>{session ? session.user.name : '방문자'}님, 반가워요!</Text>
        <Text style={styles.description}>{session ? `${session.user.email}\n활동과 추억을 계정에 저장할 수 있어요.` : '미리보기로 둘러보고 있어요.\n아직 로그인한 상태는 아니에요.'}</Text>
      </View>
      {session && <MenuRow title="활동·산책 기록" icon="book" onPress={() => navigation.navigate('History')} />}
      <SoundSettings />
      {session && <MenuRow title="내 정보 수정" icon="profile" onPress={() => navigation.navigate('Account')} />}
      <MenuRow title="이용권 안내" icon="ticket" onPress={() => navigation.navigate('Feature', { feature: 'membership' })} />
      {session && <MenuRow title="주문·결제 내역" icon="album" onPress={() => navigation.navigate('Orders')} />}
      <MenuRow title="사용 도움말" icon="book" onPress={() => navigation.navigate('Help')} />
      <MenuRow title="처음 이야기 다시 보기" icon="replay" onPress={() => resetTo('Story')} />
      <MenuRow title={session ? busy ? '로그아웃 중이에요' : '로그아웃' : '로그인 화면으로'} icon="exit" onPress={session ? logout : () => resetTo('Login')} />
      <ServiceNotice message={notice} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 24, paddingBottom: 24 },
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 40, color: colors.ink },
  visitor: { marginVertical: 26, padding: 24, borderRadius: 24, backgroundColor: '#FFF1C6', alignItems: 'center' },
  avatar: { width: 62, height: 62, borderRadius: 22, backgroundColor: '#FFFBF0', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  name: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 34, color: colors.goldInk, textAlign: 'center' },
  description: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 27, color: '#706144', textAlign: 'center', marginTop: 10 },
  row: { flexDirection: 'row', gap: 14, alignItems: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: '#E6E5D8', borderRadius: 18, padding: 18, minHeight: 70, marginBottom: 14 },
  rowText: { flex: 1, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.ink },
});
