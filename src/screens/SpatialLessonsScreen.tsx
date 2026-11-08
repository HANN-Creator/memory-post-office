import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { DetailLayout } from '../components/DetailLayout';
import { ActivityIcon } from '../components/ActivityIcon';
import { flowerShadowQuestions } from '../data/flowerShadow';
import { colors, fonts } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

export function SpatialLessonsScreen({ navigation }: HomeStackScreenProps<'SpatialLessons'>) {
  return <DetailLayout title="시공간능력" badge="모양 살펴보기" description="그림의 모양과 위치를 천천히 살펴보세요." onBack={() => navigation.goBack()}>
    <Pressable accessibilityRole="button" accessibilityLabel="1번 같은 모양 연결하기, 손가락으로 선 그리기"
      onPress={() => navigation.navigate('ShapeConnect')} style={({ pressed }) => [styles.card, styles.first, pressed && styles.pressed]}>
      <View style={styles.header}><Text style={styles.number}>1번</Text><AppIcon name="chevron" size={20} color="#73805D" /></View>
      <Text style={styles.title}>같은 모양 연결하기</Text>
      <View style={styles.preview}><ActivityIcon name="spatial" size={80} /><Text style={styles.previewText}>같은 모양을 선으로 이어요</Text></View>
      <Text style={styles.description}>격자 속 같은 모양을 찾아 손가락으로 연결해요.</Text>
    </Pressable>

    <Pressable accessibilityRole="button" accessibilityLabel="4번 같은 그림의 그림자 찾기, 다섯 가지 꽃 그림"
      onPress={() => navigation.navigate('FlowerShadow')} style={({ pressed }) => [styles.card, styles.fourth, pressed && styles.pressed]}>
      <View style={styles.header}><Text style={styles.number}>4번</Text><AppIcon name="chevron" size={20} color="#8A6C7B" /></View>
      <Text style={styles.title}>같은 그림의 그림자 찾기</Text>
      <View style={styles.preview}>
        <Image source={flowerShadowQuestions[2].flower} style={styles.flower} resizeMode="contain" accessible={false} />
        <Text accessibilityElementsHidden style={styles.arrow}>→</Text>
        <View style={styles.shadowPreview}><Image source={flowerShadowQuestions[2].shadows[1]} style={styles.shadow} resizeMode="contain" accessible={false} /></View>
      </View>
      <Text style={styles.description}>꽃 그림을 보고 같은 그림자를 골라요.</Text>
    </Pressable>
  </DetailLayout>;
}

const styles = StyleSheet.create({
  card: { borderRadius: 23, borderWidth: 1, padding: 18, marginBottom: 15 },
  first: { backgroundColor: '#EDF3E7', borderColor: '#D8E2D0' },
  fourth: { backgroundColor: '#FFF0F3', borderColor: '#EED7DF' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  number: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#6E775C', includeFontPadding: false },
  title: { marginTop: 4, fontFamily: fonts.bold, fontSize: 22, lineHeight: 34, color: colors.ink, includeFontPadding: false },
  preview: { minHeight: 94, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  previewText: { flexShrink: 1, fontFamily: fonts.medium, fontSize: 17, lineHeight: 27, color: '#647457', includeFontPadding: false },
  flower: { width: 91, height: 91 },
  shadowPreview: { width: 78, height: 78, borderRadius: 17, backgroundColor: '#9752AA', alignItems: 'center', justifyContent: 'center' },
  shadow: { width: 65, height: 65 },
  arrow: { fontFamily: fonts.bold, fontSize: 24, color: '#8A7D74' },
  description: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, color: '#67705D', includeFontPadding: false },
  pressed: { opacity: 0.78 },
});
