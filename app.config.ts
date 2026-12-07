import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => {
  const androidGoogleMapsApiKey = process.env.GOOGLE_MAPS_ANDROID_API_KEY?.trim();
  return {
    ...config,
    name: config.name ?? '뇌춘시대',
    slug: config.slug ?? 'memory-post-office',
    plugins: [
      ...(config.plugins ?? []),
      ['react-native-maps', { androidGoogleMapsApiKey }],
      ['./plugins/withApiNetworkSecurity.cjs', {
        apiUrl: process.env.EXPO_PUBLIC_API_URL,
        allowLocalHttp: process.env.ALLOW_LOCAL_API_HTTP === 'true',
      }],
      ['./plugins/withKakaoShare.cjs', { nativeAppKey: process.env.EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY?.trim() }],
    ],
    extra: { ...config.extra, maps: { androidConfigured: !!androidGoogleMapsApiKey } },
  };
};
