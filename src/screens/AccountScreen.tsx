import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DetailLayout } from '../components/DetailLayout';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { returnToWelcome } from '../navigation/returnToWelcome';
import { ServiceNotice } from '../components/ServiceNotice';
import { AppIcon } from '../components/AppIcon';
import { displayName } from '../data/displayName';
import { getSession, setSession, useSession } from '../services/session';
import { dataService } from '../services/data';
import { authErrorMessage } from '../services/auth';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../navigation/types';

export function AccountScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Account'>) {
  const session = useSession();
  const [name, setName] = useState(() => displayName(session?.user.name));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [saved, setSaved] = useState(false);
  async function save() {
    if (busy || !session) return;
    if (!name.trim()) { setNotice('이름을 적어주세요.'); return; }
    Keyboard.dismiss(); setBusy(true); setNotice(''); setSaved(false);
    try { const user = await dataService.updateProfile(name.trim()); const current = getSession(); if (current?.accessToken === session.accessToken) { setSession({ ...current, user }); setName(user.name); setSaved(true); } }
    catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><DetailLayout title="내 정보 수정" badge="나의 우체국" description="앱에서 불러드릴 이름을 알려주세요." onBack={() => navigation.goBack()}>
    {!session ? <PrimaryButton title="로그인하러 가기" onPress={() => returnToWelcome(navigation)} /> : <>
      <View style={styles.avatar}><AppIcon name="profile" size={46} color="#8D793D" /></View>
      <View style={{ gap: 18 }}><FormField label="이름" showLabel value={name} onChangeText={value => { setName(value); setSaved(false); }} maxLength={60} editable={!busy} placeholder="어떻게 불러드릴까요?" />
      {session.user.email && <View style={styles.email}><Text style={styles.label}>이메일</Text><Text selectable style={styles.value}>{session.user.email}</Text></View>}
      <ServiceNotice message={notice} />
      {saved && <View accessibilityLiveRegion="polite" style={styles.success}><AppIcon name="check" /><Text style={styles.successText}>이름을 저장했어요.</Text></View>}
      <PrimaryButton title="이름 저장" busy={busy} disabled={!name.trim() || name.trim() === session.user.name} onPress={save} />
      </View>
    </>}
  </DetailLayout></KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ avatar: { alignSelf: 'center', alignItems: 'center', justifyContent: 'center', width: 92, height: 92, borderRadius: 32, backgroundColor: '#FFF0BF', marginBottom: 28 }, email: { padding: 18, gap: 9, backgroundColor: '#F1F3E9', borderRadius: 18 }, label: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 31, color: colors.ink }, value: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 31, color: colors.ink }, note: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 27, color: colors.body }, success: { padding: 16, gap: 10, flexDirection: 'row', backgroundColor: '#EAF1DF', borderRadius: 16 }, successText: { flex: 1, fontFamily: fonts.medium, fontSize: 20, lineHeight: 31, color: colors.ink } });
