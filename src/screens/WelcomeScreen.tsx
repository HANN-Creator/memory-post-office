import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { useAppLayout, useResponsiveTextStyles } from '../layout';
import { BrainMascot } from '../components/BrainMascot';
import { ProfileLoginForm } from '../components/ProfileLoginForm';
import { ServiceNotice } from '../components/ServiceNotice';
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
  const markSize = wide ? Math.min(Math.round(width * 0.29), 296) : compact ? 158 : tablet ? 224 : 198;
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
      <ScrollView style={styles.scroll} contentContainerStyle={[
        styles.content,
        { paddingTop: Math.max(24, insets.top + 12), paddingBottom: Math.max(24, insets.bottom + 14) },
      ]}>
        <View style={[styles.intro, wide && styles.wideIntro]}>
          <View style={[styles.emblem, wide ? styles.wideEmblem : compact && styles.compactEmblem]}
            accessibilityRole="image" accessibilityLabel="초록 정원에 있는 새싹 두뇌 캐릭터">
            <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden>
              <Svg width="100%" height="100%" viewBox="0 0 360 300" preserveAspectRatio="none">
                <Circle cx={180} cy={128} r={96} fill="#F9EDBC" />
                <Path d="M0 218C74 203 97 227 159 232C236 238 270 186 360 205V300H0Z" fill="#C9DAB0" />
                <Path d="M0 256C53 253 113 222 177 240C256 265 306 227 360 235V300H0Z" fill="#ADC795" />
                <Path d="M0 294C79 268 136 283 207 270C261 260 315 260 360 277V300H0Z" fill="#96B684" />
                <Path d="M51 79v18m-9-9h18m242 54v14m-7-7h14" stroke="#53765C" strokeWidth={2.5} strokeLinecap="round" />
                <Circle cx={295} cy={73} r={4} fill="#FDF9D8" />
                <Circle cx={82} cy={156} r={3} fill="#FDF9D8" />
                <Ellipse cx={181} cy={233} rx={48} ry={8} fill="#6C935F" opacity={0.3} />
                <Path d="M42 272c4-16 2-25-8-31m8 31c4-17 10-20 17-23m247 25c-2-14 0-22 8-30m-8 30c-4-12-10-16-16-19" fill="none" stroke="#507952" strokeWidth={2.8} strokeLinecap="round" />
                <Circle cx={33} cy={240} r={5} fill="#FFF3C4" />
                <Circle cx={315} cy={243} r={5} fill="#F9DF99" />
              </Svg>
            </View>
            <View style={styles.mascot} aria-hidden>
              <BrainMascot size={markSize} />
            </View>
          </View>
          <View style={[styles.copy, wide && styles.wideCopy]}>
            <Text accessibilityRole="header" accessibilityLabel="뇌춘시대" style={[styles.title, wide && styles.wideTitle]}>뇌<Text style={styles.accent}>춘</Text>시대</Text>
            <Text style={styles.slogan}>내 두뇌의 청춘은 지금부터</Text>
            <Text style={styles.description}>매일의 작은 훈련이 건강한 두뇌를 만듭니다.</Text>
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
  intro: { width: '100%', maxWidth: 450, alignSelf: 'center', gap: 24 },
  wideIntro: { maxWidth: 882, flexDirection: 'row-reverse', alignItems: 'center', gap: 40 },
  emblem: { height: 292, justifyContent: 'center', alignItems: 'center', paddingBottom: 31, borderRadius: 32, backgroundColor: '#DCE9CF', overflow: 'hidden' },
  wideEmblem: { flex: 1, height: 404, borderRadius: 38 },
  compactEmblem: { height: 220, paddingBottom: 21 },
  mascot: { position: 'relative', zIndex: 1 },
  copy: { gap: 4, alignItems: 'center' },
  wideCopy: { flex: 1, minWidth: 0 },
  title: { fontFamily: fonts.bold, fontSize: 49, color: '#193D2C', letterSpacing: -2.4, textAlign: 'center' },
  wideTitle: { fontSize: 60 },
  accent: { color: '#AA355D' },
  slogan: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 35, color: '#254E37', textAlign: 'center' },
  description: { marginTop: 6, fontFamily: fonts.regular, fontSize: 20, lineHeight: 33, color: '#4B584B', textAlign: 'center' },
  start: { width: '100%', maxWidth: 330, minHeight: 64, marginTop: 22, paddingVertical: 13, paddingHorizontal: 14, borderRadius: 20, backgroundColor: '#FEE500', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  startText: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: '#191919', textAlign: 'center' },
  accountToggle: { minHeight: 48, marginTop: 10, paddingHorizontal: 12, justifyContent: 'center' },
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
  intro: { maxWidth: 560, gap: 28 },
  wideIntro: { maxWidth: 1140, gap: 38 },
  emblem: { height: 350 },
  wideEmblem: { height: 440 },
  start: { maxWidth: 390, minHeight: 76 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
