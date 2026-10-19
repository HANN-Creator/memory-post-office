import { useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { AccountLayout } from '../components/AccountLayout';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { authErrorMessage, authService, validEmail, type RecoveryInput } from '../services/auth';
import { colors, fonts } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Recovery'>;
const tabs = [{ key: 'identifier', label: '아이디 찾기' }, { key: 'password', label: '비밀번호 찾기' }] as const;

export function RecoveryScreen({ navigation }: Props) {
  const [mode, setMode] = useState<RecoveryInput['mode']>('identifier');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const emailRef = useRef<TextInput>(null);

  async function submit() {
    if (busy) return;
    setNotice('');
    if (!validEmail(email)) { setError('가입할 때 사용한 이메일 주소를 확인해 주세요.'); emailRef.current?.focus(); return; }
    setError('');
    Keyboard.dismiss();
    setBusy(true);
    try { const result = await authService.recover({ mode, email: email.trim() }); setNotice(result.message); setChallengeId(result.challengeId); }
    catch (caught) { setNotice(authErrorMessage(caught)); }
    finally { setBusy(false); }
  }
  async function resetPassword() {
    if (!challengeId || busy) return;
    if (!/^\d{6}$/.test(code) || password.length < 8) { setNotice('메일의 인증번호 6자리와 8자 이상의 새 비밀번호를 입력해 주세요.'); return; }
    setBusy(true);
    try { const result = await authService.reset({ challengeId, code, password }); setNotice(result.message); setChallengeId(null); setCode(''); setPassword(''); }
    catch (caught) { setNotice(authErrorMessage(caught)); }
    finally { setBusy(false); }
  }

  return (
    <AccountLayout title="다시 만나서 반가워요" description={'가입할 때 사용한 이메일로\n계정을 찾을 수 있어요.'} onBack={() => navigation.goBack()}>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {tabs.map((tab) => <Pressable key={tab.key} accessibilityRole="tab" accessibilityState={{ selected: mode === tab.key }} aria-selected={mode === tab.key} disabled={busy} onPress={() => { setMode(tab.key); setError(''); setNotice(''); setChallengeId(null); setCode(''); setPassword(''); }} style={[styles.tab, mode === tab.key && styles.selected]}><Text style={[styles.tabLabel, mode === tab.key && styles.selectedLabel]}>{tab.label}</Text></Pressable>)}
      </View>
      <FormField ref={emailRef} label="가입한 이메일 주소" showLabel value={email} onChangeText={(value) => { setEmail(value); setError(''); setNotice(''); }} error={error} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" returnKeyType="done" onSubmitEditing={submit} />
      <PrimaryButton title={mode === 'identifier' ? '아이디 안내받기' : '비밀번호 재설정하기'} onPress={submit} busy={busy} style={styles.submit} />
      <ServiceNotice message={notice} />
      {challengeId && <View style={{ gap: 18, marginTop: 20 }}>
        <FormField label="메일의 인증번호 6자리" showLabel value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} autoComplete="one-time-code" />
        <FormField label="새 비밀번호" showLabel password value={password} onChangeText={setPassword} autoComplete="new-password" />
        <PrimaryButton title="새 비밀번호 저장" busy={busy} onPress={resetPassword} />
      </View>}
    </AccountLayout>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', backgroundColor: '#E4E8D9', borderRadius: 18, padding: 4, marginBottom: 28 },
  tab: { flex: 1, minHeight: 52, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
  selected: { backgroundColor: colors.white },
  tabLabel: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: '#68705D', textAlign: 'center' },
  selectedLabel: { color: colors.goldInk, fontFamily: fonts.bold },
  submit: { marginTop: 28 },
});
