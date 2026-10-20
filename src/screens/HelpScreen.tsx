import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DetailLayout } from '../components/DetailLayout';
import { AppIcon } from '../components/AppIcon';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../navigation/types';
const questions = [
  { title: '효과음을 끄거나 다시 듣고 싶어요', answer: '아래 ‘내 정보’에서 ‘효과음’을 눌러 켜거나 끌 수 있어요. ‘소리 들어보기’로 확인하고, 소리 크기는 기기의 음량 버튼으로 조절해 주세요. 소리를 꺼도 활동 안내는 글과 그림으로 볼 수 있어요.' },
  { title: '인지활동은 어떻게 하나요?', answer: '홈에서 ‘오늘의 인지활동’을 누르고 하고 싶은 활동을 골라주세요. 답을 고른 뒤 ‘선택한 답 확인’을 누르면 돼요. 시간 제한 없이 천천히 하셔도 괜찮아요.' },
  { title: '기록은 어디에서 볼 수 있나요?', answer: '로그인한 뒤 한 활동은 내 정보 → 활동·산책 기록에 남아요. 산책 체험은 끝난 화면에서 ‘체험 기록 저장’을 눌러주세요. 방문자 미리보기의 기록은 저장되지 않아요.' },
  { title: '추억 이야기를 엽서로 남기고 싶어요', answer: '추억 이야기 활동을 마치면 ‘이 이야기로 엽서 쓰기’를 눌러주세요. 제목과 그림을 고른 뒤 저장하면 추억앨범에서 다시 볼 수 있어요.' },
  { title: '산책 지도는 실제 길인가요?', answer: '‘내 주변 지도 보기’에는 실제 지도와 선택한 핀이 표시돼요. 가고 싶은 곳과 피하고 싶은 길은 ‘더 보기 → 지도에서 직접 선택’에서 핀을 놓고 이름을 붙일 수 있어요. ‘길찾기 → 현재 위치로 길찾기’는 도보 길찾기 연결이 준비되면 방문 장소를 경유하고 × 주변 50m를 피하는 왕복 코스를 찾아요. 맞는 코스가 없으면 조건을 바꿔 주세요. 만든 장소는 기기에 저장되며 길찾기를 누르면 필요한 좌표를 서버와 TMAP에 보내요. ‘예시 코스 둘러보기’는 화면 체험용이에요. 실시간 방향 안내와 걸음 수 측정은 아직 제공하지 않아요.' },
  { title: '앱을 다시 열었더니 로그인이 필요해요', answer: '현재는 앱을 다시 시작하거나 웹 화면을 새로고침하면 다시 로그인해야 해요. 같은 이메일로 로그인하면 이전에 저장한 활동과 엽서를 볼 수 있어요.' },
  { title: '이용권이 자동으로 결제되나요?', answer: '현재 앱에서는 결제가 시작되지 않아요. 이용권 화면에서 안내와 주문 내역을 확인할 수 있고, 자동결제 기능은 연결되어 있지 않아요.' },
];
export function HelpScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Help'>) {
  const [open, setOpen] = useState<number | null>(0);
  return <DetailLayout title="사용 도움말" badge="천천히 함께해요" description="궁금한 내용을 눌러보세요." onBack={() => navigation.goBack()}>
    <View style={styles.intro}><AppIcon name="book" size={38} /><Text style={styles.introText}>처음이어도 괜찮아요.{ '\n' }하나씩 살펴볼까요?</Text></View>
    {questions.map((item, index) => <View style={styles.card} key={item.title}><Pressable accessibilityRole="button" accessibilityLabel={item.title} accessibilityState={{ expanded: open === index }} onPress={() => setOpen(open === index ? null : index)} style={styles.question}><Text style={styles.questionText}>{item.title}</Text><AppIcon name={open === index ? 'close' : 'plus'} size={20} /></Pressable>{open === index && <Text style={styles.answer}>{item.answer}</Text>}</View>)}
    <PrimaryButton title="계정 찾기 화면으로" style={{ marginTop: 10 }} onPress={() => navigation.navigate('Recovery')} />
  </DetailLayout>;
}
const styles = StyleSheet.create({ intro: { padding: 22, borderRadius: 23, backgroundColor: '#FFF1C6', flexDirection: 'row', alignItems: 'center', gap: 18, marginBottom: 24 }, introText: { flex: 1, fontFamily: fonts.bold, fontSize: 21, lineHeight: 34, color: colors.ink }, card: { borderWidth: 1, borderColor: '#E4E4D7', borderRadius: 19, backgroundColor: '#FFFFFF', marginBottom: 12, overflow: 'hidden' }, question: { flexDirection: 'row', alignItems: 'center', padding: 19, gap: 12, minHeight: 70 }, questionText: { flex: 1, fontFamily: fonts.bold, fontSize: 18, lineHeight: 29, color: colors.ink }, answer: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 31, color: colors.body, paddingHorizontal: 19, paddingBottom: 21 } });
