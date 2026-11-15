import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useIsFocused, usePreventRemove } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/PrimaryButton';
import { AppIcon } from '../components/AppIcon';
import { PlacePickerMap } from '../features/walk/PlacePickerMap';
import { MapBadge, MapControl, MapHeader, mapPalette } from '../features/walk/MapChrome';
import { useMapLocation } from '../features/walk/useMapLocation';
import { useWalk } from '../features/walk/WalkContext';
import { nativeMapsAvailable } from '../features/walk/mapAvailability';
import { PLACE_NAME_LIMIT, type PlaceCoordinate } from '../features/walk/places';
import { AVOID_RADIUS_METERS } from '../features/walk/routeAvoidance';
import { fonts } from '../theme';
import type { WalkScreenProps } from '../navigation/types';

export function WalkPlacePickerScreen({ navigation, route }: WalkScreenProps<'WalkPlacePicker'>) {
  const kind = route.params?.kind ?? 'visit';
  const avoid = kind === 'avoid';
  const { addPlace } = useWalk();
  const location = useMapLocation();
  const focused = useIsFocused();
  const insets = useSafeAreaInsets();
  const [coordinate, setCoordinate] = useState<PlaceCoordinate | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [detailed, setDetailed] = useState(false);
  const [recenterVersion, setRecenterVersion] = useState(0);
  const savingRef = useRef(false);
  usePreventRemove(saving && !saved, () => {});
  useEffect(() => { if (saved) navigation.goBack(); }, [saved, navigation]);
  const select = useCallback((point: PlaceCoordinate) => { setCoordinate(point); setError(''); Keyboard.dismiss(); }, []);
  async function save() {
    if (savingRef.current) return;
    savingRef.current = true; setSaving(true); setError('');
    try { await addPlace(name, coordinate, kind); Keyboard.dismiss(); setSaved(true); }
    catch (cause) { setError(cause instanceof Error ? cause.message : '장소를 저장하지 못했어요. 다시 시도해 주세요.'); }
    finally { savingRef.current = false; setSaving(false); }
  }
  return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    {focused && <StatusBar style="dark" />}
    <View style={styles.mapArea}>
      <PlacePickerMap kind={kind} detailed={detailed} position={location.position} coordinate={coordinate} recenterVersion={recenterVersion} onSelect={select} />
      <MapHeader title={avoid ? '피할 길 고르기' : '가고 싶은 곳 고르기'} subtitle={nativeMapsAvailable ? '지도를 누르면 핀이 놓여요' : '지도 선택 기능 안내'} detailed={detailed} setDetailed={setDetailed}
        onBack={() => { if (!savingRef.current) navigation.goBack(); }} />
      {nativeMapsAvailable && <View style={styles.mapControls}><MapControl icon="locate" label="현재 위치" busy={location.loading}
        onPress={() => { Keyboard.dismiss(); void location.refresh().then(() => setRecenterVersion(value => value + 1)); }} /></View>}
    </View>
    {nativeMapsAvailable && <ScrollView style={styles.form} contentContainerStyle={[styles.formContent, { paddingBottom: Math.max(20, insets.bottom + 8) }]}
      keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" showsVerticalScrollIndicator={false}>
      <View style={styles.cardHeading}><MapBadge kind={kind} /><View style={styles.headingCopy}>
        <Text style={styles.heading}>{coordinate ? '이곳에 이름을 붙여요' : '원하는 곳에 핀을 놓아요'}</Text>
      </View></View>
      <View style={styles.steps}>
        <View style={styles.step}><View style={[styles.stepCircle, coordinate && styles.stepDone]}>{coordinate ? <AppIcon name="check" size={13} color="#57704B" /> : <Text style={styles.stepNumber}>1</Text>}</View><Text style={styles.stepLabel}>위치 선택</Text></View>
        <View style={styles.stepLine} />
        <View style={styles.step}><View style={[styles.stepCircle, coordinate && styles.stepActive]}><Text style={styles.stepNumber}>2</Text></View><Text style={styles.stepLabel}>이름 붙이기</Text></View>
      </View>
      {coordinate && <Text accessibilityLiveRegion="polite" style={styles.hint}>핀을 길게 눌러 끌거나, 다른 곳을 눌러 옮길 수 있어요.</Text>}
      {avoid && <Text style={styles.hint}>이 핀 주변 {AVOID_RADIUS_METERS}m를 지나는 코스는 추천에서 제외해요.</Text>}
      {!!location.error && <View><Text accessibilityRole="alert" style={styles.error}>{location.error} 지도를 움직여 직접 고를 수도 있어요.</Text>
        {location.settings && Platform.OS !== 'web' && <Pressable accessibilityRole="button" onPress={() => { void Linking.openSettings().catch(() => setError('기기 설정에서 위치 접근을 허용해 주세요.')); }} style={styles.settings}><Text style={styles.link}>위치 설정 열기</Text></Pressable>}
      </View>}
      <View style={styles.inputHeading}><Text style={styles.label}>{avoid ? '길 이름' : '장소 이름'}</Text><Text style={styles.count}>{name.length}/{PLACE_NAME_LIMIT}</Text></View>
      <TextInput accessibilityLabel={avoid ? '지도에서 고른 피하고 싶은 길 이름' : '지도에서 고른 장소 이름'} value={name} onChangeText={value => { setName(value); setError(''); }}
        placeholder={avoid ? '예: 가파른 계단길' : '예: 쉬어 가는 벤치'} placeholderTextColor="#919582" maxLength={PLACE_NAME_LIMIT} editable={!saving && Platform.OS !== 'web'}
        returnKeyType="done" onSubmitEditing={Keyboard.dismiss} style={styles.input} />
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <PrimaryButton title={avoid ? '이 길 추가하기' : '이 장소 추가하기'} style={styles.primary} onPress={() => { void save(); }} busy={saving} disabled={!coordinate || !name.trim() || Platform.OS === 'web'} />
      <Text style={styles.note}>선택한 위치와 이름을 이 기기에 저장해요.</Text>
    </ScrollView>}
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#EAECDD' },
  mapArea: { flex: 1, minHeight: 180 },
  mapControls: { position: 'absolute', right: 16, bottom: 38 },
  form: { flexGrow: 0, flexShrink: 1, backgroundColor: mapPalette.paper, borderTopLeftRadius: 30, borderTopRightRadius: 30,
    shadowColor: '#4F5A3E', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.08, shadowRadius: 14, elevation: 5 },
  formContent: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 20, gap: 10 },
  cardHeading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  headingCopy: { flex: 1 },
  heading: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: mapPalette.ink },
  steps: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 3 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepCircle: { width: 23, height: 23, borderRadius: 12, backgroundColor: '#EDEDE3', alignItems: 'center', justifyContent: 'center' },
  stepDone: { backgroundColor: '#DFEAD4' },
  stepActive: { backgroundColor: '#F7D77D' },
  stepNumber: { fontFamily: fonts.bold, fontSize: 12, color: '#68725C' },
  stepLabel: { fontFamily: fonts.medium, fontSize: 13, color: mapPalette.muted },
  stepLine: { height: 1, width: 20, backgroundColor: mapPalette.line },
  hint: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22, color: mapPalette.muted },
  inputHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  label: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 24, color: mapPalette.ink },
  count: { fontFamily: fonts.regular, fontSize: 12, color: '#929682' },
  input: { minHeight: 54, borderRadius: 16, borderWidth: 1, borderColor: '#DFE1D2', backgroundColor: '#F4F5EB', paddingHorizontal: 17, paddingVertical: 11, fontFamily: fonts.regular, fontSize: 18, color: mapPalette.ink },
  primary: { borderRadius: 19, minHeight: 54, backgroundColor: '#F5D275', marginTop: 3 },
  note: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 20, color: mapPalette.muted, textAlign: 'center' },
  error: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, color: '#A03B2E' },
  settings: { minHeight: 44, justifyContent: 'center' },
  link: { fontFamily: fonts.medium, fontSize: 15, color: '#806221', textDecorationLine: 'underline' },
});
