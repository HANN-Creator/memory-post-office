import { StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../../components/AppIcon';
import { fonts } from '../../theme';
import type { PlacePickerMapProps } from './PlacePickerMap.types';

// The interactive map is provided by the native component on iOS and Android.
export function PlacePickerMap(_props: PlacePickerMapProps) {
  return <View style={styles.container}><AppIcon name="map" size={42} color="#738A66" />
    <Text style={styles.copy}>지도에서 장소를 고르는 기능은{ '\n' }iPhone·Android 앱에서 사용할 수 있어요.</Text>
  </View>;
}
const styles = StyleSheet.create({ container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, paddingTop: 120, gap: 16, backgroundColor: '#EAECDD' },
  copy: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: '#525D49', textAlign: 'center' } });
