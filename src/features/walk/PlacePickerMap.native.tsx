import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Circle } from 'react-native-maps';
import { mapRegion } from './mapLocation';
import { mapAppearance } from './mapAppearance.native';
import { MapPin } from './MapPin.native';
import { nativeMapsAvailable } from './mapAvailability';
import { PlacePickerUnavailable } from './MapFallback';
import { AVOID_RADIUS_METERS } from './routeAvoidance';
import { isPlaceCoordinate, type PlaceCoordinate } from './places';
import type { PlacePickerMapProps } from './PlacePickerMap.types';

// A country-wide viewport is only a starting view, not a selected destination or GPS fallback.
const initialRegion = { latitude: 36.3, longitude: 127.8, latitudeDelta: 7, longitudeDelta: 7 };

export function PlacePickerMap(props: PlacePickerMapProps) {
  return nativeMapsAvailable ? <NativePlacePickerMap {...props} /> : <PlacePickerUnavailable />;
}

function NativePlacePickerMap({ position, coordinate, recenterVersion, onSelect, kind, detailed }: PlacePickerMapProps) {
  const avoid = kind === 'avoid';
  const map = useRef<MapView>(null);
  const touched = useRef(false);
  const lastRecenter = useRef(recenterVersion);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready || !position) return;
    if (!touched.current || recenterVersion !== lastRecenter.current) map.current?.animateToRegion(mapRegion(position), 350);
    lastRecenter.current = recenterVersion;
  }, [position, recenterVersion, ready]);
  function select(point: PlaceCoordinate) {
    if (!isPlaceCoordinate(point)) return;
    touched.current = true;
    onSelect({ latitude: point.latitude, longitude: point.longitude });
  }
  return <View style={styles.container} onTouchStart={() => { touched.current = true; }}>
    <MapView ref={map} style={styles.map} initialRegion={position ? mapRegion(position) : initialRegion}
      onMapReady={() => setReady(true)} onPress={event => select(event.nativeEvent.coordinate)}
      onLongPress={event => select(event.nativeEvent.coordinate)} onPoiClick={event => select(event.nativeEvent.coordinate)}
      accessibilityLabel={`${avoid ? '피하고 싶은 길' : '장소'} 선택 지도. 원하는 곳을 눌러 핀을 놓으세요. 핀을 길게 눌러 끌면 위치를 바꿀 수 있어요.`}
      {...mapAppearance(detailed)}>
      {position && <MapPin kind="current" coordinate={position} title={position.simulated ? '테스트 위치' : '확인한 현재 위치'}
        onPress={() => select(position)} />}
      {coordinate && avoid && <Circle center={coordinate} radius={AVOID_RADIUS_METERS}
        fillColor="rgba(217,143,112,0.20)" strokeColor="rgba(180,96,62,0.70)" strokeWidth={1.5} />}
      {coordinate && <MapPin kind={kind} coordinate={coordinate} title={avoid ? `피하고 싶은 길 · 반경 ${AVOID_RADIUS_METERS}m` : '내가 선택한 장소'} draggable
        onDragEnd={event => select(event.nativeEvent.coordinate)} />}
    </MapView>
  </View>;
}
const styles = StyleSheet.create({ container: { flex: 1 }, map: { width: '100%', height: '100%' } });
