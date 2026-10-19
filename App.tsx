import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { NotoSansKR_400Regular } from '@expo-google-fonts/noto-sans-kr/400Regular';
import { NotoSansKR_500Medium } from '@expo-google-fonts/noto-sans-kr/500Medium';
import { NotoSansKR_700Bold } from '@expo-google-fonts/noto-sans-kr/700Bold';
import * as SplashScreen from 'expo-splash-screen';
import { StoryScreen } from './src/screens/StoryScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { SignupScreen } from './src/screens/SignupScreen';
import { RecoveryScreen } from './src/screens/RecoveryScreen';
import { MainNavigator } from './src/navigation/MainNavigator';
import { WalkNavigator } from './src/navigation/WalkNavigator';
import { MembershipScreen } from './src/screens/MembershipScreen';
import { CheckoutScreen } from './src/screens/CheckoutScreen';
import { OrdersScreen, OrderDetailScreen } from './src/screens/OrdersScreen';
import { AccountScreen } from './src/screens/AccountScreen';
import { HelpScreen } from './src/screens/HelpScreen';
import { PostcardScreen } from './src/screens/PostcardScreen';
import { PostcardEditorScreen } from './src/screens/PostcardEditorScreen';
import { HistoryScreen } from './src/screens/HistoryScreen';
import type { RootStackParamList } from './src/navigation/types';
import { colors } from './src/theme';
import { startSounds } from './src/features/sound/sounds';

SplashScreen.preventAutoHideAsync().catch(() => {});

const Stack = createNativeStackNavigator<RootStackParamList>();
const navigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.white, primary: colors.ink },
};

export default function App() {
  const [fontsLoaded, fontError] = useFonts({ NotoSansKR_400Regular, NotoSansKR_500Medium, NotoSansKR_700Bold });
  useEffect(startSounds, []);

  useEffect(() => {
    if (fontsLoaded || fontError) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return <View style={styles.loading}><ActivityIndicator color={colors.goldInk} accessibilityLabel="화면을 준비하고 있어요" /></View>;
  }

  return (
    <SafeAreaProvider>
      <View style={styles.canvas}>
        <View style={styles.app}>
          <NavigationContainer theme={navigationTheme} documentTitle={{ formatter: () => '추억우체국' }}>
            <Stack.Navigator initialRouteName="Story" screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.white } }}>
              <Stack.Screen name="Story" component={StoryScreen} initialParams={{ step: 0 }} options={{ title: '추억우체국 이야기', statusBarHidden: true }} />
              <Stack.Screen name="Login" component={LoginScreen} options={{ title: '로그인', statusBarHidden: false, statusBarStyle: 'dark' }} />
              <Stack.Screen name="Signup" component={SignupScreen} options={{ title: '회원가입', animation: 'slide_from_right', statusBarHidden: false, statusBarStyle: 'dark' }} />
              <Stack.Screen name="Recovery" component={RecoveryScreen} options={{ title: '계정 찾기', animation: 'slide_from_right', statusBarHidden: false, statusBarStyle: 'dark' }} />
              <Stack.Screen name="Main" component={MainNavigator} options={{ title: '추억우체국', statusBarHidden: false, statusBarStyle: 'dark' }} />
              <Stack.Screen name="Walk" component={WalkNavigator} options={{ title: '산책하기', animation: 'slide_from_right', statusBarHidden: false, statusBarStyle: 'dark' }} />
              <Stack.Screen name="Feature" component={MembershipScreen} options={{ title: '이용권 안내', animation: 'slide_from_right', statusBarHidden: false, statusBarStyle: 'dark' }} />
              <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: '이용권 확인', animation: 'slide_from_right' }} />
              <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: '주문·결제 내역', animation: 'slide_from_right' }} />
              <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: '주문 상세', animation: 'slide_from_right' }} />
              <Stack.Screen name="Account" component={AccountScreen} options={{ title: '내 정보 수정', animation: 'slide_from_right' }} />
              <Stack.Screen name="Help" component={HelpScreen} options={{ title: '사용 도움말', animation: 'slide_from_right' }} />
              <Stack.Screen name="Postcard" component={PostcardScreen} options={{ title: '추억 엽서', animation: 'slide_from_right', statusBarHidden: false, statusBarStyle: 'dark' }} />
              <Stack.Screen name="PostcardEditor" component={PostcardEditorScreen} options={{ title: '엽서 쓰기', animation: 'slide_from_right' }} />
              <Stack.Screen name="History" component={HistoryScreen} options={{ title: '활동·산책 기록', animation: 'slide_from_right' }} />
            </Stack.Navigator>
          </NavigationContainer>
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.cream },
  canvas: { flex: 1, backgroundColor: colors.cream, alignItems: 'center' },
  app: { flex: 1, width: '100%', maxWidth: 480, backgroundColor: colors.white, overflow: 'hidden' },
});
