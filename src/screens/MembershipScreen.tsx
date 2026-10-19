import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { AppIcon, type IconName } from '../components/AppIcon';
import { ExerciseArt } from '../components/ExerciseArt';
import { useMembershipInfo } from '../features/membership/useMembershipInfo';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../navigation/types';
const items: { icon: IconName; title: string; text: string }[] = [
  { icon: 'book', title: '하루 한 번, 즐거운 활동', text: '그림과 낱말을 천천히 살펴보세요.' },
  { icon: 'envelope', title: '차곡차곡 모으는 추억', text: '나의 이야기를 엽서로 남겨보세요.' },
  { icon: 'album', title: '다시 보는 나의 기록', text: '지나온 활동을 한곳에서 확인해요.' },
];
export function MembershipScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Feature'>) {
  const { plan, membership, busy, notice, reload } = useMembershipInfo();
  return <DetailLayout title="추억우체국 이용권" badge="매일 만나는 작은 즐거움" description="나의 하루에 따뜻한 이야기를 더해요." onBack={() => navigation.goBack()}>
    <View style={styles.hero}><ExerciseArt name="stamp" size={94} /><Text style={styles.heroTitle}>{membership?.active ? '이용권을 사용하고 있어요' : '추억을 모으는 30일'}</Text><Text style={styles.heroText}>{membership?.active && membership.validUntil ? `${new Date(membership.validUntil).toLocaleDateString('ko-KR')}까지` : '익숙한 활동부터, 나의 속도로'}</Text></View>
    <View style={styles.benefits}>{items.map(item => <View key={item.title} style={styles.row}><View style={styles.icon}><AppIcon name={item.icon} size={26} /></View><View style={{ flex: 1, gap: 5 }}><Text style={styles.title}>{item.title}</Text><Text style={styles.text}>{item.text}</Text></View></View>)}</View>
    <View style={styles.plan}><View style={styles.planTop}><Text style={styles.title}>{plan?.title ?? '30일 이용권'}</Text><Text style={styles.tag}>1회 이용권</Text></View><Text style={styles.price}>{busy ? '불러오는 중' : plan?.amount ? `${plan.amount.toLocaleString('ko-KR')}원` : '가격 안내 예정'}</Text><Text style={styles.text}>자동으로 결제되지 않아요.</Text></View>
    <ServiceNotice message={notice} />
    {!!notice && <PrimaryButton title="다시 불러오기" onPress={reload} style={styles.secondary} />}
    <PrimaryButton title="이용권 자세히 보기" onPress={() => navigation.navigate('Checkout')} style={{ marginTop: 18 }} />
    <PrimaryButton title="주문·결제 내역" onPress={() => navigation.navigate('Orders')} style={styles.secondary} />
    <Text style={styles.footer}>현재 결제는 준비 중이에요.{ '\n' }지금 연결된 활동은 이용권 없이 이용할 수 있어요.</Text>
  </DetailLayout>;
}
const styles = StyleSheet.create({ hero: { borderRadius: 27, backgroundColor: '#FFF0BC', alignItems: 'center', padding: 24, gap: 10 }, heroTitle: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 36, color: colors.ink, textAlign: 'center' }, heroText: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 28, color: colors.goldInk }, benefits: { gap: 22, marginVertical: 27 }, row: { flexDirection: 'row', alignItems: 'center', gap: 14 }, icon: { width: 50, height: 50, borderRadius: 18, backgroundColor: '#EDF1E3', alignItems: 'center', justifyContent: 'center' }, title: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 30, color: colors.ink }, text: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 27, color: colors.body }, plan: { borderWidth: 2, borderColor: '#D8BA69', borderRadius: 22, padding: 20, gap: 12, backgroundColor: '#FFFFFF' }, planTop: { gap: 8, alignItems: 'flex-start' }, tag: { backgroundColor: '#EDF2E4', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 4, fontFamily: fonts.medium, fontSize: 14, lineHeight: 22, color: colors.ink }, price: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 42, color: colors.goldInk }, secondary: { backgroundColor: '#ECEFE1', marginTop: 12 }, footer: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 26, color: colors.body, textAlign: 'center', marginTop: 20 } });
