import { Platform } from 'react-native';
import type { MapViewProps, MapStyleElement } from 'react-native-maps';

// Apple Maps supports mutedStandard; custom JSON colors apply to Google Maps on Android.
const warmMapStyle: MapStyleElement[] = [
  { elementType: 'geometry', stylers: [{ color: '#F4F0E4' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6B705E' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#FBF9F1' }] },
  { featureType: 'landscape.natural', elementType: 'geometry', stylers: [{ color: '#E6EAD8' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#D7E1BF' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#BCD5CF' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#FFFEFA' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#E9D8AC' }] },
  { featureType: 'road', elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', elementType: 'labels', stylers: [{ visibility: 'off' }] },
];

export function mapAppearance(detailed: boolean): Partial<MapViewProps> {
  return {
    mapType: Platform.OS === 'ios' && !detailed ? 'mutedStandard' : 'standard',
    customMapStyle: Platform.OS === 'android' && !detailed ? warmMapStyle : undefined,
    userInterfaceStyle: 'light', showsPointsOfInterests: detailed, showsBuildings: detailed,
    showsIndoors: false, showsTraffic: false, showsCompass: false, showsScale: true,
    showsMyLocationButton: false, toolbarEnabled: false, pitchEnabled: false, rotateEnabled: false,
    loadingEnabled: true, loadingBackgroundColor: '#EAECDD', loadingIndicatorColor: '#738A66',
  };
}
