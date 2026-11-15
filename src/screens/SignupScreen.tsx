import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { AccountLayout } from '../components/AccountLayout';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { authService, authErrorMessage, validEmail } from '../services/auth';

type Props = NativeStackScreenProps<RootStackParamList, 'Signup'>;
type Values = { name: string; username: string; email: string; password: string; confirmation: string };

export function SignupScreen({ navigation }: Props) {
  const [values, setValues] = useState<Values>({ name: '', username: '', email: '', password: '', confirmation: '' });
  const [errors, setErrors] = useState<Partial<Values>>({});
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const refs = { name: useRef<TextInput>(null), username: useRef<TextInput>(null), email: useRef<TextInput>(null), password: useRef<TextInput>(null), confirmation: useRef<TextInput>(null) };

  function update(key: keyof Values, value: string) {
    setValues((old) => ({ ...old, [key]: value }));
    setErrors((old) => ({ ...old, [key]: undefined }));
    setNotice('');
  }

  async function submit() {
    if (busy) return;
    const nextErrors: Partial<Values> = {};
    if (!values.name.trim()) nextErrors.name = '이름을 입력해 주세요.';
    if (!/^[A-Za-z][A-Za-z0-9_]{3,19}$/.test(values.username.trim())) nextErrors.username = '아이디는 영문으로 시작하는 4~20자의 영문·숫자·_로 입력해 주세요.';
    if (!validEmail(values.email)) nextErrors.email = '이메일 주소를 다시 확인해 주세요.';
    if (values.password.length < 8) nextErrors.password = '비밀번호는 8자 이상으로 입력해 주세요.';
    if (!values.confirmation || values.confirmation !== values.password) nextErrors.confirmation = '비밀번호가 서로 같지 않아요.';
    setErrors(nextErrors);
    setNotice('');
    const first = (Object.keys(nextErrors) as (keyof Values)[])[0];
    if (first) return refs[first].current?.focus();
    Keyboard.dismiss();
    setBusy(true);
    try {
      await authService.signup({ name: values.name.trim(), username: values.username.trim().toLowerCase(), email: values.email.trim(), password: values.password });
      setValues({ name: '', username: '', email: '', password: '', confirmation: '' });
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    }
    catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }

  return (
    <AccountLayout title="반가워요!" description={'나만의 추억을 모을 수 있도록\n회원 정보를 입력해 주세요.'} onBack={() => navigation.goBack()}>
      <View style={styles.fields}>
        <FormField ref={refs.name} label="이름" showLabel value={values.name} onChangeText={(v) => update('name', v)} error={errors.name} autoComplete="name" textContentType="name" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => refs.username.current?.focus()} />
        <FormField ref={refs.username} label="로그인 아이디" showLabel value={values.username} onChangeText={(v) => update('username', v)} error={errors.username} autoCapitalize="none" autoCorrect={false} maxLength={20} autoComplete="username" textContentType="username" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => refs.email.current?.focus()} />
        <FormField ref={refs.email} label="이메일 주소" showLabel value={values.email} onChangeText={(v) => update('email', v)} error={errors.email} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => refs.password.current?.focus()} />
        <FormField ref={refs.password} label="비밀번호" placeholder="8자 이상 입력해 주세요" password showLabel value={values.password} onChangeText={(v) => update('password', v)} error={errors.password} autoComplete="new-password" textContentType="newPassword" returnKeyType="next" submitBehavior="submit" onSubmitEditing={() => refs.confirmation.current?.focus()} />
        <FormField ref={refs.confirmation} label="비밀번호 확인" password showLabel value={values.confirmation} onChangeText={(v) => update('confirmation', v)} error={errors.confirmation} autoComplete="new-password" textContentType="newPassword" returnKeyType="done" onSubmitEditing={submit} />
      </View>
      <PrimaryButton title="회원가입" onPress={submit} busy={busy} style={styles.submit} />
      <ServiceNotice message={notice} />
    </AccountLayout>
  );
}

const styles = StyleSheet.create({ fields: { gap: 20 }, submit: { marginTop: 28 } });
