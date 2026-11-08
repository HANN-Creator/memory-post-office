import { StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ExerciseArt } from '../components/ExerciseArt';
import { activities } from '../data/activities';
import { colors, fonts } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

export function ActivityCompleteScreen({ navigation, route }: HomeStackScreenProps<'ActivityComplete'>) {
  const { activityId, count, correct, saved, story, worksheetTitle } = route.params;
  const title = worksheetTitle ?? activities.find(item => item.id === activityId)?.title ?? '오늘의 활동';
  return <DetailLayout title="오늘도 잘하셨어요!" badge={worksheetTitle ? '학습지 완료' : '활동 완료'} description="나를 위한 작은 시간을 보냈어요." onBack={() => navigation.popTo('Activities')}>
    <View style={styles.hero}><ExerciseArt name="envelope" size={120} /><Text style={styles.heading}>{title}{worksheetTitle ? '를 살펴봤어요' : '를 마쳤어요'}</Text><Text style={styles.summary}>{worksheetTitle ? '천천히 집중해서 살펴보셨어요.' : story ? '소중한 추억 한 편' : `${count}문제를 차근차근 살펴봤어요.`}</Text>{!story && !worksheetTitle && <View style={styles.score}><Text style={styles.scoreNumber}>{correct} / {count}</Text><Text style={styles.note}>맞힌 문제</Text></View>}</View>
    <View style={styles.saved}><Text style={styles.savedTitle}>{saved ? '기록을 남겼어요' : '즐겁게 체험하셨어요'}</Text><Text style={styles.note}>{saved ? '내 정보의 활동·산책 기록에서\n오늘의 활동을 다시 볼 수 있어요.' : '미리보기 기록은 저장되지 않아요.\n로그인하면 나의 활동을 모을 수 있어요.'}</Text></View>
    <View style={{ gap: 12 }}>
      {!!story && <PrimaryButton title="이 이야기로 엽서 쓰기" onPress={() => navigation.navigate('PostcardEditor', { draft: { title: '어릴 적 우리 동네', message: story, theme: 'postoffice' } })} />}
      <PrimaryButton title="다른 활동 해보기" onPress={() => navigation.popTo('Activities')} />
      <PrimaryButton title={saved ? '내 활동 기록 보기' : '로그인하러 가기'} style={styles.secondary} onPress={() => navigation.navigate(saved ? 'History' : 'Login')} />
      <PrimaryButton title="홈으로 돌아가기" style={styles.secondary} onPress={() => navigation.popTo('HomeOverview')} />
    </View>
  </DetailLayout>;
}
const styles = StyleSheet.create({ hero: { alignItems: 'center', padding: 24, backgroundColor: '#FFF1C6', borderRadius: 28, gap: 12 }, heading: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 35, color: colors.ink, textAlign: 'center' }, summary: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 30, color: colors.body, textAlign: 'center' }, score: { alignItems: 'center', marginTop: 10 }, scoreNumber: { fontFamily: fonts.bold, fontSize: 36, lineHeight: 50, color: colors.goldInk }, note: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: colors.body, textAlign: 'center' }, saved: { gap: 8, paddingVertical: 26 }, savedTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: colors.ink, textAlign: 'center' }, secondary: { backgroundColor: '#ECEFE1' } });
