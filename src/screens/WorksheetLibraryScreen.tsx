import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '../components/AppIcon';
import { activities } from '../data/activities';
import { worksheets } from '../data/worksheets';
import { fonts } from '../theme';
import type { ActivityId } from '../data/activities';
import type { HomeStackScreenProps } from '../navigation/types';

type Filter = 'all' | ActivityId;

export function WorksheetLibraryScreen({ navigation }: HomeStackScreenProps<'WorksheetLibrary'>) {
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter>('all');
  const visible = useMemo(() => filter === 'all' ? worksheets : worksheets.filter(item => item.activityId === filter), [filter]);
  return <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: Math.max(20, insets.top + 8) }]} showsVerticalScrollIndicator={false}>
    <StatusBar style="dark" />
    <Pressable accessibilityRole="button" accessibilityLabel="인지활동으로 돌아가기" onPress={() => navigation.goBack()} style={styles.back}><AppIcon name="back" color="#687055" /><Text style={styles.backText}>뒤로</Text></Pressable>
    <Text accessibilityRole="header" style={styles.heading}>오늘의 인지 학습지</Text>
    <Text style={styles.description}>원하는 영역을 고르고, 학습지를 하나 선택해 보세요.</Text>
    <View style={styles.summary}><AppIcon name="book" size={26} color="#83682D" /><Text style={styles.summaryText}>모두 <Text style={styles.summaryNumber}>{visible.length}장</Text>을 준비했어요</Text></View>
    <View style={styles.filters}>
      {[{ id: 'all' as const, title: '전체' }, ...activities.map(activity => ({ id: activity.id, title: activity.domain }))].map(item => {
        const selected = filter === item.id;
        const count = item.id === 'all' ? worksheets.length : worksheets.filter(sheet => sheet.activityId === item.id).length;
        return <Pressable key={item.id} accessibilityRole="button" accessibilityState={{ selected }} accessibilityLabel={`${item.title} ${count}장`}
          onPress={() => setFilter(item.id)} style={[styles.filter, selected && styles.filterSelected]}>
          <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{item.title} <Text style={[styles.filterCount, selected && styles.filterTextSelected]}>{count}</Text></Text>
        </Pressable>;
      })}
    </View>
    <Text accessibilityRole="header" style={styles.sectionTitle}>{filter === 'all' ? '학습지 목록' : activities.find(item => item.id === filter)?.domain}</Text>
    <View style={styles.list}>
      {visible.map(sheet => <Pressable key={sheet.id} accessibilityRole="button" accessibilityLabel={`${sheet.number}번, ${sheet.title}, ${sheet.categoryTitle}`}
        accessibilityHint="원본 학습지를 크게 열어요" onPress={() => navigation.navigate('Worksheet', { id: sheet.id })}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
        <View style={styles.number}><Text style={styles.numberText}>{sheet.number}</Text></View>
        <View style={styles.cardCopy}><Text style={styles.cardTitle}>{sheet.title}</Text><Text style={styles.category}>{sheet.categoryTitle}</Text></View>
        <AppIcon name="chevron" size={21} color="#8A8063" />
      </Pressable>)}
    </View>
  </ScrollView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  content: { paddingHorizontal: 22, paddingBottom: 30 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, alignSelf: 'flex-start', paddingRight: 16 },
  backText: { fontFamily: fonts.medium, color: '#4D5644', fontSize: 17, lineHeight: 26 },
  heading: { marginTop: 12, fontFamily: fonts.bold, fontSize: 27, lineHeight: 40, color: '#4D5644', includeFontPadding: false },
  description: { marginTop: 7, fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: '#666764', includeFontPadding: false },
  summary: { marginTop: 18, minHeight: 62, paddingHorizontal: 17, borderRadius: 18, backgroundColor: '#FFF2CB', flexDirection: 'row', alignItems: 'center', gap: 11 },
  summaryText: { fontFamily: fonts.medium, fontSize: 19, lineHeight: 29, color: '#5B5139', includeFontPadding: false },
  summaryNumber: { fontFamily: fonts.bold, color: '#745A22' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 18 },
  filter: { minHeight: 47, paddingHorizontal: 13, paddingVertical: 9, borderRadius: 17, borderWidth: 1, borderColor: '#E5E2D7', backgroundColor: '#FFFFFF', justifyContent: 'center' },
  filterSelected: { backgroundColor: '#FFD96C', borderColor: '#E6C35F' },
  filterText: { fontFamily: fonts.medium, fontSize: 15.5, lineHeight: 24, color: '#565B4B', includeFontPadding: false },
  filterCount: { fontFamily: fonts.regular, color: '#858579' },
  filterTextSelected: { color: '#5C4A25' },
  sectionTitle: { marginTop: 23, marginBottom: 12, fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: '#4D5644', includeFontPadding: false },
  list: { gap: 10 },
  card: { minHeight: 82, padding: 12, borderWidth: 1, borderColor: '#EBE6D9', borderRadius: 19, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', gap: 13 },
  number: { width: 54, height: 54, borderRadius: 17, backgroundColor: '#FFF2CD', alignItems: 'center', justifyContent: 'center' },
  numberText: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 31, color: '#725C2D', includeFontPadding: false },
  cardCopy: { flex: 1, gap: 3 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27, color: '#4D5644', includeFontPadding: false },
  category: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: '#777B6A', includeFontPadding: false },
  pressed: { opacity: 0.75 },
});
