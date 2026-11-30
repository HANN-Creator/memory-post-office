import { useActivityLayout, useResponsiveTextStyles } from '../layout';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { AppIcon } from '../components/AppIcon';
import { rpsColoringRounds } from '../data/rpsColoring';
import { RpsHandImage } from '../components/RpsHandImage';
import { GostopBoard } from '../components/GostopBoard';
import { colors, fonts } from '../theme';
import type { ActivityStackScreenProps } from '../navigation/types';

export function AttentionLessonsScreen({ navigation }: ActivityStackScreenProps<'AttentionLessons'>) {
  const { contentWidth, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const sampleSize = Math.min(tablet ? 102 : 72, Math.floor((contentWidth - 38) / 3));
  const previewWidth = Math.min(tablet ? 300 : 230, contentWidth - 38);
  return <DetailLayout title="주의집중력" badge="그림 · 계산" description="그림을 살피고 패의 점수를 계산해 보세요. 편한 활동부터 시작해도 좋아요." onBack={() => navigation.goBack()}>
    <Pressable accessibilityRole="button" accessibilityLabel="가위바위보 색칠하기, 지는 손을 찾아 같은 색으로 칠하기" onPress={() => navigation.navigate('RpsColoring')} style={({ pressed }) => [styles.card, styles.fifth, pressed && styles.pressed]}>
      <View style={styles.headingRow}><Text style={styles.title}>가위바위보 색칠하기</Text><AppIcon name="chevron" size={20} color="#846F5A" /></View>
      <View style={styles.sampleHands}>{rpsColoringRounds.map(round => <RpsHandImage key={round.reference} hand={round.reference} size={sampleSize} tintColor={round.color} />)}</View>
      <Text style={styles.detail}>지는 손을 찾아 같은 색으로 칠해요.</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="고스톱 점수 계산하기, 영희가 모은 패의 점수 더하기" onPress={() => navigation.navigate('GostopScore')} style={({ pressed }) => [styles.card, styles.sixth, pressed && styles.pressed]}>
      <View style={styles.headingRow}><Text style={styles.title}>고스톱 점수 계산하기</Text><AppIcon name="chevron" size={20} color="#6E806B" /></View>
      <View style={styles.gostopPreview}><GostopBoard preview width={previewWidth} height={previewWidth * 105 / 230} /></View>
      <Text style={styles.detail}>모은 패를 살펴보고 점수를 더해요.</Text>
    </Pressable>
  </DetailLayout>;
}

const baseStyles = StyleSheet.create({
  card: { borderRadius: 23, borderWidth: 1, padding: 18, marginBottom: 14 },
  first: { backgroundColor: '#FFF2CE', borderColor: '#EBD9AA' },
  second: { backgroundColor: '#EDF3E7', borderColor: '#D8E1D0' },
  fifth: { backgroundColor: '#FFF0E6', borderColor: '#EAD9C6' },
  sixth: { backgroundColor: '#EDF3E7', borderColor: '#D8E1D0' },
  pressed: { opacity: 0.75 },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 22, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  hands: { minHeight: 110, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  arrow: { fontFamily: fonts.bold, fontSize: 20, color: '#97875F' },
  hand: { alignItems: 'center' },
  handName: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 23, color: '#65745D', includeFontPadding: false },
  swap: { marginHorizontal: 8, fontFamily: fonts.bold, fontSize: 27, color: '#8A9B7C' },
  detail: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: '#626A58', includeFontPadding: false },
  sampleHands: { minHeight: 102, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  sampleHand: { width: 94, height: 94 },
  gostopPreview: { minHeight: 110, alignItems: 'center', justifyContent: 'center' },
  gostopCards: { width: 260, height: 100 },
});
