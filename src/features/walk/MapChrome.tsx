import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon, type IconName } from '../../components/AppIcon';
import { fonts } from '../../theme';
import { nativeMapsAvailable } from './mapAvailability';

export const mapPalette = { paper: '#FFFCF4', ink: '#48563E', muted: '#747C68', line: '#E6E4D6', sage: '#738A66', gold: '#F5CC65', coral: '#F2B29D' };

export function MapHeader({ title, subtitle, detailed, setDetailed, onBack }: {
  title: string; subtitle: string; detailed: boolean; setDetailed: (value: boolean) => void; onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  return <View pointerEvents="box-none" style={[styles.header, { paddingTop: Math.max(12, insets.top) + 8 }]}>
    <View style={styles.headerRow} pointerEvents="box-none">
      <Pressable accessibilityRole="button" accessibilityLabel="이전 화면으로 돌아가기" onPress={onBack} style={({ pressed }) => [styles.back, pressed && styles.pressed]}><AppIcon name="back" color={mapPalette.ink} /></Pressable>
      <View style={styles.titleCard}><Text accessibilityRole="header" style={styles.title}>{title}</Text><Text style={styles.subtitle}>{subtitle}</Text></View>
    </View>
    {nativeMapsAvailable && <View accessibilityRole="radiogroup" accessibilityLabel="지도 표시 방식" style={styles.styleSwitch}>
      {[false, true].map(value => <Pressable key={String(value)} accessibilityRole="radio" accessibilityLabel={value ? '자세한 지도' : '간단한 지도'} accessibilityState={{ checked: detailed === value }} onPress={() => setDetailed(value)} style={[styles.styleOption, detailed === value && styles.styleSelected]}>
        <Text style={[styles.styleLabel, detailed === value && styles.styleLabelSelected]}>{value ? '자세히' : '간단히'}</Text>
      </Pressable>)}
    </View>}
  </View>;
}

export function MapControl({ icon, label, onPress, busy = false, disabled = false }: { icon: IconName; label: string; onPress: () => void; busy?: boolean; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: busy || disabled, busy }} disabled={busy || disabled} onPress={onPress}
    style={({ pressed }) => [styles.control, pressed && styles.pressed, disabled && { opacity: 0.5 }]}>
    {busy ? <ActivityIndicator color={mapPalette.sage} /> : <AppIcon name={icon} size={22} color={mapPalette.ink} />}
    <Text style={styles.controlLabel}>{label}</Text>
  </Pressable>;
}

export function MapBadge({ kind, small = false }: { kind: 'current' | 'visit' | 'avoid'; small?: boolean }) {
  return <View style={[styles.badge, { backgroundColor: kind === 'visit' ? '#FFF0BD' : kind === 'avoid' ? '#FBE3D9' : '#E7EEDC' }, small && styles.smallBadge]}>
    <AppIcon name={kind === 'visit' ? 'heart' : kind === 'avoid' ? 'close' : 'locate'} size={small ? 15 : 22} color={kind === 'visit' ? '#856525' : kind === 'avoid' ? '#9F5B49' : '#647C56'} />
  </View>;
}

export function MapLegend() {
  return <View style={styles.legend}>{(['current', 'visit', 'avoid'] as const).map((kind, index) => <View key={kind} style={styles.legendItem}>
    <MapBadge kind={kind} small /><Text style={styles.legendLabel}>{['내 위치', '가고 싶은 곳', '피할 길'][index]}</Text>
  </View>)}</View>;
}

const shadow = { shadowColor: '#4F5A3E', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 3 };
const styles = StyleSheet.create({
  header: { position: 'absolute', top: 0, left: 0, right: 0, paddingHorizontal: 16, gap: 10 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  back: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: mapPalette.paper, borderRadius: 18, ...shadow },
  titleCard: { flex: 1, paddingHorizontal: 17, paddingVertical: 10, backgroundColor: mapPalette.paper, borderRadius: 20, ...shadow },
  title: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: mapPalette.ink },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 21, color: mapPalette.muted },
  styleSwitch: { flexDirection: 'row', alignSelf: 'flex-end', borderRadius: 16, padding: 4, backgroundColor: mapPalette.paper, ...shadow },
  styleOption: { minHeight: 40, minWidth: 72, paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center', borderRadius: 12 },
  styleSelected: { backgroundColor: '#E4EBD8' },
  styleLabel: { fontFamily: fonts.regular, fontSize: 14, color: mapPalette.muted },
  styleLabelSelected: { fontFamily: fonts.bold, color: mapPalette.ink },
  control: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 15, gap: 8, backgroundColor: mapPalette.paper, borderRadius: 17, ...shadow },
  controlLabel: { fontFamily: fonts.medium, fontSize: 14, color: mapPalette.ink },
  badge: { width: 42, height: 42, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  smallBadge: { width: 26, height: 26, borderRadius: 10 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendLabel: { fontFamily: fonts.regular, fontSize: 13, color: mapPalette.muted },
  pressed: { opacity: 0.7 },
});
