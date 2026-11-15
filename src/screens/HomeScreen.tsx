import { useCallback, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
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
import { useAppLayout } from '../layout';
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
  const { width, fontScale } = useAppLayout(true);
  const wide = width >= 720 && fontScale <= 1.25;
  const tabletPortrait = width < 880;
  const tabletHeroHeight = Math.max(330, Math.min(420, (width - 48) * 0.42 * 1104 / 1024));
  const heroWidth = Math.min(width, 560);
  const insets = useSafeAreaInsets();
  const scale = Math.min(heroWidth, 480) / 390;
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
      {focused && <StatusBar style={scene.statusBar} />}
      {wide ? <ScrollView ref={scrollRef} style={styles.screen} contentContainerStyle={[styles.tabletPage, { paddingTop: Math.max(36, insets.top + 16) }]}
        showsVerticalScrollIndicator={false} accessibilityElementsHidden={weatherOpen} importantForAccessibility={weatherOpen ? 'no-hide-descendants' : 'auto'} aria-hidden={weatherOpen}>
        <View style={styles.tabletTop}>
          <Text style={styles.tabletBrand}>추억우체국</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={session ? `${badgeLabel}, 활동 기록 보기` : `모은 우표 ${homePreview.stamps}장, 추억앨범 보기`}
            onPress={() => session ? navigation.navigate('History') : navigation.navigate('Album')}
            style={({ pressed }) => [styles.tabletStamps, pressed && styles.pressed]}>
            <AppIcon name="envelope" size={20} color="#8D793D" />
            <Text style={styles.tabletStampText}>{badgeLabel}</Text>
          </Pressable>
        </View>
        <View style={styles.tabletIntro}>
          <View style={styles.tabletIntroCopy}>
            <Text accessibilityRole="header" style={styles.tabletGreeting}>오늘은 무엇을 해볼까요?</Text>
            <Text style={styles.tabletLead}>하고 싶은 일을 골라 나만의 하루를 채워보세요.</Text>
          </View>
        </View>
        <View style={[styles.tabletHero, { height: tabletHeroHeight, backgroundColor: scene.backgroundColor }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="오늘의 인지활동, 그림 찾기와 끝말잇기 시작하기" onPress={() => navigation.navigate('Activities')}
            style={({ pressed }) => [styles.tabletHeroCopy, pressed && styles.pressed]}>
            <View style={styles.tabletHeroWords}>
              <Text style={[styles.tabletHeroTitle, { color: scene.ink }]}>오늘의 인지활동</Text>
              <Text style={[styles.tabletHeroDescription, { color: scene.ink }]}>그림을 살피고 낱말을 떠올리며{ '\n' }즐겁게 기억을 나눠요.</Text>
            </View>
            <View style={styles.tabletHeroButton}><Text style={styles.tabletHeroButtonText}>활동 시작하기</Text><AppIcon name="chevron" size={21} color="#665024" /></View>
          </Pressable>
          <View style={styles.tabletArtwork}>
            <WeatherBackground scene={scene} top={-tabletHeroHeight * 0.22} height={tabletHeroHeight * 1.22} />
            <View style={styles.tabletWeather}><WeatherBadge state={weather} scale={0.85} onPress={() => setWeatherOpen(true)} /></View>
            <View style={[styles.tabletBubble, { top: tabletHeroHeight * 0.28 }]} pointerEvents="none">
              <Text style={styles.tabletBubbleText}>{session ? `${session.user.name}님, 반가워요!` : '오늘도 함께 시작해요!'}</Text>
              <View style={styles.tabletBubbleTail} />
            </View>
          </View>
        </View>
        <View style={[styles.tabletFollowUps, tabletPortrait && styles.tabletFollowUpsPortrait]}>
          <Pressable accessibilityRole="button" accessibilityLabel="산책하기, 산책 준비 화면으로 이동" onPress={() => navigation.navigate('Walk')}
            style={({ pressed }) => [styles.tabletFollowCard, styles.tabletWalk, tabletPortrait && styles.tabletFollowCardPortrait, pressed && styles.pressed]}>
            <View style={styles.tabletFollowCopy}>
              <Text style={styles.tabletFollowTitle}>산책하기</Text>
              <Text style={styles.tabletFollowDescription}>{session ? '오늘의 산책 코스 살펴보기' : `오늘 ${homePreview.steps.toLocaleString('ko-KR')}걸음`}</Text>
              <Text style={styles.tabletFollowLink}>산책 준비하기  →</Text>
            </View>
            <Image source={require('../../assets/images/story-walk.png')} resizeMode="cover" accessible={false} style={styles.tabletFollowImage} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`나의 추억 엽서 ${postcardCount ?? ''}장 보기`} onPress={() => navigation.navigate('Album')}
            style={({ pressed }) => [styles.tabletFollowCard, styles.tabletAlbum, tabletPortrait && styles.tabletFollowCardPortrait, pressed && styles.pressed]}>
            <Image source={require('../../assets/images/story-post-office.png')} resizeMode="cover" accessible={false} style={styles.tabletFollowImage} />
            <View style={styles.tabletFollowCopy}>
              <Text style={styles.tabletFollowTitle}>나의 추억 엽서</Text>
              <Text style={styles.tabletFollowDescription}>{postcardCount === undefined ? '엽서를 살펴보세요' : `${postcardCount}장의 엽서가 기다려요`}</Text>
              <Text style={styles.tabletFollowLink}>엽서 보기  →</Text>
            </View>
          </Pressable>
        </View>
        <ServiceNotice message={notice} />
      </ScrollView> : <ScrollView ref={scrollRef} style={styles.screen} contentContainerStyle={width > 560 ? styles.centeredContent : undefined} showsVerticalScrollIndicator={false}
        accessibilityElementsHidden={weatherOpen} importantForAccessibility={weatherOpen ? 'no-hide-descendants' : 'auto'} aria-hidden={weatherOpen}>
      <View style={[styles.hero, { width: heroWidth, height: 424 * scale + artworkOffset, backgroundColor: scene.backgroundColor }]}>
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

      <View style={[styles.actions, { width: heroWidth, paddingHorizontal: 22 * scale }]}>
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
      </ScrollView>}
    <WeatherSheet state={weather} visible={weatherOpen} onClose={() => { weather.cancel(); setWeatherOpen(false); }} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  centeredContent: { alignItems: 'center' },
  tabletPage: { width: '100%', paddingHorizontal: 24, paddingBottom: 36 },
  tabletTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 20 },
  tabletBrand: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 35, color: '#454D3D' },
  tabletStamps: { minHeight: 46, paddingHorizontal: 16, borderRadius: 23, flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: '#F4EBCB' },
  tabletStampText: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: '#66592F' },
  tabletIntro: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 24, marginTop: 24, marginBottom: 24 },
  tabletIntroCopy: { flex: 1, minWidth: 0 },
  tabletGreeting: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 43, color: '#444C3C' },
  tabletLead: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 27, color: '#656D5B', marginTop: 4 },
  tabletHero: { width: '100%', flexDirection: 'row', borderRadius: 27, overflow: 'hidden' },
  tabletHeroCopy: { width: '48%', padding: 28, justifyContent: 'space-between' },
  tabletHeroWords: { gap: 14 },
  tabletHeroTitle: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 48 },
  tabletHeroDescription: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 30 },
  tabletHeroButton: { minHeight: 56, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 22, borderRadius: 19, backgroundColor: '#FFDA76' },
  tabletHeroButtonText: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27, color: '#5C4822' },
  tabletArtwork: { width: '52%', height: '100%', overflow: 'hidden' },
  tabletWeather: { position: 'absolute', top: 8, left: 16, right: 16 },
  tabletBubble: { position: 'absolute', alignSelf: 'center', width: 280, maxWidth: '90%', minHeight: 66, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: '#E7D59B', backgroundColor: '#FFFAE7' },
  tabletBubbleText: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 29, textAlign: 'center', color: '#61502E' },
  tabletBubbleTail: { position: 'absolute', bottom: -12, alignSelf: 'center', width: 0, height: 0, borderLeftWidth: 9, borderRightWidth: 9, borderTopWidth: 13, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: '#FFFAE7' },
  tabletFollowUps: { flexDirection: 'row', gap: 16, marginTop: 16 },
  tabletFollowUpsPortrait: { flexDirection: 'column' },
  tabletFollowCard: { flex: 1, height: 170, flexDirection: 'row', overflow: 'hidden', borderRadius: 23 },
  tabletFollowCardPortrait: { flex: 0, width: '100%' },
  tabletWalk: { backgroundColor: '#E8EEDC' },
  tabletAlbum: { backgroundColor: '#F9F0D4' },
  tabletFollowCopy: { flex: 1, minWidth: 0, paddingHorizontal: 24, paddingVertical: 17, justifyContent: 'center', gap: 7 },
  tabletFollowTitle: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 35, color: '#4E5746' },
  tabletFollowDescription: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: '#66715D' },
  tabletFollowLink: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 23, color: '#5E6D4E' },
  tabletFollowImage: { width: '34%', height: '100%' },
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
