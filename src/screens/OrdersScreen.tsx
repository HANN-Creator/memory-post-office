import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { returnToWelcome } from '../navigation/returnToWelcome';
import { ServiceNotice } from '../components/ServiceNotice';
import { AppIcon } from '../components/AppIcon';
import { ExerciseArt } from '../components/ExerciseArt';
import { dataService, type PaymentOrder } from '../services/data';
import { authErrorMessage } from '../services/auth';
import { useSession } from '../services/session';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../navigation/types';
export const orderStatus = (status: PaymentOrder['status']) => status === 'PAID' ? '결제 완료' : status === 'PENDING' ? '결제 대기' : '상태 확인 필요';
export function OrdersScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Orders'>) {
  const session = useSession();
  const [orders, setOrders] = useState<PaymentOrder[]>([]); const [page, setPage] = useState(0); const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false); const [notice, setNotice] = useState(''); const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => { let active = true; setOrders([]); setPage(0); setMore(false); setNotice(''); if (session) { setBusy(true); dataService.orders().then(result => { if (active) { setOrders(result.items); setMore(result.hasNext); } }).catch(error => { if (active) setNotice(authErrorMessage(error)); }).finally(() => { if (active) setBusy(false); }); } return () => { active = false; }; }, [session, revision]));
  async function loadMore() { if (busy) return; setBusy(true); setNotice(''); try { const result = await dataService.orders(page + 1); setOrders(old => [...old, ...result.items]); setPage(result.page); setMore(result.hasNext); } catch (error) { setNotice(authErrorMessage(error)); } finally { setBusy(false); } }
  return <DetailLayout title="주문·결제 내역" badge="나의 이용권" description="이용권의 결제 상태를 확인해요." onBack={() => navigation.goBack()}>
    {!session ? <><Text style={styles.note}>로그인하면 나의 내역을 볼 수 있어요.</Text><PrimaryButton title="로그인하러 가기" onPress={() => returnToWelcome(navigation)} /></> : <>
      {busy && !orders.length && <Text style={styles.note}>내역을 불러오고 있어요.</Text>}
      {!busy && !notice && !orders.length && <View style={styles.empty}><ExerciseArt name="ticket" size={100} /><Text style={styles.title}>아직 주문 내역이 없어요</Text><Text style={styles.note}>이용권을 주문하면{ '\n' }이곳에서 확인할 수 있어요.</Text><PrimaryButton title="이용권 안내 보기" onPress={() => navigation.navigate('Feature', { feature: 'membership' })} /></View>}
      {orders.map(order => <Pressable key={order.id} accessibilityRole="button" accessibilityLabel={`${order.orderName}, ${orderStatus(order.status)}, ${order.amount.toLocaleString('ko-KR')}원`} onPress={() => navigation.navigate('OrderDetail', { id: order.id })} style={styles.card}><View style={styles.top}><Text style={styles.status}>{orderStatus(order.status)}</Text><AppIcon name="chevron" /></View><Text style={styles.title}>{order.orderName}</Text><Text style={styles.amount}>{order.amount.toLocaleString('ko-KR')}원</Text><Text style={styles.date}>{new Date(order.createdAt).toLocaleDateString('ko-KR')}</Text></Pressable>)}
      <ServiceNotice message={notice} />{!!notice && <PrimaryButton title="다시 불러오기" onPress={() => setRevision(value => value + 1)} />}{more && <PrimaryButton title="이전 내역 더 보기" busy={busy} onPress={loadMore} />}
    </>}
  </DetailLayout>;
}
export function OrderDetailScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'OrderDetail'>) {
  const session = useSession(); const [order, setOrder] = useState<PaymentOrder | null>(null); const [notice, setNotice] = useState(''); const [busy, setBusy] = useState(false); const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => { let active = true; setOrder(null); setNotice(''); if (session) { setBusy(true); dataService.order(route.params.id).then(value => { if (active) setOrder(value); }).catch(error => { if (active) setNotice(authErrorMessage(error)); }).finally(() => { if (active) setBusy(false); }); } return () => { active = false; }; }, [route.params.id, session, revision]));
  return <DetailLayout title="주문 상세" badge="나의 이용권" description="서버에서 확인한 주문 정보예요." onBack={() => navigation.goBack()}>
    {!session ? <PrimaryButton title="로그인하러 가기" onPress={() => returnToWelcome(navigation)} /> : order ? <><View style={styles.empty}><AppIcon name={order.status === 'PAID' ? 'check' : 'ticket'} size={55} /><Text style={styles.title}>{orderStatus(order.status)}</Text><Text style={styles.note}>{order.status === 'PAID' ? '이용권 결제가 확인되었어요.' : '아직 결제가 완료되지 않았어요.'}</Text></View><View style={styles.card}><Text style={styles.title}>{order.orderName}</Text><Text style={styles.amount}>{order.amount.toLocaleString('ko-KR')}원</Text><Text style={styles.note}>주문일 {new Date(order.createdAt).toLocaleString('ko-KR')}</Text>{!!order.paidAt && <Text style={styles.note}>결제일 {new Date(order.paidAt).toLocaleString('ko-KR')}</Text>}<Text style={styles.date}>주문 번호</Text><Text selectable style={styles.identifier}>{order.id}</Text></View><PrimaryButton title="이용권 상태 보기" onPress={() => navigation.navigate('Feature', { feature: 'membership' })} /></> : <ServiceNotice message={busy ? '주문을 불러오고 있어요.' : notice} />}
    {!!notice && <PrimaryButton title="다시 불러오기" onPress={() => setRevision(value => value + 1)} />}
  </DetailLayout>;
}
const styles = StyleSheet.create({ empty: { alignItems: 'center', padding: 24, gap: 14, backgroundColor: '#F2F4E8', borderRadius: 25, marginBottom: 24 }, title: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 36, color: colors.ink }, note: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 34, color: colors.body, marginBottom: 12 }, card: { padding: 22, borderWidth: 1, borderColor: '#E3E3D5', borderRadius: 22, backgroundColor: '#FFFFFF', gap: 12, marginBottom: 18 }, top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, status: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 29, color: colors.goldInk, backgroundColor: '#FFF0BE', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 }, amount: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 45, color: colors.goldInk }, date: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: colors.body }, identifier: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 29, color: colors.ink } });
