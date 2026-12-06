import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, AppState, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer, DefaultTheme, useNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { NotoSansKR_400Regular } from '@expo-google-fonts/noto-sans-kr/400Regular';
import { NotoSansKR_500Medium } from '@expo-google-fonts/noto-sans-kr/500Medium';
import { NotoSansKR_700Bold } from '@expo-google-fonts/noto-sans-kr/700Bold';
import * as SplashScreen from 'expo-splash-screen';
import { StoryScreen } from './src/screens/StoryScreen';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { MainNavigator } from './src/navigation/MainNavigator';
import { MembershipScreen } from './src/screens/MembershipScreen';
import { CheckoutScreen } from './src/screens/CheckoutScreen';
import { OrdersScreen, OrderDetailScreen } from './src/screens/OrdersScreen';
import { AccountScreen } from './src/screens/AccountScreen';
import { CompletedActivitiesScreen } from './src/screens/CompletedActivitiesScreen';
import { HelpScreen } from './src/screens/HelpScreen';
import { FamilySharingScreen } from './src/screens/FamilySharingScreen';
import { PracticeTestScreen } from './src/screens/PracticeTestScreen';
import { isLocalPracticeTest } from './src/data/practiceTest';
import type { RootStackParamList } from './src/navigation/types';
import { colors } from './src/theme';
import { playTapSound, startSounds } from './src/features/sound/sounds';
import { APP_MAX_WIDTH } from './src/layout';
import { restoreSession } from './src/services/auth';
import { hasKakaoFamilyWebCallback, hasKakaoWebCallback, warmKakaoLoginServer, type KakaoSignIn } from './src/services/kakaoAuth';
import { getSession, setSession, useSession } from './src/services/session';
import { readStoredSession } from './src/services/sessionStorage';
import { syncPracticeHistory } from './src/services/syncPracticeHistory';
import { configureReminderPresentation } from './src/services/dailyReminder';

SplashScreen.preventAutoHideAsync().catch(() => {});

const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.white, primary: colors.ink },
};

