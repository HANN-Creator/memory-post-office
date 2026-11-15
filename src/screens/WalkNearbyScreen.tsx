import { useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { PrimaryButton } from '../components/PrimaryButton';
import { AppIcon } from '../components/AppIcon';
import { NearbyMap } from '../features/walk/NearbyMap';
import { MapBadge, MapControl, MapHeader, MapLegend, mapPalette } from '../features/walk/MapChrome';
import { useMapLocation } from '../features/walk/useMapLocation';
import { useWalk } from '../features/walk/WalkContext';
import { nativeMapsAvailable } from '../features/walk/mapAvailability';
import { AVOID_RADIUS_METERS } from '../features/walk/routeAvoidance';
import { fonts } from '../theme';
import type { WalkScreenProps } from '../navigation/types';

export function WalkNearbyScreen({ navigation }: WalkScreenProps<'WalkNearby'>) {
  const location = useMapLocation();
  const { selectedPlaces, selectedAvoidPlaces } = useWalk();
  const hasSelectedPoints = selectedPlaces.length > 0 || selectedAvoidPlaces.length > 0;
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [settingsError, setSettingsError] = useState('');
  const [detailed, setDetailed] = useState(false);
  const [recenterVersion, setRecenterVersion] = useState(0);
  const position = location.position;
  const updatedAt = position ? new Date(position.timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }) : '';
  const mapVisible = !!position || hasSelectedPoints;
  return <View style={styles.screen}>
    {focused && <StatusBar style="dark" />}
    <View style={styles.mapArea}>
      {mapVisible ? <NearbyMap position={position} places={selectedPlaces} avoidPlaces={selectedAvoidPlaces} detailed={detailed}
        topInset={insets.top + 134} recenterVersion={recenterVersion} /> : <View style={[styles.empty, { paddingTop: insets.top + 125 }]}>
        <View style={styles.emptyIcon}>{location.loading ? <ActivityIndicator size="large" color={mapPalette.sage} /> : <AppIcon name="map" size={42} color={mapPalette.sage} />}</View>
        <Text style={styles.emptyTitle}>{location.loading ? '우리 동네를 찾고 있어요' : '가까운 곳부터, 가볍게'}</Text>
        <Text style={styles.emptyCopy}>{location.loading ? '현재 위치를 확인하고 있어요.' : '현재 위치를 확인하면\n주변의 길을 살펴볼 수 있어요.'}</Text>
      </View>}
      <MapHeader title="우리 동네 산책" subtitle="내 주변과 내가 고른 장소" onBack={() => navigation.goBack()} detailed={detailed} setDetailed={setDetailed} />
      {mapVisible && nativeMapsAvailable && <View style={styles.mapControls}><MapControl icon="expand" label="전체 보기" onPress={() => setRecenterVersion(value => value + 1)} /></View>}
    </View>
    <View style={[styles.card, { paddingBottom: Math.max(20, insets.bottom + 8), maxHeight: height * 0.48 }]}>
      <View style={styles.cardHeading}><View style={styles.cardHeadingCopy}>
        <Text style={styles.eyebrow}>오늘의 산책 지도</Text>
        <Text style={styles.cardTitle}>{hasSelectedPoints ? '내가 고른 산책길' : '어디로 걸어볼까요?'}</Text>
      </View><MapBadge kind="visit" /></View>
      <ScrollView style={styles.cardScroll} contentContainerStyle={styles.cardContent} showsVerticalScrollIndicator={false}>
        <MapLegend />
        {hasSelectedPoints && <View style={styles.placeChips}>
          {selectedPlaces.map(place => <View key={place.id} style={styles.placeChip}><AppIcon name="heart" size={15} color="#856525" /><Text style={styles.chipLabel}>{place.name}</Text></View>)}
          {selectedAvoidPlaces.map(place => <View key={place.id} style={[styles.placeChip, styles.avoidChip]}><AppIcon name="close" size={15} color="#9F5B49" /><Text style={styles.chipLabel}>{place.name}</Text></View>)}
        </View>}
        {position && <View style={styles.locationLine}><View style={styles.liveDot} /><Text style={styles.locationLabel}>{position.simulated ? '테스트 위치' : '현재 위치'} 확인 · {updatedAt}</Text></View>}
        {!hasSelectedPoints && <Text style={styles.body}>{mapVisible ? nativeMapsAvailable ? '지도를 움직여 천천히 둘러보세요.' : '위의 지도 열기 버튼으로 주변을 확인해요.' : '현재 위치를 확인해 주변을 살펴보세요.'}</Text>}
        {position?.accuracy !== null && position?.accuracy !== undefined && position.accuracy > 100 && <Text style={styles.body}>위치 오차가 커 주변 범위를 넓게 표시했어요.</Text>}
        {selectedAvoidPlaces.length > 0 && <Text style={styles.body}>× 핀 주변 {AVOID_RADIUS_METERS}m는 회피 구역이에요. 이 안을 지나는 경로와 회피 여부를 확인할 수 없는 경로는 추천에서 제외해요.</Text>}
        {!!location.error && <Text accessibilityRole="alert" style={styles.error}>{location.error}</Text>}
        {!!settingsError && <Text accessibilityRole="alert" style={styles.error}>{settingsError}</Text>}
        {location.settings && Platform.OS !== 'web' && <Pressable accessibilityRole="button" onPress={() => { setSettingsError(''); void Linking.openSettings().catch(() => setSettingsError('기기 설정에서 위치 접근을 허용해 주세요.')); }} style={styles.settings}><Text style={styles.link}>위치 설정 열기</Text></Pressable>}
      </ScrollView>
      <PrimaryButton title={location.loading ? '위치 확인 중' : position ? '현재 위치 다시 확인' : '현재 위치로 지도 보기'} busy={location.loading}
        style={styles.primary} onPress={() => { setSettingsError(''); void location.refresh(); }} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#EAECDD' },
  mapArea: { flex: 1, minHeight: 220 },
  mapControls: { position: 'absolute', right: 16, bottom: 38 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, paddingBottom: 26, gap: 14, backgroundColor: '#EAECDD' },
  emptyIcon: { width: 88, height: 88, backgroundColor: '#F8F8ED', borderRadius: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#DCE2CB' },
  emptyTitle: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: mapPalette.ink },
  emptyCopy: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, color: mapPalette.muted, textAlign: 'center' },
  card: { paddingHorizontal: 22, paddingTop: 19, gap: 13, backgroundColor: mapPalette.paper, borderTopLeftRadius: 30, borderTopRightRadius: 30,
    shadowColor: '#4F5A3E', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 14, elevation: 5 },
  cardHeading: { width: '100%', maxWidth: 760, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardHeadingCopy: { flex: 1 },
  eyebrow: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 21, color: mapPalette.muted },
  cardTitle: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 34, color: mapPalette.ink },
  cardScroll: { width: '100%', maxWidth: 760, alignSelf: 'center', flexGrow: 0, flexShrink: 1 },
  cardContent: { gap: 12, paddingBottom: 2 },
  placeChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  placeChip: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 13, backgroundColor: '#FFF0BD', maxWidth: '100%' },
  avoidChip: { backgroundColor: '#FBE3D9' },
  chipLabel: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 24, color: mapPalette.ink, flexShrink: 1 },
  locationLine: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: mapPalette.sage },
  locationLabel: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 21, color: mapPalette.muted },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, color: mapPalette.muted },
  error: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 24, color: '#A03B2E' },
  settings: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  link: { fontFamily: fonts.medium, fontSize: 15, color: '#806221', textDecorationLine: 'underline' },
  primary: { width: '100%', maxWidth: 760, alignSelf: 'center', borderRadius: 19, minHeight: 54, backgroundColor: '#F5D275' },
});
