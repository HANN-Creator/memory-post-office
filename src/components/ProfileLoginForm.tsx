import { useRef, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, View, type TextInput } from 'react-native';
import { FormField } from './FormField';
import { PrimaryButton } from './PrimaryButton';
import { ServiceNotice } from './ServiceNotice';
import { authErrorMessage, authService } from '../services/auth';
import { fonts } from '../theme';

type Props = { onClose: () => void; onSignup?: () => void; onRecovery?: () => void };

export function ProfileLoginForm({ onClose, onSignup, onRecovery }: Props) {
  const identifierRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  async function submit() {
    if (busy) return;
    const nextErrors = {
      identifier: identifier.trim() ? undefined : '이메일 주소 또는 아이디를 입력해 주세요.',
      password: password ? undefined : '비밀번호를 입력해 주세요.',
    };
    setErrors(nextErrors);
    setNotice('');
    if (nextErrors.identifier) return identifierRef.current?.focus();
    if (nextErrors.password) return passwordRef.current?.focus();

    Keyboard.dismiss();
    setBusy(true);
    try {
      await authService.login({ identifier: identifier.trim(), password });
      setPassword('');
      onClose();
    } catch (error) {
      setNotice(authErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return <View style={styles.form}>
    <FormField ref={identifierRef} label="이메일 주소 또는 아이디" value={identifier} autoCapitalize="none" autoCorrect={false}
      onChangeText={value => { setIdentifier(value); setErrors(current => ({ ...current, identifier: undefined })); setNotice(''); }}
      error={errors.identifier} autoComplete="username" textContentType="username" returnKeyType="next"
      submitBehavior="submit" onSubmitEditing={() => passwordRef.current?.focus()} />
    <FormField ref={passwordRef} label="비밀번호" password value={password}
      onChangeText={value => { setPassword(value); setErrors(current => ({ ...current, password: undefined })); setNotice(''); }}
      error={errors.password} autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={submit} />
    <PrimaryButton title="로그인" busy={busy} onPress={submit} />
    <ServiceNotice message={notice} />
    <View style={styles.links}>
      {onRecovery && <Pressable accessibilityRole="button" disabled={busy} onPress={onRecovery} style={styles.link}>
        <Text style={styles.linkText}>아이디·비밀번호 찾기</Text>
      </Pressable>}
      {onSignup && <Pressable accessibilityRole="button" disabled={busy} onPress={onSignup} style={styles.link}>
        <Text style={styles.linkText}>회원가입</Text>
      </Pressable>}
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => { Keyboard.dismiss(); onClose(); }} style={styles.link}>
        <Text style={styles.closeText}>닫기</Text>
      </Pressable>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  form: { width: '100%', maxWidth: 460, alignSelf: 'center', marginTop: 16, gap: 12 },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 12 },
  link: { minHeight: 48, paddingHorizontal: 5, paddingVertical: 8, justifyContent: 'center' },
  linkText: { color: '#286335', fontFamily: fonts.bold, fontSize: 16, textDecorationLine: 'underline' },
  closeText: { color: '#514F43', fontFamily: fonts.medium, fontSize: 16 },
});
