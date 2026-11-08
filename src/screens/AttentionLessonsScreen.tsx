import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { HandPose } from '../components/HandPose';
import { AppIcon } from '../components/AppIcon';
import { colors, fonts } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

export function AttentionLessonsScreen({ navigation }: HomeStackScreenProps<'AttentionLessons'>) {
  return <DetailLayout title="주의집중력" badge="손가락 운동" description="손을 천천히 움직여 보세요. 편한 활동부터 시작해도 좋아요." onBack={() => navigation.goBack()}>
    <Pressable accessibilityRole="button" accessibilityLabel="1번 손가락 운동하기, 양손 쥐고 펴기, 20회씩 4세트" onPress={() => navigation.navigate('HandExercise')} style={({ pressed }) => [styles.card, styles.first, pressed && styles.pressed]}>
      <View style={styles.headingRow}><Text style={styles.number}>1번</Text><AppIcon name="chevron" size={20} color="#8C7950" /></View>
      <Text style={styles.title}>양손을 쥐고 펴요</Text>
      <View style={styles.hands}><HandPose pose="fist" size={60} /><Text accessibilityElementsHidden style={styles.arrow}>→</Text><HandPose pose="open" size={60} /><Text accessibilityElementsHidden style={styles.arrow}>→</Text><HandPose pose="fist" size={60} /></View>
      <Text style={styles.detail}>한 세트 20회 · 모두 4세트</Text>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="2번 손가락 운동하기, 왼손과 오른손 번갈아 움직이기, 20회" onPress={() => navigation.navigate('AlternatingHands')} style={({ pressed }) => [styles.card, styles.second, pressed && styles.pressed]}>
      <View style={styles.headingRow}><Text style={styles.number}>2번</Text><AppIcon name="chevron" size={20} color="#6E806B" /></View>
      <Text style={styles.title}>왼손·오른손을 번갈아 움직여요</Text>
      <View style={styles.hands}><View style={styles.hand}><Text style={styles.handName}>왼손</Text><HandPose pose="open" hand="left" size={74} /></View><Text accessibilityElementsHidden style={styles.swap}>↔</Text><View style={styles.hand}><Text style={styles.handName}>오른손</Text><HandPose pose="fist" hand="right" size={74} /></View></View>
      <Text style={styles.detail}>손 모양을 반대로 바꾸며 20회</Text>
    </Pressable>
  </DetailLayout>;
}

const styles = StyleSheet.create({
  card: { borderRadius: 23, borderWidth: 1, padding: 18, marginBottom: 14 },
  first: { backgroundColor: '#FFF2CE', borderColor: '#EBD9AA' },
  second: { backgroundColor: '#EDF3E7', borderColor: '#D8E1D0' },
  pressed: { opacity: 0.75 },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  number: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#7B6840', includeFontPadding: false },
  title: { marginTop: 5, fontFamily: fonts.bold, fontSize: 22, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  hands: { minHeight: 110, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  arrow: { fontFamily: fonts.bold, fontSize: 20, color: '#97875F' },
  hand: { alignItems: 'center' },
  handName: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 23, color: '#65745D', includeFontPadding: false },
  swap: { marginHorizontal: 8, fontFamily: fonts.bold, fontSize: 27, color: '#8A9B7C' },
  detail: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: '#626A58', includeFontPadding: false },
});
