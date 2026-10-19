import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect, useIsFocused, useScrollToTop } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { AppIcon, type IconName } from '../components/AppIcon';
import { homePreview, previewPostcards } from '../data/homePreview';
import { fonts } from '../theme';
import { useSession } from '../services/session';
import { dataService, type Summary } from '../services/data';
import { authErrorMessage } from '../services/auth';
import { ServiceNotice } from '../components/ServiceNotice';
import { WeatherBadge, WeatherSheet } from '../features/weather/WeatherCard';
import { useWeather } from '../features/weather/useWeather';
import { WeatherBackground } from '../features/weather/WeatherBackground';
import { weatherScene } from '../features/weather/scene';
import type { HomeStackScreenProps } from '../navigation/types';

type CardProps = { title: string; description: string; icon: IconName; onPress: () => void; variant: 'activity' | 'walk' };

function ActionCard({ title, description, icon, onPress, variant }: CardProps) {
  const activity = variant === 'activity';
  const { width } = useWindowDimensions();
  const compact = width < 360;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}, ${description}`} onPress={onPress}
      style={({ pressed }) => [styles.card, compact && styles.compactCard, activity ? styles.activityCard : styles.walkCard, pressed && styles.pressed]}>
      <View style={[styles.iconTile, compact && styles.compactIconTile, { backgroundColor: activity ? '#FFF7D7' : '#FFFFFF' }]}>
        <AppIcon name={icon} size={compact ? 30 : 34} color={activity ? '#A98035' : '#7D935A'} />
      </View>
      <View style={styles.cardCopy}>
        <Text style={[styles.cardTitle, { color: activity ? '#554629' : '#49583E' }]}>{title}</Text>
        <Text style={[styles.cardDescription, { color: activity ? '#6D5B36' : '#657052' }]}>{description}</Text>
      </View>
      <AppIcon name="chevron" size={compact ? 18 : 20} color={activity ? '#8B7139' : '#758463'} />
    </Pressable>
  );
}

export function HomeScreen({ navigation }: HomeStackScreenProps<'HomeOverview'>) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(width, 480) / 390;
  const scrollRef = useRef<ScrollView>(null);
  useScrollToTop(scrollRef);
  const [overlayHeight, setOverlayHeight] = useState(0);
  const weather = useWeather();
  const scene = weatherScene(weather.weather);
  const focused = useIsFocused();
  const [weatherOpen, setWeatherOpen] = useState(false);
  const session = useSession();
  const [summary, setSummary] = useState<Summary | null>(null); const [notice, setNotice] = useState('');
  useFocusEffect(useCallback(() => { let active = true; setSummary(null); setNotice(''); if (session) dataService.summary().then(value => { if (active) setSummary(value); }).catch(error => { if (active) setNotice(authErrorMessage(error)); }); return () => { active = false; }; }, [session]));
  const badgeLabel = session ? summary ? `활동 ${summary.completedActivities}회` : '나의 활동' : `우표 ${homePreview.stamps}장`;
  const postcardCount = session ? summary?.postcards : previewPostcards.length;
  // Larger system text can grow the header; move the decorative scene down with it.
  const artworkOffset = Math.max(0, overlayHeight - 228 * scale);

  return (
    <View style={styles.screen}>
    <ScrollView ref={scrollRef} style={styles.screen} showsVerticalScrollIndicator={false}
      accessibilityElementsHidden={weatherOpen} importantForAccessibility={weatherOpen ? 'no-hide-descendants' : 'auto'} aria-hidden={weatherOpen}>
      {focused && <StatusBar style={scene.statusBar} />}
      <View style={[styles.hero, { height: 424 * scale + artworkOffset, backgroundColor: scene.backgroundColor }]}>
        <WeatherBackground scene={scene} top={artworkOffset} height={424 * scale} />
        <View onLayout={(event) => setOverlayHeight(event.nativeEvent.layout.height)} style={{ paddingTop: Math.max(53 * scale, insets.top + 10), paddingHorizontal: 22 * scale }}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[styles.brand, { color: scene.ink }]}>추억우체국</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={session ? `${badgeLabel}, 활동 기록 보기` : `모은 우표 ${homePreview.stamps}장, 추억앨범 보기`} hitSlop={{ top: 4, bottom: 4 }} onPress={() => session ? navigation.navigate('History') : navigation.navigate('Album')}
              style={({ pressed }) => [styles.stamps, { minWidth: 152 * scale }, pressed && styles.pressed]}>
              <AppIcon name="envelope" size={21} color="#8D793D" />
              <Text style={styles.stampText}>{badgeLabel}</Text>
            </Pressable>
          </View>
          <WeatherBadge state={weather} scale={scale} onPress={() => setWeatherOpen(true)} />
          <View style={[styles.bubble, { marginTop: 19 * scale, width: 260 * scale, minHeight: 57 * scale }]}>
            <Text style={styles.greeting}>{session ? `${session.user.name}님, 반가워요!` : '오늘도 함께 시작해요!'}</Text>
            <View style={styles.tail} />
          </View>
        </View>
      </View>

      <View style={[styles.actions, { paddingHorizontal: 22 * scale }]}>
        <ActionCard title="오늘의 인지활동" description="그림 찾기 · 끝말잇기" icon="book" variant="activity"
          onPress={() => navigation.navigate('Activities')} />
        <ActionCard title="산책하기" description={session ? '오늘의 산책 코스 살펴보기' : `오늘 ${homePreview.steps.toLocaleString('ko-KR')}걸음`} icon="walk" variant="walk"
          onPress={() => navigation.navigate('Walk')} />
        <Pressable accessibilityRole="button" accessibilityLabel={`나의 추억 엽서 ${postcardCount ?? ''}${postcardCount === undefined ? '' : '장'} 보기`} onPress={() => navigation.navigate('Album')}
          style={({ pressed }) => [styles.albumLink, pressed && styles.pressed]}>
          <AppIcon name="album" color="#8E825C" />
          <Text style={styles.albumLabel}>나의 추억 엽서</Text>
          <Text style={styles.albumCount}>{postcardCount === undefined ? '보기' : `${postcardCount}장`}</Text>
          <AppIcon name="chevron" size={18} color="#8E825C" />
        </Pressable>
        <ServiceNotice message={notice} />
      </View>
    </ScrollView>
    <WeatherSheet state={weather} visible={weatherOpen} onClose={() => { weather.cancel(); setWeatherOpen(false); }} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  hero: { overflow: 'hidden', borderBottomLeftRadius: 26, borderBottomRightRadius: 26, backgroundColor: '#FFF0BF' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  brand: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: '#454D3D', includeFontPadding: false },
  stamps: { minHeight: 40, paddingVertical: 7, paddingHorizontal: 12, backgroundColor: '#FFFDF5', borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  stampText: { fontFamily: fonts.medium, fontSize: 16.5, lineHeight: 25, color: '#596045', includeFontPadding: false },
  bubble: { alignSelf: 'center', justifyContent: 'center', paddingVertical: 12, paddingHorizontal: 12, borderRadius: 19, backgroundColor: '#FFFAE7', borderWidth: 0.7, borderColor: '#E7D59B' },
  greeting: { fontFamily: fonts.bold, fontSize: 19.5, lineHeight: 30, textAlign: 'center', color: '#61502E', includeFontPadding: false },
  tail: { position: 'absolute', bottom: -11, alignSelf: 'center', width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderTopWidth: 12, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#FFFAE7' },
  actions: { paddingTop: 18, paddingBottom: 18, gap: 14 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 16, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 20, minHeight: 104 },
  compactCard: { gap: 10, paddingHorizontal: 14 },
  activityCard: { backgroundColor: '#FFDA76', minHeight: 110 },
  walkCard: { backgroundColor: '#EDF1DF', borderWidth: 1, borderColor: '#D8DFC3' },
  iconTile: { width: 54, height: 58, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  compactIconTile: { width: 44, height: 52 },
  cardCopy: { flex: 1, minWidth: 0, gap: 8 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 22.4, lineHeight: 32, includeFontPadding: false },
  cardDescription: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, includeFontPadding: false },
  albumLink: { minHeight: 52, marginTop: 4, borderRadius: 17, borderWidth: 1, borderColor: '#E9E2CF', backgroundColor: '#FFFBF1', flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  albumLabel: { flex: 1, fontFamily: fonts.medium, fontSize: 18, lineHeight: 26, color: '#5C604B', includeFontPadding: false },
  albumCount: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 26, color: '#8A703B', includeFontPadding: false },
  pressed: { opacity: 0.75 },
});
