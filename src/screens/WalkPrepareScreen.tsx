import { useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import { WalkFooter, WalkHeader } from '../components/WalkChrome';
import { WalkPin } from '../components/WalkPin';
import { PrimaryButton } from '../components/PrimaryButton';
import { AppIcon } from '../components/AppIcon';
import { avoidOptions, visitOptions, type AvoidId, type VisitId } from '../data/walks';
import { useWalk } from '../features/walk/WalkContext';
import type { WalkPlaceKind } from '../features/walk/places';
import { fonts } from '../theme';
import type { WalkScreenProps } from '../navigation/types';

type Sheet = 'time' | 'visits' | 'avoids' | 'packing' | null;
function PlaceTile({ label, number, avoid = false, checked, onPress }: { label: string; number: string; avoid?: boolean; checked: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked }} aria-checked={checked} onPress={onPress}
    style={({ pressed }) => [styles.place, checked && (avoid ? styles.avoidSelected : styles.placeSelected), pressed && styles.pressed]}>
    <WalkPin label={number} avoid={avoid} />
    <Text style={styles.placeLabel}>{label}</Text>
    {checked && <View style={styles.tileCheck}><AppIcon name="check" size={12} color="#6A5321" /></View>}
  </Pressable>;
}

export function WalkPrepareScreen({ navigation }: WalkScreenProps<'WalkPrepare'>) {
  const { plan, setPlan, packing, setPacking, places, selectedPlaces, avoidPlaces, selectedAvoidPlaces, placesLoading, placesError, reloadPlaces, togglePlace, removePlace } = useWalk();
  const focused = useIsFocused();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [newItem, setNewItem] = useState('');
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState<string | null>(null);
  const pendingPicker = useRef<WalkPlaceKind | null>(null);
  const nextId = useRef(0);
  const insets = useSafeAreaInsets();
  const visibleVisits = visitOptions.filter((item, index) => index < 2 || plan.visits.includes(item.id));
  const visibleAvoids = avoidOptions.filter((item, index) => index === 0 || plan.avoids.includes(item.id));
  const sheetPlaces = sheet === 'avoids' ? avoidPlaces : places;
  const selectedSheetPlaces = sheet === 'avoids' ? selectedAvoidPlaces : selectedPlaces;
  const closeSheet = () => { setSheet(null); setError(''); Keyboard.dismiss(); };
  function openPicker() {
    const kind = sheet === 'avoids' ? 'avoid' : 'visit';
    pendingPicker.current = Platform.OS === 'ios' ? kind : null;
    closeSheet();
    if (Platform.OS !== 'ios') navigation.navigate('WalkPlacePicker', { kind });
  }
  async function deletePlace(id: string) {
    if (removing) return;
    setRemoving(id); setError('');
    try { await removePlace(id); }
    catch (cause) { setError(cause instanceof Error ? cause.message : '장소를 삭제하지 못했어요. 다시 시도해 주세요.'); }
    finally { setRemoving(null); }
  }
  function toggleVisit(id: VisitId) { setPlan({ ...plan, visits: plan.visits.includes(id) ? plan.visits.filter(value => value !== id) : [...plan.visits, id] }); }
  function toggleAvoid(id: AvoidId) { setPlan({ ...plan, avoids: plan.avoids.includes(id) ? plan.avoids.filter(value => value !== id) : [...plan.avoids, id] }); }
  function addItem() {
    const label = newItem.trim();
    if (!label) { setError('준비물 이름을 적어주세요.'); return; }
    if (packing.some(item => item.label === label)) { setError('이미 목록에 있는 준비물이에요.'); return; }
    if (packing.length >= 8) { setError('준비물은 8개까지 추가할 수 있어요.'); return; }
    setPacking([...packing, { id: `custom-${nextId.current++}`, label, checked: false }]);
    setNewItem(''); closeSheet();
  }
  const sheetTitle = sheet === 'time' ? '얼마나 걷고 싶으세요?' : sheet === 'visits' ? '가고 싶은 곳을 골라주세요' : sheet === 'avoids' ? '피하고 싶은 길을 골라주세요' : '준비물 추가';

  return <View style={styles.screen}>
    {focused && <StatusBar style="dark" />}
    <View style={styles.screen} accessibilityElementsHidden={sheet !== null} importantForAccessibility={sheet !== null ? 'no-hide-descendants' : 'auto'} aria-hidden={sheet !== null}>
    <WalkHeader minimal onClose={() => navigation.getParent()?.goBack()} />
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.intro}>가볍게 산책을 떠나볼까요?{ '\n' }오늘은 어디로 가볼까요?</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`산책 시간 변경, 현재 왕복 ${plan.minutes}분`} onPress={() => setSheet('time')} style={({ pressed }) => [styles.timeCard, pressed && styles.pressed]}>
        <View><Text style={styles.eyebrow}>산책 시간</Text><Text style={styles.trip}>왕복 {plan.minutes}분</Text></View>
        <View style={styles.change}><Text style={styles.changeLabel}>변경</Text><AppIcon name="chevron" size={17} color="#7B7B74" /></View>
      </Pressable>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>가고 싶은 곳이 있나요?</Text>
        <View style={styles.tiles}>
          {visibleVisits.map(option => <PlaceTile key={option.id} label={option.label} number={String(visitOptions.indexOf(option) + 1)} checked={plan.visits.includes(option.id)} onPress={() => toggleVisit(option.id)} />)}
          {selectedPlaces.map((place, index) => <PlaceTile key={place.id} label={place.name} number={String(visitOptions.length + index + 1)} checked onPress={() => togglePlace(place.id)} />)}
          <Pressable accessibilityRole="button" accessibilityLabel="가고 싶은 곳 더 보기" onPress={() => setSheet('visits')} style={({ pressed }) => [styles.place, pressed && styles.pressed]}><AppIcon name="plus" size={27} color="#96968E" /><Text style={styles.placeLabel}>더 보기</Text></Pressable>
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>피하고 싶은 길이 있나요?</Text>
        <View style={styles.tiles}>
          {visibleAvoids.map(option => <PlaceTile key={option.id} label={option.label} number="×" avoid checked={plan.avoids.includes(option.id)} onPress={() => toggleAvoid(option.id)} />)}
          {selectedAvoidPlaces.map(place => <PlaceTile key={place.id} label={place.name} number="×" avoid checked onPress={() => togglePlace(place.id)} />)}
          <Pressable accessibilityRole="button" accessibilityLabel="피하고 싶은 길 더 보기" onPress={() => setSheet('avoids')} style={({ pressed }) => [styles.place, pressed && styles.pressed]}><AppIcon name="plus" size={27} color="#96968E" /><Text style={styles.placeLabel}>더 보기</Text></Pressable>
        </View>
      </View>
      <View style={styles.packingCard}>
        <View style={styles.sectionHeading}><Text style={[styles.sectionTitle, styles.headingCopy]}>준비물은 챙기셨나요?</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="준비물 추가" onPress={() => setSheet('packing')} style={styles.add}><AppIcon name="plus" size={23} color="#96968E" /></Pressable>
        </View>
        <View style={styles.packing}>{packing.map(item => <Pressable key={item.id} accessibilityRole="checkbox" accessibilityLabel={item.label} accessibilityState={{ checked: item.checked }} aria-checked={item.checked}
          onPress={() => setPacking(packing.map(value => value.id === item.id ? { ...value, checked: !value.checked } : value))} style={({ pressed }) => [styles.packingItem, pressed && styles.pressed]}>
          <View style={[styles.check, item.checked && styles.checked]}>{item.checked && <AppIcon name="check" size={15} color="#6A5321" />}</View><Text style={styles.packingLabel}>{item.label}</Text>
        </Pressable>)}</View>
      </View>
    </ScrollView>
    <WalkFooter><PrimaryButton title="길찾기" style={styles.primary} onPress={() => navigation.navigate('WalkRoutes')} />
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('WalkNearby')} style={styles.demoLink}><Text style={styles.demoLabel}>내 주변 지도 보기</Text></Pressable>
    </WalkFooter>
    </View>
    <Modal visible={sheet !== null} transparent animationType="slide" onRequestClose={closeSheet}
      onDismiss={() => { const kind = pendingPicker.current; if (kind) { pendingPicker.current = null; navigation.navigate('WalkPlacePicker', { kind }); } }}>
      <KeyboardAvoidingView style={styles.modalRoot} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable accessibilityRole="button" accessibilityLabel="선택창 닫기" onPress={closeSheet} style={styles.scrim} />
        <View accessibilityViewIsModal style={[styles.modalCard, { paddingBottom: Math.max(24, insets.bottom + 16) }]}>
          <View style={styles.modalHeading}><Text accessibilityRole="header" style={styles.modalTitle}>{sheetTitle}</Text><Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={closeSheet} style={styles.add}><AppIcon name="close" color="#555652" /></Pressable></View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetContent}>
            {(sheet === 'visits' || sheet === 'avoids') && <>
              <Pressable accessibilityRole="button" onPress={openPicker} style={({ pressed }) => [styles.mapChoice, sheet === 'avoids' && styles.avoidSelected, pressed && styles.pressed]}>
                <WalkPin label="+" avoid={sheet === 'avoids'} /><View style={styles.mapChoiceCopy}><Text style={styles.optionLabel}>지도에서 직접 선택</Text><Text style={styles.smallCopy}>{sheet === 'avoids' ? '피하고 싶은 지점에 핀을 놓아요' : '핀을 놓고 나만의 이름을 붙여요'}</Text></View><AppIcon name="chevron" size={20} color="#806221" />
              </Pressable>
              {placesLoading && <Text style={styles.smallCopy}>저장한 장소를 불러오고 있어요.</Text>}
              {!!placesError && <View><Text accessibilityRole="alert" style={styles.error}>{placesError}</Text><Pressable accessibilityRole="button" onPress={() => { void reloadPlaces().catch(() => {}); }} style={styles.retry}><Text style={styles.smallCopy}>다시 불러오기</Text></Pressable></View>}
              {sheetPlaces.length > 0 && <View style={styles.options}><Text style={styles.sectionTitle}>{sheet === 'avoids' ? '내가 정한 피할 길' : '내가 만든 장소'}</Text>
                {sheetPlaces.map(place => {
                  const checked = selectedSheetPlaces.some(selected => selected.id === place.id);
                  return <View key={place.id} style={[styles.savedPlace, checked && (sheet === 'avoids' ? styles.avoidSelected : styles.optionSelected)]}>
                    <Pressable accessibilityRole="checkbox" accessibilityLabel={place.name} accessibilityState={{ checked }} aria-checked={checked} onPress={() => togglePlace(place.id)} style={styles.savedChoice}>
                      <WalkPin label="+" avoid={sheet === 'avoids'} /><Text style={styles.savedName}>{place.name}</Text>{checked && <AppIcon name="check" size={19} color="#6A5321" />}
                    </Pressable>
                    <Pressable accessibilityRole="button" accessibilityLabel={`${place.name} 삭제`} accessibilityState={{ disabled: removing !== null }} disabled={removing !== null} onPress={() => { void deletePlace(place.id); }} style={styles.deletePlace}><Text style={styles.deleteLabel}>{removing === place.id ? '삭제 중' : '삭제'}</Text></Pressable>
                  </View>;
                })}
              </View>}
              {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
            </>}
            {sheet === 'time' && <View accessibilityRole="radiogroup" accessibilityLabel="산책 시간" style={styles.options}>
              {([15, 30, 45] as const).map(minutes => <Pressable key={minutes} accessibilityRole="radio" accessibilityLabel={`${minutes}분`} accessibilityState={{ checked: plan.minutes === minutes }} aria-checked={plan.minutes === minutes} onPress={() => setPlan({ ...plan, minutes })} style={[styles.option, plan.minutes === minutes && styles.optionSelected]}><Text style={styles.optionLabel}>왕복 {minutes}분</Text>{plan.minutes === minutes && <AppIcon name="check" color="#6A5321" />}</Pressable>)}
            </View>}
            {(sheet === 'visits' || sheet === 'avoids') && <View style={styles.options}>
              {(sheet === 'visits' ? visitOptions : avoidOptions).map((option, index) => {
                const checked = sheet === 'visits' ? plan.visits.includes(option.id as VisitId) : plan.avoids.includes(option.id as AvoidId);
                return <Pressable key={option.id} accessibilityRole="checkbox" accessibilityLabel={option.label} accessibilityState={{ checked }} aria-checked={checked} onPress={() => sheet === 'visits' ? toggleVisit(option.id as VisitId) : toggleAvoid(option.id as AvoidId)} style={[styles.option, checked && styles.optionSelected]}><WalkPin label={String(index + 1)} avoid={sheet === 'avoids'} /><Text style={[styles.optionLabel, { flex: 1 }]}>{option.label}</Text>{checked && <AppIcon name="check" color="#6A5321" />}</Pressable>;
              })}
            </View>}
            {sheet === 'packing' && <><TextInput accessibilityLabel="추가할 준비물 이름" placeholder="예: 손수건" placeholderTextColor="#7A7A73" value={newItem} onChangeText={value => { setNewItem(value); setError(''); }} maxLength={20} onSubmitEditing={addItem} returnKeyType="done" style={styles.input} />{!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}</>}
            <PrimaryButton title={sheet === 'packing' ? '추가하기' : '선택 완료'} style={styles.primary} onPress={sheet === 'packing' ? addItem : closeSheet} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F7F4' },
  demoLink: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  demoLabel: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: '#6B715E', textDecorationLine: 'underline' },
  content: { width: '100%', maxWidth: 804, alignSelf: 'center', paddingHorizontal: 22, paddingBottom: 8, gap: 14 },
  intro: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#52534F', marginBottom: 2 },
  timeCard: { minHeight: 84, borderRadius: 17, paddingHorizontal: 18, paddingVertical: 13, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  eyebrow: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, color: '#777872' },
  trip: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#52534F' },
  change: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  changeLabel: { fontFamily: fonts.medium, fontSize: 16, color: '#73746E' },
  section: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 17, gap: 9 },
  sectionTitle: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: '#555651' },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  place: { minWidth: 68, minHeight: 74, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 13, backgroundColor: '#F7F6F2', alignItems: 'center', justifyContent: 'center', gap: 2, borderWidth: 1, borderColor: '#F7F6F2' },
  placeSelected: { backgroundColor: '#FFF4D1', borderColor: '#EAC76D' },
  avoidSelected: { backgroundColor: '#FFF0E8', borderColor: '#E2A48C' },
  placeLabel: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 23, color: '#62635E', textAlign: 'center', maxWidth: 140 },
  tileCheck: { position: 'absolute', top: 3, right: 3, width: 17, height: 17, borderRadius: 9, backgroundColor: '#FFDC78', justifyContent: 'center', alignItems: 'center' },
  packingCard: { backgroundColor: '#FFFFFF', borderRadius: 17, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center' },
  headingCopy: { flex: 1 },
  add: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  packing: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 10 },
  packingItem: { width: '46%', flexGrow: 1, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 6 },
  check: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#F3F2EE', borderWidth: 1, borderColor: '#DDDCD4', justifyContent: 'center', alignItems: 'center' },
  checked: { backgroundColor: '#FFDA70', borderColor: '#E5BD53' },
  packingLabel: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: '#5D5E58', flexShrink: 1 },
  primary: { backgroundColor: '#FFDA70', minHeight: 56 },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(35,35,29,0.3)' },
  modalCard: { backgroundColor: '#F8F7F4', borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 22, paddingTop: 14, maxHeight: '85%', width: '100%', maxWidth: 480, alignSelf: 'center' },
  modalHeading: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: '#52534F', flex: 1 },
  sheetContent: { gap: 18 },
  options: { gap: 10 },
  mapChoice: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, padding: 16, backgroundColor: '#FFF0BF', borderWidth: 1, borderColor: '#E3C164' },
  mapChoiceCopy: { flex: 1, gap: 3 },
  smallCopy: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 23, color: '#74705E' },
  savedPlace: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9E7DF' },
  savedChoice: { flex: 1, minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 12, paddingVertical: 10 },
  savedName: { flex: 1, fontFamily: fonts.medium, fontSize: 17, lineHeight: 26, color: '#555651' },
  deletePlace: { minWidth: 56, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  deleteLabel: { fontFamily: fonts.regular, fontSize: 14, color: '#8B5545' },
  retry: { minHeight: 44, justifyContent: 'center' },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 62, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9E7DF', borderRadius: 14 },
  optionSelected: { backgroundColor: '#FFF0BF', borderColor: '#E3C164' },
  optionLabel: { fontFamily: fonts.medium, fontSize: 19, lineHeight: 29, color: '#555651' },
  input: { minHeight: 58, borderWidth: 1, borderColor: '#B8B8AF', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, fontFamily: fonts.regular, fontSize: 19, color: '#52534F', backgroundColor: '#FFFFFF' },
  error: { color: '#9C4B35', fontFamily: fonts.regular, fontSize: 16, lineHeight: 25 },
  pressed: { opacity: 0.7 },
});