function AppContent() {
  const insets = useSafeAreaInsets();
  const session = useSession();
  const navigation = useNavigationContainerRef<RootStackParamList>();
  const [checking, setChecking] = useState(true);
  const [restoreFailed, setRestoreFailed] = useState(false);
  const [familyEntry, setFamilyEntry] = useState(false);
  const signedIn = useCallback(({ session: nextSession, destination }: KakaoSignIn) => {
    setFamilyEntry(destination === 'family');
    setSession(nextSession);
  }, []);
  const checkSession = useCallback(async () => {
    setChecking(true);
    setRestoreFailed(false);
    try {
      if (!hasKakaoWebCallback()) await restoreSession();
    } catch {
      setRestoreFailed(true);
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => { void checkSession(); }, [checkSession]);
  useEffect(() => { if (session) setRestoreFailed(false); }, [session]);
  const owner = session?.user.id;
  useEffect(() => {
    if (!owner) return;
    function sync() { if (owner) void syncPracticeHistory(owner).catch(() => {}); }
    sync();
    const stateChange = AppState.addEventListener('change', state => { if (state === 'active') sync(); });
    if (Platform.OS === 'web') window.addEventListener('online', sync);
    return () => {
      stateChange.remove();
      if (Platform.OS === 'web') window.removeEventListener('online', sync);
    };
  }, [owner]);
  useEffect(() => {
    if (checking || !session || !familyEntry || !navigation.isReady()) return;
    navigation.navigate('Main', { screen: 'Profile' });
    navigation.navigate('FamilySharing', { entry: 'receive' });
    setFamilyEntry(false);
  }, [checking, familyEntry, navigation, session]);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    function recheckRestoredPage(event: PageTransitionEvent) {
      // Browser history can restore an earlier document with stale in-memory login state.
      if (event.persisted && getSession()?.accessToken !== readStoredSession()?.accessToken) window.location.reload();
    }
    window.addEventListener('pageshow', recheckRestoredPage);
    return () => window.removeEventListener('pageshow', recheckRestoredPage);
  }, []);

  if (checking) return <View style={styles.loading}>
    <ActivityIndicator color={colors.goldInk} accessibilityLabel="로그인 상태를 확인하고 있어요" />
  </View>;

  return <View onTouchStart={Platform.OS === 'web' ? undefined : playTapSound} style={[styles.canvas, { paddingLeft: insets.left, paddingRight: insets.right }]}>
    <View style={styles.app}>
      <NavigationContainer ref={navigation} theme={navigationTheme} documentTitle={{ formatter: () => '뇌춘시대' }}
        onReady={() => {
          if (session && hasKakaoFamilyWebCallback()) {
            navigation.navigate('Main', { screen: 'Profile' });
            navigation.navigate('FamilySharing');
          }
        }}>
        <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.white } }}>
          {session ? <>
          <Stack.Screen name="Main" component={MainNavigator} options={{ title: '뇌춘시대' }} />
          <Stack.Screen name="Story" component={StoryScreen} initialParams={{ step: 0 }} options={{ title: '추억우체국 이야기' }} />
          <Stack.Screen name="Feature" component={MembershipScreen} options={{ title: '이용권 안내', animation: 'slide_from_right' }} />
          <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: '이용권 확인', animation: 'slide_from_right' }} />
          <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: '주문·결제 내역', animation: 'slide_from_right' }} />
          <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: '주문 상세', animation: 'slide_from_right' }} />
          <Stack.Screen name="Account" component={AccountScreen} options={{ title: '내 정보 수정', animation: 'slide_from_right' }} />
          <Stack.Screen name="CompletedActivities" component={CompletedActivitiesScreen} options={{ title: '완료한 활동', animation: 'slide_from_right' }} />
          <Stack.Screen name="FamilySharing" component={FamilySharingScreen} options={{ title: '가족 알림', animation: 'slide_from_right' }} />
          <Stack.Screen name="Help" component={HelpScreen} options={{ title: '사용 도움말', animation: 'slide_from_right' }} />
          </> : <Stack.Screen name="Welcome" options={{ title: '뇌춘시대' }}>
            {() => <WelcomeScreen onSignedIn={signedIn} onRetrySession={restoreFailed ? checkSession : undefined} />}
          </Stack.Screen>}
        </Stack.Navigator>
      </NavigationContainer>
    </View>
  </View>;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ NotoSansKR_400Regular, NotoSansKR_500Medium, NotoSansKR_700Bold });
  const practiceTest = Platform.OS === 'web' && typeof window !== 'undefined' && isLocalPracticeTest(window.location);
  useEffect(startSounds, []);
  useEffect(() => { void configureReminderPresentation().catch(() => {}); }, []);
  useEffect(() => {
    if (practiceTest) return;
    let cancelWarmup: (() => void) | undefined;
    const warmup = () => {
      if (hasKakaoWebCallback() || readStoredSession()) return;
      cancelWarmup?.();
      cancelWarmup = warmKakaoLoginServer();
    };
    warmup();
    const appState = Platform.OS === 'android' ? AppState.addEventListener('change', state => {
      if (state === 'active') warmup();
    }) : undefined;
    return () => {
      appState?.remove();
      cancelWarmup?.();
    };
  }, [practiceTest]);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return <View style={styles.loading}><ActivityIndicator color={colors.goldInk} accessibilityLabel="화면을 준비하고 있어요" /></View>;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      {practiceTest
        ? <View style={styles.canvas}><View style={styles.app}><PracticeTestScreen /></View></View>
        : <AppContent />}
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.cream },
  canvas: { flex: 1, backgroundColor: '#E9EEE3', alignItems: 'center' },
  app: { flex: 1, width: '100%', maxWidth: APP_MAX_WIDTH, backgroundColor: colors.white, overflow: 'hidden' },
});
