import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DetailLayout } from '../components/DetailLayout';
import { AppIcon } from '../components/AppIcon';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../navigation/types';
const questions = [
  { title: '효과음을 끄거나 다시 듣고 싶어요', answer: '아래 ‘내 정보’에서 ‘효과음’을 눌러 켜거나 끌 수 있어요. ‘소리 들어보기’로 확인하고, 소리 크기는 기기의 음량 버튼으로 조절해 주세요. 소리를 꺼도 활동 안내는 글과 그림으로 볼 수 있어요.' },
  { title: '인지활동은 어떻게 하나요?', answer: '홈에서 ‘오늘의 인지활동’을 누르고 하고 싶은 활동을 골라주세요. 답을 고른 뒤 ‘선택한 답 확인’을 누르면 돼요. 시간 제한 없이 천천히 하셔도 괜찮아요.' },
  { title: '기록은 어디에서 볼 수 있나요?', answer: '저장한 활동은 ‘내 기록’ 탭에서 볼 수 있어요.' },
  { title: '앱을 다시 열었더니 로그인이 필요해요', answer: '같은 브라우저 탭에서는 로그인 유효기간 동안 새로고침해도 로그인 상태가 이어져요. 처음 화면이 나오면 ‘카카오톡으로 바로 시작하기’를 눌러 주세요.' },
  { title: '이용권이 자동으로 결제되나요?', answer: '현재 앱에서는 결제가 시작되지 않아요. 이용권 화면에서 안내와 주문 내역을 확인할 수 있고, 자동결제 기능은 연결되어 있지 않아요.' },
];
export function HelpScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Help'>) {
  const [open, setOpen] = useState<number | null>(0);
  return <DetailLayout title="사용 도움말" badge="천천히 함께해요" description="궁금한 내용을 눌러보세요." onBack={() => navigation.goBack()}>
    <View style={styles.intro}><AppIcon name="book" size={38} /><Text style={styles.introText}>처음이어도 괜찮아요.{ '\n' }하나씩 살펴볼까요?</Text></View>
    {questions.map((item, index) => <View style={styles.card} key={item.title}><Pressable accessibilityRole="button" accessibilityLabel={item.title} accessibilityState={{ expanded: open === index }} onPress={() => setOpen(open === index ? null : index)} style={styles.question}><Text style={styles.questionText}>{item.title}</Text><AppIcon name={open === index ? 'close' : 'plus'} size={20} /></Pressable>{open === index && <Text style={styles.answer}>{item.answer}</Text>}</View>)}
  </DetailLayout>;
}
const styles = StyleSheet.create({ intro: { padding: 22, borderRadius: 23, backgroundColor: '#FFF1C6', flexDirection: 'row', alignItems: 'center', gap: 18, marginBottom: 24 }, introText: { flex: 1, fontFamily: fonts.bold, fontSize: 23, lineHeight: 37, color: colors.ink }, card: { borderWidth: 1, borderColor: '#E4E4D7', borderRadius: 19, backgroundColor: '#FFFFFF', marginBottom: 12, overflow: 'hidden' }, question: { flexDirection: 'row', alignItems: 'center', padding: 19, gap: 12, minHeight: 70 }, questionText: { flex: 1, fontFamily: fonts.bold, fontSize: 20, lineHeight: 32, color: colors.ink }, answer: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 34, color: colors.body, paddingHorizontal: 19, paddingBottom: 21 } });
