import { useRef, useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { authErrorMessage, authService } from '../services/auth';
import { setSession } from '../services/session';
import { colors, fonts } from '../theme';
import { useAppLayout } from '../layout';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { width, height, fontScale } = useAppLayout();
  const scale = Math.min(width, 480) / 390;
  const wide = width >= 700 && fontScale <= 1.25;
  const wideSceneHeight = Math.max(height < 500 ? 560 : 750, height);
  const insets = useSafeAreaInsets();
  const identifierRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  function openPreview() {
    Keyboard.dismiss();
    setPassword('');
    setSession(null);
    navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
  }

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
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    }
    catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      <ScrollView style={[styles.scroll, wide && styles.wideScroll]} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false} contentContainerStyle={{ minHeight: height }}>
        <View style={[styles.scene, wide && styles.wideScene, { minHeight: wide ? wideSceneHeight : 742 * scale }]}>
          <Image source={require('../../assets/images/login-background.png')} resizeMode={wide ? 'cover' : 'stretch'}
            accessible={false} style={[styles.background, wide && styles.wideBackground, { height: wide ? wideSceneHeight : 742 * scale }]} />
          <View style={[styles.bubble, wide ? { top: wideSceneHeight * 0.2, left: 52, width: 300, minHeight: 96 } : { top: 153 * scale, left: 65 * scale, width: 260 * scale, minHeight: 96 * scale }]}>
            <Text accessibilityRole="header" style={styles.greeting}>어서오세요!</Text>
            <Text style={styles.welcome}>오늘의 추억을 함께 모아요.</Text>
            <View style={styles.bubbleTail} />
          </View>
          <View style={wide ? [styles.wideForm, { minHeight: wideSceneHeight }] : { paddingTop: Math.max(484 * scale, insets.top + 400 * scale), paddingHorizontal: 36 * scale, paddingBottom: 21 * scale }}>
            <View style={styles.fields}>
              <FormField ref={identifierRef} label="이메일 주소 또는 아이디" value={identifier}
                onChangeText={(value) => { setIdentifier(value); setErrors((old) => ({ ...old, identifier: undefined })); setNotice(''); }}
                error={errors.identifier} autoComplete="username" textContentType="username" returnKeyType="next"
                submitBehavior="submit" onSubmitEditing={() => passwordRef.current?.focus()} />
              <FormField ref={passwordRef} label="비밀번호" password value={password}
                onChangeText={(value) => { setPassword(value); setErrors((old) => ({ ...old, password: undefined })); setNotice(''); }}
                error={errors.password} autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={submit} />
              <PrimaryButton title="로그인" busy={busy} onPress={submit} />
            </View>
            <ServiceNotice message={notice} />
            <Pressable accessibilityRole="button" onPress={() => { Keyboard.dismiss(); navigation.navigate('Recovery'); }} style={styles.recovery}>
              <Text style={styles.recoveryLabel}>아이디·비밀번호 찾기</Text>
            </Pressable>
          </View>
        </View>
        <View style={[styles.footer, wide && styles.wideFooter, { paddingBottom: Math.max(10, insets.bottom + 8) }]}>
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>처음 오셨나요?</Text>
            <Pressable accessibilityRole="button" onPress={() => { Keyboard.dismiss(); navigation.navigate('Signup'); }} style={styles.signup}>
              <Text style={styles.signupText}>회원가입</Text>
            </Pressable>
          </View>
          <Pressable accessibilityRole="button" accessibilityHint="로그인 없이 예시 화면을 둘러봅니다" onPress={openPreview} style={({ pressed }) => [styles.preview, pressed && { opacity: 0.7 }]}>
            <Text style={styles.previewText}>메인 화면 미리보기</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  scroll: { width: '100%', maxWidth: 480, alignSelf: 'center', backgroundColor: colors.white },
  wideScroll: { maxWidth: 1024 },
  scene: { backgroundColor: colors.sage, borderBottomLeftRadius: 19, borderBottomRightRadius: 19, overflow: 'hidden' },
  wideScene: { backgroundColor: colors.sage, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  background: { position: 'absolute', top: 0, left: 0, width: '100%' },
  wideBackground: { width: '48%' },
  bubble: { position: 'absolute', backgroundColor: colors.yellow, borderRadius: 19, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 14 },
  greeting: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 28.5, color: colors.goldInk, textAlign: 'center', includeFontPadding: false },
  welcome: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 25.6, letterSpacing: -0.55, color: colors.goldInk, textAlign: 'center', includeFontPadding: false },
  bubbleTail: { position: 'absolute', bottom: -10, width: 0, height: 0, borderLeftWidth: 9, borderRightWidth: 9, borderTopWidth: 12, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: colors.yellow },
  fields: { gap: 13 },
  wideForm: { width: '52%', marginLeft: '48%', paddingHorizontal: 46, paddingVertical: 36, justifyContent: 'center', backgroundColor: colors.paleSage },
  recovery: { alignSelf: 'center', minHeight: 44, marginTop: 10, paddingHorizontal: 12, paddingVertical: 9, alignItems: 'center', justifyContent: 'center' },
  recoveryLabel: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 24, color: '#56614B', textDecorationLine: 'underline' },
  footer: { alignItems: 'center', paddingTop: 8, paddingHorizontal: 20 },
  wideFooter: { position: 'absolute', right: 0, bottom: 12, width: '52%', paddingHorizontal: 46 },
  footerRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 10 },
  preview: { minHeight: 44, width: '100%', maxWidth: 318, marginTop: 4, paddingVertical: 8, paddingHorizontal: 18, borderRadius: 24, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
  previewText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 27, color: colors.goldInk, textAlign: 'center' },
  footerText: { fontFamily: fonts.regular, fontSize: 15.5, lineHeight: 25, color: '#6D735F' },
  signup: { minHeight: 44, paddingHorizontal: 4, paddingVertical: 9, justifyContent: 'center' },
  signupText: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, color: colors.link, textDecorationLine: 'underline' },
});
