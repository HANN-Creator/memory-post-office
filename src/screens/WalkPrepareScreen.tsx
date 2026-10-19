import { useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WalkFooter, WalkHeader } from '../components/WalkChrome';
import { WalkPin } from '../components/WalkPin';
import { PrimaryButton } from '../components/PrimaryButton';
import { AppIcon } from '../components/AppIcon';
import { avoidOptions, visitOptions, type AvoidId, type VisitId } from '../data/walks';
import { useWalk } from '../features/walk/WalkContext';
import { fonts } from '../theme';
import type { WalkScreenProps } from '../navigation/types';

type Sheet = 'time' | 'visits' | 'avoids' | 'packing' | null;
function PlaceTile({ label, number, avoid = false, checked, onPress }: { label: string; number: string; avoid?: boolean; checked: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label} accessibilityState={{ checked }} aria-checked={checked} onPress={onPress}
    style={({ pressed }) => [styles.place, checked && styles.placeSelected, pressed && styles.pressed]}>
    <WalkPin label={number} avoid={avoid} />
    <Text style={styles.placeLabel}>{label}</Text>
    {checked && <View style={styles.tileCheck}><AppIcon name="check" size={12} color="#6A5321" /></View>}
  </Pressable>;
}

export function WalkPrepareScreen({ navigation }: WalkScreenProps<'WalkPrepare'>) {
  const { plan, setPlan, packing, setPacking } = useWalk();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [newItem, setNewItem] = useState('');
  const [error, setError] = useState('');
  const nextId = useRef(0);
  const insets = useSafeAreaInsets();
  const visibleVisits = visitOptions.filter((item, index) => index < 2 || plan.visits.includes(item.id));
  const visibleAvoids = avoidOptions.filter((item, index) => index === 0 || plan.avoids.includes(item.id));
  const closeSheet = () => { setSheet(null); setError(''); Keyboard.dismiss(); };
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
    <StatusBar style="dark" />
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
          <Pressable accessibilityRole="button" accessibilityLabel="가고 싶은 곳 더 보기" onPress={() => setSheet('visits')} style={({ pressed }) => [styles.place, pressed && styles.pressed]}><AppIcon name="plus" size={27} color="#96968E" /><Text style={styles.placeLabel}>더 보기</Text></Pressable>
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>피하고 싶은 길이 있나요?</Text>
        <View style={styles.tiles}>
          {visibleAvoids.map(option => <PlaceTile key={option.id} label={option.label} number="×" avoid checked={plan.avoids.includes(option.id)} onPress={() => toggleAvoid(option.id)} />)}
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
    <WalkFooter><PrimaryButton title="길찾기" style={styles.primary} onPress={() => navigation.navigate('WalkRoutes')} /></WalkFooter>
    </View>
    <Modal visible={sheet !== null} transparent animationType="slide" onRequestClose={closeSheet}>
      <KeyboardAvoidingView style={styles.modalRoot} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable accessibilityRole="button" accessibilityLabel="선택창 닫기" onPress={closeSheet} style={styles.scrim} />
        <View accessibilityViewIsModal style={[styles.modalCard, { paddingBottom: Math.max(24, insets.bottom + 16) }]}>
          <View style={styles.modalHeading}><Text accessibilityRole="header" style={styles.modalTitle}>{sheetTitle}</Text><Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={closeSheet} style={styles.add}><AppIcon name="close" color="#555652" /></Pressable></View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetContent}>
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
  content: { paddingHorizontal: 22, paddingBottom: 8, gap: 14 },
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
  placeLabel: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 23, color: '#62635E' },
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
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 62, paddingHorizontal: 18, paddingVertical: 10, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9E7DF', borderRadius: 14 },
  optionSelected: { backgroundColor: '#FFF0BF', borderColor: '#E3C164' },
  optionLabel: { fontFamily: fonts.medium, fontSize: 19, lineHeight: 29, color: '#555651' },
  input: { minHeight: 58, borderWidth: 1, borderColor: '#B8B8AF', borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, fontFamily: fonts.regular, fontSize: 19, color: '#52534F', backgroundColor: '#FFFFFF' },
  error: { color: '#9C4B35', fontFamily: fonts.regular, fontSize: 16, lineHeight: 25 },
  pressed: { opacity: 0.7 },
});
