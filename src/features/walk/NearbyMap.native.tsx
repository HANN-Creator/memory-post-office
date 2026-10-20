import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Circle, Polyline } from 'react-native-maps';
import { mapRegion } from './mapLocation';
import { mapAppearance } from './mapAppearance.native';
import { MapPin } from './MapPin.native';
import { nativeMapsAvailable } from './mapAvailability';
import { MapFallback } from './MapFallback';
import { AVOID_RADIUS_METERS } from './routeAvoidance';
import type { NearbyMapProps } from './NearbyMap.types';

export function NearbyMap(props: NearbyMapProps) {
  return nativeMapsAvailable ? <NativeNearbyMap {...props} /> : <MapFallback {...props} />;
}

function NativeNearbyMap({ position, places, avoidPlaces, detailed, topInset, recenterVersion, routeCoordinates }: NearbyMapProps) {
  const map = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  const [mapHeight, setMapHeight] = useState(0);
  const center = position ?? places[0] ?? avoidPlaces[0] ?? routeCoordinates?.[0];
  useEffect(() => {
    if (!ready || !mapHeight) return;
    const points = [...places, ...avoidPlaces, ...(position ? [position] : []), ...(routeCoordinates ?? [])];
    if (!points.length) return;
    // Give a single point a useful neighborhood scale, while keeping all pins clear of the controls.
    const region = mapRegion(points[0]);
    const bounds = points.length === 1 ? [
      { latitude: Math.min(90, region.latitude + region.latitudeDelta / 2), longitude: Math.min(180, region.longitude + region.longitudeDelta / 2) },
      { latitude: Math.max(-90, region.latitude - region.latitudeDelta / 2), longitude: Math.max(-180, region.longitude - region.longitudeDelta / 2) },
    ] : points;
    map.current?.fitToCoordinates(bounds, { edgePadding: { top: Math.min(topInset + 16, Math.max(16, mapHeight - 200)), right: 52, bottom: 104, left: 52 }, animated: true });
  }, [position, places, avoidPlaces, ready, mapHeight, topInset, recenterVersion, routeCoordinates]);
  if (!center) return null;
  return <View style={styles.container} onLayout={event => setMapHeight(event.nativeEvent.layout.height)}>
    <MapView ref={map} style={styles.map} initialRegion={mapRegion(center)} onMapReady={() => setReady(true)}
      accessibilityLabel="내 주변과 가고 싶은 곳, 피하고 싶은 길 지도. 두 손가락으로 확대하거나 지도를 움직일 수 있어요."
      {...mapAppearance(detailed)}>
      {routeCoordinates && routeCoordinates.length > 1 && <Polyline coordinates={routeCoordinates} strokeColor="#EFBF41" strokeWidth={6} lineCap="round" lineJoin="round" />}
      {position && position.accuracy !== null && position.accuracy > 0 && <Circle center={position} radius={position.accuracy}
        fillColor="rgba(115,138,102,0.10)" strokeColor="rgba(115,138,102,0.30)" strokeWidth={1} />}
      {position && <MapPin kind="current" coordinate={position} title={position.simulated ? '테스트 위치' : '확인한 현재 위치'} />}
      {places.map(place => <MapPin kind="visit" key={place.id} coordinate={place} title={place.name} />)}
      {avoidPlaces.map(place => <Circle key={`avoid-area-${place.id}`} center={place} radius={AVOID_RADIUS_METERS}
        fillColor="rgba(217,143,112,0.20)" strokeColor="rgba(180,96,62,0.70)" strokeWidth={1.5} />)}
      {avoidPlaces.map(place => <MapPin kind="avoid" key={place.id} coordinate={place} title={`피할 길 · ${place.name} · 반경 ${AVOID_RADIUS_METERS}m`} />)}
    </MapView>
  </View>;
}

const styles = StyleSheet.create({ container: { flex: 1 }, map: { width: '100%', height: '100%' } });
