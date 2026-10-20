import { useState } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../../components/AppIcon';
import { PrimaryButton } from '../../components/PrimaryButton';
import { fonts } from '../../theme';
import { mapWebUrl } from './mapLocation';
import type { NearbyMapProps } from './NearbyMap.types';

export function MapFallback({ position, places, avoidPlaces }: Pick<NearbyMapProps, 'position' | 'places' | 'avoidPlaces'>) {
  const [error, setError] = useState('');
  const points = [
    ...(position ? [{ ...position, id: 'current', name: '현재 위치' }] : []),
    ...places, ...avoidPlaces.map(place => ({ ...place, name: `피할 길 · ${place.name}` })),
  ];
  return <ScrollView contentContainerStyle={styles.container}>
    <AppIcon name="map" size={48} color="#738A66" />
    <Text style={styles.copy}>{Platform.OS === 'web' ? '브라우저에서는 지도 창을 열어\n주변을 살펴볼 수 있어요.' : '이 버전의 앱 안 지도는 준비 중이에요.\n외부 지도에서 주변을 살펴볼 수 있어요.'}</Text>
    {points.map(point => <PrimaryButton key={point.id} title={`${point.name} 지도 열기`} onPress={() => {
      setError(''); void Linking.openURL(mapWebUrl(point)).catch(() => setError('지도를 열지 못했어요. 다시 눌러 주세요.'));
    }} />)}
    {!!error && <Text accessibilityRole="alert" style={styles.copy}>{error}</Text>}
  </ScrollView>;
}

export function PlacePickerUnavailable() {
  return <View style={styles.container}><AppIcon name="map" size={42} color="#738A66" />
    <Text style={styles.copy}>{Platform.OS === 'web' ? '지도에서 장소를 고르는 기능은\niPhone·Android 앱에서 사용할 수 있어요.' : '이 버전의 지도에서 장소 고르기는\n아직 준비 중이에요.'}</Text>
  </View>;
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, paddingTop: 150, gap: 20, backgroundColor: '#EAECDD' },
  copy: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: '#525D49', textAlign: 'center' },
});
