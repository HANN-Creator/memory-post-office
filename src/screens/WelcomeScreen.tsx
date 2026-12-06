import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Path } from 'react-native-svg';
import { koreanWordWrap, useAppLayout, useResponsiveTextStyles } from '../layout';
import { ProfileLoginForm } from '../components/ProfileLoginForm';
import { ServiceNotice } from '../components/ServiceNotice';
import { WelcomeWordmark } from '../components/WelcomeWordmark';
import { authErrorMessage } from '../services/auth';
import { finishKakaoWebLogin, hasKakaoWebCallback, startKakaoLogin, type KakaoSignIn } from '../services/kakaoAuth';
import { wasLogoutUnconfirmed } from '../services/session';
import { fonts } from '../theme';

export function WelcomeScreen({ onRetrySession, onSignedIn }: { onRetrySession?: () => void; onSignedIn: (result: KakaoSignIn) => void }) {
  const insets = useSafeAreaInsets();
  const { width, height, fontScale, tablet } = useAppLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const wide = width >= 860 && fontScale <= 1.25;
  const compact = !wide && height < 700;
  const markSize = Math.min(width - 48, wide ? 402 : compact ? 234 : tablet ? 402 : 326);
  const titleWidth = Math.min(width - 48, (wide || tablet ? 244 : compact ? 173 : 197) * fontScale);
  const [busy, setBusy] = useState(hasKakaoWebCallback);
  const [slowConnection, setSlowConnection] = useState(false);
  const [showPasswordLogin, setShowPasswordLogin] = useState(false);
  const [notice, setNotice] = useState(() => wasLogoutUnconfirmed() ? '이 기기에서는 로그아웃했어요. 서버의 세션 종료는 확인하지 못했어요.' : '');
  const starting = useRef(false);

  useEffect(() => {
    if (!busy) {
      setSlowConnection(false);
      return;
    }
    const timer = setTimeout(() => setSlowConnection(true), 5000);
    return () => clearTimeout(timer);
  }, [busy]);

  useEffect(() => {
    if (!hasKakaoWebCallback()) return;
    void finishKakaoWebLogin().then(onSignedIn).catch(error => {
      setNotice(authErrorMessage(error));
      setBusy(false);
    });
  }, [onSignedIn]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    function restorePage(event: PageTransitionEvent) {
      if (!event.persisted) return;
      starting.current = false;
      setBusy(false);
    }
    window.addEventListener('pageshow', restorePage);
    return () => window.removeEventListener('pageshow', restorePage);
  }, []);

  async function signIn() {
    if (busy || starting.current) return;
    starting.current = true;
    setBusy(true);
    setNotice('');
    try {
      const result = await startKakaoLogin('home');
      if (result === 'redirecting') return;
      if (typeof result !== 'string') {
        onSignedIn(result);
        return;
      }
      setNotice('카카오 로그인을 취소했어요.');
    } catch (error) {
      setNotice(authErrorMessage(error));
    }
    starting.current = false;
    setBusy(false);
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView style={styles.scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(24, insets.top + 12), paddingBottom: Math.max(24, insets.bottom + 14) },
      ]}>
        <View style={[styles.intro, wide && styles.wideIntro]}>
          <Image source={require('../../assets/welcome-logo.png')} resizeMode="contain"
            accessible accessibilityRole="image" accessibilityLabel="그라데이션 테두리 안에 있는 새싹 두뇌 로고"
            style={{ width: markSize, height: markSize }} />
          <View style={[styles.copy, wide && styles.wideCopy]}>
            <View accessible accessibilityRole="header" accessibilityLabel="뇌춘시대" style={styles.title}>
              <WelcomeWordmark width={titleWidth} />
            </View>
            <Text style={[styles.slogan, koreanWordWrap]}>내 두뇌의 청춘은 지금부터</Text>
            <Text style={[styles.description, koreanWordWrap]}>매일의 작은 훈련이 건강한 두뇌를 만듭니다.</Text>
            <Pressable accessibilityRole="button" accessibilityState={{ busy, disabled: busy }} disabled={busy} onPress={signIn}
              style={({ pressed }) => [styles.start, pressed && styles.pressed]}>
              {busy ? <ActivityIndicator color="#191919" /> : <Svg width={22} height={22} viewBox="0 0 24 24" aria-hidden>
                <Path d="M12 3C6.5 3 2 6.5 2 10.8c0 2.7 1.7 5 4.2 6.4L5.3 21l4.3-2.6c.8.2 1.6.2 2.4.2 5.5 0 10-3.5 10-7.8S17.5 3 12 3Z" fill="#191919" />
              </Svg>}
              <Text style={styles.startText}>{busy ? '카카오 로그인 확인 중' : '카카오톡으로 바로 시작하기'}</Text>
            </Pressable>
            {showPasswordLogin ? <View style={styles.accountPanel}>
              <Text style={styles.accountTitle}>아이디로 로그인</Text>
              <ProfileLoginForm onClose={() => setShowPasswordLogin(false)} />
            </View> : <Pressable accessibilityRole="button" disabled={busy} onPress={() => setShowPasswordLogin(true)}
              style={styles.accountToggle}>
              <Text style={styles.accountToggleText}>아이디로 로그인</Text>
            </Pressable>}
            {busy && slowConnection && <Text accessibilityLiveRegion="polite" style={styles.waitMessage}>
              서버를 연결하고 있어요. 처음에는 1~2분 정도 걸릴 수 있어요.
            </Text>}
            <ServiceNotice message={notice || (onRetrySession ? '저장된 로그인 상태를 확인하지 못했어요.' : '')} />
            {onRetrySession && !busy && <Pressable accessibilityRole="button" onPress={onRetrySession} style={styles.retry}>
              <Text style={styles.retryText}>로그인 상태 다시 확인</Text>
            </Pressable>}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F5E9' },
  scroll: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 960, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  intro: { width: '100%', maxWidth: 450, alignSelf: 'center', alignItems: 'center', gap: 10 },
  wideIntro: { maxWidth: 882, flexDirection: 'row-reverse', gap: 36 },
  copy: { width: '100%', gap: 10, alignItems: 'center' },
  wideCopy: { flex: 1, minWidth: 0 },
  title: { alignItems: 'center', marginBottom: 16 },
  slogan: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 35, color: '#246874', textAlign: 'center' },
  description: { maxWidth: 360, fontFamily: fonts.regular, fontSize: 20, lineHeight: 32, color: '#353931', textAlign: 'center' },
  start: { width: '100%', maxWidth: 380, minHeight: 64, marginTop: 14, paddingVertical: 13, paddingHorizontal: 14, borderRadius: 23, backgroundColor: '#FEE500', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  startText: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: '#191919', textAlign: 'center' },
  accountToggle: { minHeight: 48, paddingHorizontal: 12, justifyContent: 'center' },
  accountToggleText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#254E37', textDecorationLine: 'underline', textAlign: 'center' },
  accountPanel: { width: '100%', marginTop: 12, paddingTop: 18, borderTopWidth: 1, borderTopColor: '#CFDDCA' },
  accountTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 31, color: '#254E37', textAlign: 'center' },
  waitMessage: { maxWidth: 390, marginTop: 10, fontFamily: fonts.medium, fontSize: 18, lineHeight: 27, color: '#254E37', textAlign: 'center' },
  retry: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 },
  retryText: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 26, color: '#254E37', textDecorationLine: 'underline', textAlign: 'center' },
  pressed: { backgroundColor: '#F0D600' },
});

const tabletStyles = {
  content: { maxWidth: 1256, paddingHorizontal: 32 },
  intro: { maxWidth: 560, gap: 16 },
  wideIntro: { maxWidth: 1140, gap: 38 },
  start: { maxWidth: 390, minHeight: 76 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
