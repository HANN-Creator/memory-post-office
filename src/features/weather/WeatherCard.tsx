import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { AppIcon } from '../../components/AppIcon';
import { fonts } from '../../theme';
import { WEATHER_SOURCE_URL, weatherTimeLabel, type WeatherIconName } from './weather';
import type { useWeather } from './useWeather';

type WeatherState = ReturnType<typeof useWeather>;

function WeatherIcon({ name }: { name: WeatherIconName }) {
  if (name === 'sun') return <AppIcon name="sun" size={28} color="#B37F19" />;
  return <Svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="#65776C" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {name === 'moon' ? <Path d="M20 15A8.5 8.5 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z" />
      : name === 'unknown' ? <><Circle cx={12} cy={12} r={9} /><Path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .6-1.5 1-1.5 2M12 16h.01" /></>
        : <>
          <Path d="M5 15a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 15 6a4.5 4.5 0 1 1 3.5 9H5Z" />
          {name === 'rain' && <Path d="m7 18-1 3m6-3-1 3m6-3-1 3" />}
          {name === 'snow' && <Path d="M7 18v4m-2-2h4m7-2v4m-2-2h4" />}
          {name === 'fog' && <Path d="M3 18h18M6 21h12" />}
          {name === 'storm' && <Path d="m13 15-4 4h4l-2 4 6-6h-4l2-2" stroke="#AC7919" />}
        </>}
  </Svg>;
}

export function WeatherBadge({ state, onPress, scale }: { state: WeatherState; onPress: () => void; scale: number }) {
  const { weather, place, loading, error, phase } = state;
  const title = weather ? `${weather.temperature}°  ${weather.description}` : phase === 'locating' ? '위치 확인 중' : loading ? '날씨 불러오는 중' : '내 주변 날씨';
  const detail = weather && place ? place.name : error ? '위치·날씨 다시 확인' : '현재 위치로 확인하기';
  return <Pressable accessibilityRole="button" accessibilityLabel={`${weather ? `${place?.name} 날씨, ${weather.temperature}도 ${weather.description}` : title}${error ? ', 정보를 확인하지 못했습니다' : ''}, 현재 위치로 날씨 확인`}
    onPress={onPress} style={({ pressed }) => [styles.badge, { marginTop: 15 * scale }, pressed && styles.pressed]}>
    {loading && !weather ? <ActivityIndicator color="#8C7028" size="small" /> : <WeatherIcon name={weather?.icon ?? 'unknown'} />}
    <View style={styles.badgeCopy}><Text style={styles.temperature}>{title}</Text><Text style={styles.caption}>{detail}</Text></View>
    <AppIcon name="chevron" size={17} color="#8C825E" />
  </Pressable>;
}

export function WeatherSheet({ state, visible, onClose }: { state: WeatherState; visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [linkError, setLinkError] = useState('');
  const { weather, place, loading, error, phase } = state;

  useEffect(() => {
    setLinkError('');
  }, [visible]);

  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
    <View style={styles.modalRoot}>
      <Pressable accessibilityRole="button" accessibilityLabel="날씨 창 닫기" style={styles.scrim} onPress={onClose} />
      <View accessibilityViewIsModal style={[styles.sheet, { paddingBottom: Math.max(24, insets.bottom + 16) }]}>
        <View style={styles.heading}><Text accessibilityRole="header" style={styles.headingText}>오늘의 날씨</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={onClose} style={styles.close}><AppIcon name="close" color="#555652" /></Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.summary}>
            <Text style={styles.placeName}>{place?.name ?? '내 주변 날씨'}</Text>
            <View style={styles.reading}><WeatherIcon name={weather?.icon ?? 'unknown'} /><Text style={styles.readingText}>{weather ? `${weather.temperature}°  ${weather.description}` : phase === 'locating' ? '위치 확인 중…' : loading ? '날씨 불러오는 중…' : error ? '날씨를 확인하지 못했어요' : '위치를 확인해 주세요'}</Text></View>
            {weather && <Text style={styles.body}>{weatherTimeLabel(weather)} 기준</Text>}
            {!weather && !loading && !error && <Text style={styles.body}>현재 위치를 확인하면 근처 날씨를 알려드려요.</Text>}
          </View>
          <View style={styles.locationSection}>
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: loading }} disabled={loading} onPress={() => void state.useCurrentLocation()}
              style={({ pressed }) => [styles.locationButton, loading && styles.disabled, pressed && styles.pressed]}>
              {loading && <ActivityIndicator color="#65512A" />}<Text style={styles.buttonText}>{phase === 'locating' ? '위치 확인 중…' : loading ? '날씨 불러오는 중…' : '현재 위치 사용'}</Text>
            </Pressable>
            <Text style={styles.body}>허용하면 현재 지역명을 확인하고, 대략적인 위치를 Open-Meteo에 보내 날씨를 불러와요.</Text>
            {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          </View>
          <Text style={styles.body}>사용 후에는 홈에서 약 15분마다 위치와 날씨를 갱신해요. 실제 주변 상황과 다를 수 있어요.</Text>
          <Pressable accessibilityRole="link" accessibilityLabel="날씨 제공 Open-Meteo, 출처 웹사이트 열기" style={styles.source}
            onPress={() => { setLinkError(''); void Linking.openURL(WEATHER_SOURCE_URL).catch(() => setLinkError('출처 페이지를 열지 못했어요. 잠시 후 다시 시도해 주세요.')); }}>
            <Text style={styles.sourceText}>날씨 제공: Open-Meteo · CC BY 4.0</Text>
          </Pressable>
          {!!linkError && <Text accessibilityRole="alert" style={styles.error}>{linkError}</Text>}
        </ScrollView>
      </View>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  badge: { minHeight: 62, maxWidth: '100%', alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 23, backgroundColor: '#FFFDF5' },
  badgeCopy: { flexShrink: 1 },
  temperature: { fontFamily: fonts.bold, fontSize: 19.5, lineHeight: 30, color: '#53573E', includeFontPadding: false },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 20, color: '#62694E' },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(35,35,29,0.3)' },
  sheet: { backgroundColor: '#FFFDF8', borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 22, paddingTop: 12, maxHeight: '90%', width: '100%', maxWidth: 480, alignSelf: 'center' },
  heading: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  headingText: { flex: 1, fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#4D5644' },
  close: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  content: { gap: 13, paddingBottom: 4 },
  summary: { padding: 16, borderRadius: 18, backgroundColor: '#F2F4EC', gap: 7 },
  placeName: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: '#596045' },
  reading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  readingText: { flex: 1, fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: '#4D5644' },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: '#62694E' },
  error: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 24, color: '#A03B2E' },
  buttonText: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 26, color: '#65512A' },
  locationSection: { gap: 7 },
  locationButton: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, backgroundColor: '#FFDA76', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9 },
  source: { minHeight: 48, justifyContent: 'center' },
  sourceText: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: '#786023', textDecorationLine: 'underline' },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.6 },
});
