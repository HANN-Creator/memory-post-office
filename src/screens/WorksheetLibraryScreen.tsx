import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { AppIcon } from '../components/AppIcon';
import { ActivityIcon } from '../components/ActivityIcon';
import { activities } from '../data/activities';
import { worksheetInteractionLabel, worksheetsFor, type Worksheet } from '../data/worksheetCatalog';
import { colors, fonts } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

function openWorksheet(worksheet: Worksheet, navigation: HomeStackScreenProps<'WorksheetLibrary'>['navigation']) {
  if (worksheet.id === 'worksheet-attention-1') navigation.navigate('HandExercise');
  else if (worksheet.id === 'worksheet-attention-2') navigation.navigate('AlternatingHands');
  else if (worksheet.id === 'worksheet-spatial-3') navigation.navigate('ShapeConnect');
  else if (worksheet.id === 'worksheet-spatial-4') navigation.navigate('FlowerShadow');
  else if (worksheet.id === 'worksheet-attention-5') navigation.navigate('RpsColoring');
  else if (worksheet.id === 'worksheet-attention-6') navigation.navigate('GostopScore');
  else navigation.navigate('WorksheetPlay', { id: worksheet.id });
}

export function WorksheetLibraryScreen({ navigation, route }: HomeStackScreenProps<'WorksheetLibrary'>) {
  const activity = activities.find(item => item.id === route.params.id);
  const lessons = worksheetsFor(route.params.id);
  if (!activity) return <DetailLayout title="활동을 찾을 수 없어요" onBack={() => navigation.goBack()}><Text style={styles.empty}>인지활동 목록에서 다시 골라주세요.</Text></DetailLayout>;
  return <DetailLayout title={activity.domain} badge={`활동 ${lessons.length}개`} description="번호를 골라 큰 글자와 큰 버튼으로 만든 활동 화면을 풀어보세요." onBack={() => navigation.goBack()}>
    <View style={[styles.summary, { backgroundColor: activity.background, borderColor: activity.border }]}>
      <Text style={styles.summaryTitle}>{activity.domain} 활동</Text>
      <Text style={styles.summaryText}>답을 틀려도 괜찮아요. 천천히 보고, 편한 속도로 풀어보세요.</Text>
    </View>
    <View style={styles.list}>
      {lessons.map(worksheet => <Pressable key={worksheet.id} accessibilityRole="button" accessibilityLabel={`${worksheet.sourceNumber}번 ${worksheet.title}, ${worksheet.instruction}`}
        onPress={() => openWorksheet(worksheet, navigation)} style={({ pressed }) => [styles.card, { borderColor: activity.border }, pressed && styles.pressed]}>
        <View style={[styles.preview, { backgroundColor: activity.background }]} accessible={false}><ActivityIcon name={activity.id} size={47} /><Text style={styles.previewNumber}>{worksheet.sourceNumber}</Text></View>
        <View style={styles.words}>
          <View style={styles.cardHeader}><Text style={styles.number}>{worksheet.sourceNumber}번</Text><AppIcon name="chevron" size={20} color="#7A8069" /></View>
          <Text style={styles.title}>{worksheet.title}</Text>
          <Text numberOfLines={2} style={styles.instruction}>{worksheet.instruction}</Text>
          <Text style={styles.mode}>{worksheetInteractionLabel(worksheet)}</Text>
        </View>
      </Pressable>)}
    </View>
  </DetailLayout>;
}

const styles = StyleSheet.create({
  summary: { padding: 18, borderRadius: 21, borderWidth: 1, marginBottom: 18 },
  summaryTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 31, color: colors.ink, includeFontPadding: false },
  summaryText: { marginTop: 4, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  list: { gap: 12 },
  card: { minHeight: 132, flexDirection: 'row', overflow: 'hidden', borderRadius: 21, borderWidth: 1, backgroundColor: '#FFFFFF' },
  preview: { width: 92, alignItems: 'center', justifyContent: 'center', gap: 3 },
  previewNumber: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 23, color: '#6B7659', includeFontPadding: false },
  words: { flex: 1, paddingHorizontal: 14, paddingVertical: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  number: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 23, color: '#8A713A', includeFontPadding: false },
  title: { marginTop: 2, fontFamily: fonts.bold, fontSize: 19, lineHeight: 28, color: colors.ink, includeFontPadding: false },
  instruction: { marginTop: 3, fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: colors.body, includeFontPadding: false },
  mode: { marginTop: 5, fontFamily: fonts.medium, fontSize: 14, lineHeight: 21, color: '#617354', includeFontPadding: false },
  pressed: { opacity: 0.72 },
  empty: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 28, color: colors.body },
});
