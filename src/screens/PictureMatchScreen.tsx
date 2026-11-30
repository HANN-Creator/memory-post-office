import { useActivityLayout, useResponsiveTextStyles } from '../layout';
import { useRef, useState } from 'react';
import { randomUUID } from 'expo-crypto';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, fonts } from '../theme';
import { useSession } from '../services/session';
import { dataService } from '../services/data';
import { authErrorMessage } from '../services/auth';
import { ServiceNotice } from '../components/ServiceNotice';
import { playSound } from '../features/sound/sounds';
import type { ActivityStackScreenProps } from '../navigation/types';

const choices = [
  { id: 'yellow', color: '#E9BF55', petals: 7, label: '꽃잎 일곱 장인 노란 꽃' },
  { id: 'coral', color: '#ED9976', petals: 5, label: '꽃잎 다섯 장인 주황 꽃' },
  { id: 'blue', color: '#9DB8C1', petals: 4, label: '꽃잎 네 장인 파란 꽃' },
] as const;

function Flower({ color, petals, size = 90 }: { color: string; petals: number; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 100 110">
    <Path d="M50 48v53" stroke="#8AA66F" strokeWidth={6} strokeLinecap="round" />
    <Ellipse cx={37} cy={77} rx={9} ry={18} rotation={-44} origin="37,77" fill="#A5BD85" />
    <Ellipse cx={63} cy={84} rx={9} ry={18} rotation={44} origin="63,84" fill="#A5BD85" />
    <G fill={color}>{Array.from({ length: petals }, (_, i) => <Ellipse key={i} cx={50} cy={24} rx={12} ry={18} rotation={i * 360 / petals} origin="50,40" />)}</G>
    <Circle cx={50} cy={40} r={11} fill="#F7D577" />
  </Svg>;
}

export function PictureMatchScreen({ navigation }: ActivityStackScreenProps<'PictureMatch'>) {
  const [selected, setSelected] = useState<string | null>(null);
  const session = useSession();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const request = useRef<{ id: string; answer: string } | null>(null);
  const correct = selected === 'coral';
  const { contentWidth, fontScale, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const stacked = contentWidth < 290 || fontScale > 1.25;
  async function choose(answer: string) {
    if (busy || correct) return;
    if (!session) { setSelected(answer); if (answer === 'coral') void playSound('correct'); return; }
    if (request.current?.answer !== answer) request.current = { id: randomUUID(), answer };
    setBusy(true); setNotice('');
    try { const result = await dataService.submitAnswer(request.current.id, answer); setSelected(result.answer); setNotice('활동 기록을 저장했어요.'); if (result.correct) void playSound('correct'); }
    catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }
  return <DetailLayout title="같은 그림 찾기" badge={session ? '인지활동' : '미리보기'} description="위와 같은 꽃을 하나 골라보세요."
    questionAudio="같은 꽃을 하나 골라주세요." onBack={() => navigation.goBack()}>
    <Text style={styles.preview}>{session ? '답을 고르면 활동 기록에 저장돼요.' : '예시 활동 · 기록은 저장되지 않아요'}</Text>
    <View accessible accessibilityLabel="기준 그림, 꽃잎 다섯 장인 주황 꽃" style={styles.reference}><Text style={styles.referenceLabel}>이 꽃과 같은 그림은?</Text><Flower color="#ED9976" petals={5} size={tablet ? 170 : 132} /></View>
    <View style={[styles.choices, stacked && { flexDirection: 'column' }]}>
      {choices.map((choice, index) => <Pressable key={choice.id} accessibilityRole="button" accessibilityLabel={`${index + 1}번 그림, ${choice.label}`} accessibilityState={{ selected: selected === choice.id, disabled: correct || busy }} disabled={correct || busy}
        onPress={() => choose(choice.id)} style={({ pressed }) => [styles.choice, selected === choice.id && styles.chosen, correct && choice.id === 'coral' && styles.correctChoice, pressed && { opacity: 0.75 }]}>
        <Flower color={choice.color} petals={choice.petals} size={tablet ? 99 : 72} /><Text style={styles.number}>{index + 1}번</Text>
      </Pressable>)}
    </View>
    <View accessibilityLiveRegion="polite" style={[styles.feedback, correct && styles.correctFeedback]}>
      <Text style={styles.feedbackTitle}>{correct ? '같은 꽃을 찾으셨어요!' : selected ? '한 번 더 살펴볼까요?' : '같은 꽃 그림을 골라주세요.'}</Text>
      <Text style={styles.feedbackText}>{correct ? '꽃잎의 모양과 개수가 같아요.' : selected ? '꽃잎의 모양과 개수를 비교해 보세요.' : '천천히 골라도 괜찮아요.'}</Text>
    </View>
    <ServiceNotice message={busy ? '기록을 저장하고 있어요.' : notice} />
    {correct && <><PrimaryButton title="활동 마치기" onPress={() => navigation.replace('ActivityComplete', {
      activityId: 'attention', count: 1, correct: 1, saved: !!session,
      activityTitle: '같은 그림 찾기', summary: '꽃잎 모양과 개수가 같은 꽃을 찾았어요.',
    })} style={styles.again} /><PrimaryButton title="다시 해보기" onPress={() => { setSelected(null); setNotice(''); request.current = null; }} style={styles.again} /></>}
    <PrimaryButton title="활동 선택으로" onPress={() => navigation.popTo('Activities')} />
  </DetailLayout>;
}

const baseStyles = StyleSheet.create({
  preview: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, color: colors.body, marginBottom: 16 },
  reference: { backgroundColor: '#FFF5D9', borderRadius: 24, padding: 18, alignItems: 'center', gap: 12 },
  referenceLabel: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink, textAlign: 'center' },
  choices: { flexDirection: 'row', gap: 10, marginTop: 18 },
  choice: { flex: 1, minHeight: 132, borderWidth: 2, borderColor: '#E6E2D0', borderRadius: 18, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', padding: 8, gap: 8 },
  chosen: { borderColor: '#C19C4F', backgroundColor: '#FFF7DF' },
  correctChoice: { borderColor: '#6F8E51', backgroundColor: '#EDF3E2' },
  number: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 28, color: colors.ink },
  feedback: { marginVertical: 20, padding: 18, backgroundColor: '#F8F4E9', borderRadius: 18, gap: 6 },
  correctFeedback: { backgroundColor: '#EDF3E2' },
  feedbackTitle: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 30, color: colors.ink },
  feedbackText: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 30, color: colors.body },
  again: { marginBottom: 14 },
});

const tabletStyles = { choice: { minHeight: 156 } };
