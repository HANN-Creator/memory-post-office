import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text } from 'react-native';
import { AppIcon } from '../../components/AppIcon';
import { PrimaryButton } from '../../components/PrimaryButton';
import { fonts } from '../../theme';
import { mapWebUrl } from './mapLocation';
import type { NearbyMapProps } from './NearbyMap.types';

// Metro selects NearbyMap.native.tsx on iOS/Android; web never loads the native SDK.
export function NearbyMap({ position, places, avoidPlaces }: NearbyMapProps) {
  const [error, setError] = useState('');
  return <ScrollView contentContainerStyle={styles.container}>
    <AppIcon name="map" size={48} color="#738A66" />
    <Text style={styles.copy}>브라우저에서는 지도 창을 열어{ '\n' }주변을 살펴볼 수 있어요.</Text>
    {position && <PrimaryButton title="현재 위치 지도 열기" onPress={() => { setError(''); void Linking.openURL(mapWebUrl(position)).catch(() => setError('지도를 열지 못했어요. 다시 눌러 주세요.')); }} />}
    {places.map(place => <PrimaryButton key={place.id} title={`${place.name} 지도 열기`} onPress={() => { setError(''); void Linking.openURL(mapWebUrl(place)).catch(() => setError('지도를 열지 못했어요. 다시 눌러 주세요.')); }} />)}
    {avoidPlaces.map(place => <PrimaryButton key={place.id} title={`피할 길 · ${place.name} 지도 열기`} onPress={() => { setError(''); void Linking.openURL(mapWebUrl(place)).catch(() => setError('지도를 열지 못했어요. 다시 눌러 주세요.')); }} />)}
    {!!error && <Text accessibilityRole="alert" style={styles.copy}>{error}</Text>}
  </ScrollView>;
}
const styles = StyleSheet.create({ container: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingTop: 120, gap: 20, backgroundColor: '#EAECDD' },
  copy: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: '#525D49' } });
