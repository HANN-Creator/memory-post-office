import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { returnToWelcome } from '../navigation/returnToWelcome';
import { ServiceNotice } from '../components/ServiceNotice';
import { ExerciseArt } from '../components/ExerciseArt';
import { useMembershipInfo } from '../features/membership/useMembershipInfo';
import { useSession } from '../services/session';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../navigation/types';
export function CheckoutScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Checkout'>) {
  const session = useSession(); const { plan, busy, notice, reload } = useMembershipInfo();
  return <DetailLayout title="이용권 확인" badge="결제 전 살펴보기" description="기간과 금액을 차근차근 확인해 주세요." onBack={() => navigation.goBack()}>
    <View style={styles.card}><View style={styles.product}><ExerciseArt name="ticket" size={68} /><Text style={styles.name}>{plan?.title ?? '추억우체국 30일 이용권'}</Text></View><View style={styles.divider} /><View style={styles.row}><Text style={styles.label}>이용 기간</Text><Text style={styles.value}>승인일부터 30일</Text></View><View style={styles.row}><Text style={styles.label}>결제 방식</Text><Text style={styles.value}>1회 결제</Text></View><View style={styles.divider} /><Text style={styles.label}>결제 금액</Text><Text style={styles.price}>{busy ? '확인하고 있어요' : plan?.amount ? `${plan.amount.toLocaleString('ko-KR')}원` : '가격이 정해지면 안내해 드려요'}</Text></View>
    <View style={styles.notice}><Text style={styles.noticeTitle}>결제 서비스를 준비하고 있어요</Text><Text style={styles.description}>현재는 결제하거나 카드 정보를 입력하지 않아요. 이용권 출시 후 이 화면에서 안내해 드릴게요.</Text></View>
    <ServiceNotice message={notice} />
    {!!notice && <PrimaryButton title="다시 불러오기" onPress={reload} style={{ marginBottom: 12 }} />}
    <PrimaryButton title="결제 준비 중" disabled onPress={() => {}} />
    {!session && <PrimaryButton title="먼저 로그인하기" onPress={() => returnToWelcome(navigation)} style={styles.secondary} />}
    <PrimaryButton title="주문·결제 내역 보기" onPress={() => navigation.navigate('Orders')} style={styles.secondary} />
    <Text style={styles.footer}>화면을 둘러보는 것만으로{ '\n' }주문이나 결제가 발생하지 않아요.</Text>
  </DetailLayout>;
}
const styles = StyleSheet.create({ card: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E1D3', borderRadius: 24, padding: 22, gap: 17 }, product: { flexDirection: 'row', alignItems: 'center', gap: 14 }, name: { flex: 1, fontFamily: fonts.bold, fontSize: 24, lineHeight: 37, color: colors.ink }, divider: { height: 1, backgroundColor: '#EBE9DD' }, row: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }, label: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 33, color: colors.body }, value: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 31, color: colors.ink }, price: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 42, color: colors.goldInk }, notice: { marginVertical: 23, padding: 20, borderRadius: 20, backgroundColor: '#FFF2CE', gap: 10 }, noticeTitle: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 34, color: colors.ink }, description: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 34, color: colors.body }, secondary: { backgroundColor: '#EEF0E4', marginTop: 12 }, footer: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 29, color: colors.body, textAlign: 'center', marginTop: 20 } });
