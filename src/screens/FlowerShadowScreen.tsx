import { useRef, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { flowerShadowAnswer, flowerShadowExerciseId, flowerShadowQuestions, type FlowerShadowQuestion } from '../data/flowerShadow';
import { playSound } from '../features/sound/sounds';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { useSession } from '../services/session';
import { colors, fonts } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

type Phase = 'example' | 'puzzle' | 'done';

function ShadowChoices({ question, selected, example, stacked, onSelect }: {
  question: FlowerShadowQuestion;
  selected: number | null;
  example: boolean;
  stacked: boolean;
  onSelect: (index: number) => void;
}) {
  return <View style={styles.choices}>
    {question.shadows.map((shadow, index) => {
      const right = index === question.correctIndex;
      const highlighted = example ? right : selected === index;
      const wrong = highlighted && !right;
      return <Pressable key={index} accessibilityRole="button"
        accessibilityLabel={`${index + 1}번 그림자${example && right ? ', 예시 정답' : ''}`}
        accessibilityState={{ selected: highlighted, disabled: example || (!example && selected === question.correctIndex) }}
        disabled={example || (!example && selected === question.correctIndex)} onPress={() => onSelect(index)}
        style={({ pressed }) => [styles.choice, stacked ? styles.stackedChoice : styles.twoColumnChoice, { backgroundColor: question.choiceColor }, highlighted && styles.chosen, wrong && styles.wrong, pressed && styles.pressed]}>
        <Text style={styles.choiceNumber}>{index + 1}</Text>
        <Image source={shadow} style={styles.shadowImage} resizeMode="contain" accessible={false} />
        {highlighted && right && <Text style={styles.correctLabel}>{example ? '예시 정답' : '정답!'}</Text>}
      </Pressable>;
    })}
  </View>;
}

export function FlowerShadowScreen({ navigation }: HomeStackScreenProps<'FlowerShadow'>) {
  const session = useSession();
  const requestId = useRef('');
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 350 || fontScale > 1.3;
  const [phase, setPhase] = useState<Phase>('example');
  const [started, setStarted] = useState(false);
  const [questionIndex, setQuestionIndex] = useState(1);
  const [selected, setSelected] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const question = flowerShadowQuestions[phase === 'example' ? 0 : questionIndex];
  const correct = selected === question.correctIndex;
  const solvedCount = questionIndex - 1 + (phase === 'puzzle' && correct ? 1 : 0);

  function choose(index: number) {
    if (correct) return;
    setSelected(index);
    if (index === question.correctIndex) void playSound('correct');
  }

  function next() {
    if (!correct) return;
    if (questionIndex === flowerShadowQuestions.length - 1) {
      setPhase('done');
      return;
    }
    setQuestionIndex(value => value + 1);
    setSelected(null);
  }

  async function finishActivity() {
    if (busy) return;
    setNotice('');
    if (session) {
      setBusy(true);
      try {
        if (!requestId.current) requestId.current = randomUUID();
        const result = await dataService.submitExercise(requestId.current, flowerShadowExerciseId, flowerShadowAnswer);
        if (!result.correct) {
          setNotice('활동 기록을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.');
          setBusy(false);
          return;
        }
        void playSound('saved');
      } catch (error) {
        setNotice(authErrorMessage(error));
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    void playSound('complete');
    navigation.replace('ActivityComplete', {
      activityId: 'spatial', count: 5, correct: 5, saved: !!session,
      activityTitle: '그림자 찾기', summary: '다섯 가지 꽃의 그림자를 모두 찾았어요.',
    });
  }

  return <View style={styles.screen}>
    <DetailLayout key={`${phase}-${questionIndex}`} title="같은 그림의 그림자 찾기" badge="시공간능력 · 4번"
      description={phase === 'done' ? '꽃 그림자 다섯 개를 모두 찾았어요.' : '꽃의 모양을 살펴보고 같은 그림자를 골라 보세요.'}
      onBack={() => navigation.goBack()}>
      {phase === 'example' && <View style={styles.exampleNotice}>
        <Text style={styles.noticeTitle}>먼저 예시를 살펴봐요</Text>
        <Text style={styles.noticeText}>꽃송이 두 개와 잎의 모양이 같은 3번 그림자에 표시했어요.</Text>
      </View>}

      {phase === 'puzzle' && <View style={styles.progressCard}>
        <Text style={styles.progressLabel}>그림 {question.number} / 6</Text>
        <Text accessibilityLiveRegion="polite" style={styles.progressNumber}>찾은 그림자 {solvedCount} / 5개</Text>
        <View accessibilityRole="progressbar" accessibilityLabel="그림자 찾기 진행"
          accessibilityValue={{ min: 0, max: 5, now: solvedCount }} style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${solvedCount * 20}%` }]} />
        </View>
      </View>}

      {phase !== 'done' ? <>
        <View style={styles.flowerCard} accessible accessibilityLabel={`기준 꽃 그림, ${question.flowerDescription}`}>
          <Text style={styles.flowerLabel}>이 꽃의 그림자를 찾아보세요</Text>
          <Image source={question.flower} style={styles.flowerImage} resizeMode="contain" accessible={false} />
        </View>
        <Text style={styles.choiceHeading}>같은 모양은 몇 번일까요?</Text>
        <ShadowChoices question={question} selected={selected} example={phase === 'example'} stacked={stacked} onSelect={choose} />
        {phase === 'puzzle' && <>
          <Text accessibilityLiveRegion="polite" style={[styles.feedback, selected !== null && !correct && styles.wrongFeedback]}>
            {selected === null ? '꽃잎과 잎의 모양을 천천히 비교해 보세요.' : correct ? '맞아요! 꽃과 잎의 모양이 같아요.' : '조금 달라요. 꽃잎과 잎을 다시 살펴보고 다른 그림자를 골라 보세요.'}
          </Text>
          <Pressable accessibilityRole="button" onPress={() => setPhase('example')} style={styles.exampleButton}>
            <Text style={styles.exampleLink}>예시 다시 보기</Text>
          </Pressable>
        </>}
      </> : <View style={styles.doneCard}>
        <Image source={flowerShadowQuestions[5].flower} style={styles.doneFlower} resizeMode="contain" accessible={false} />
        <Text style={styles.doneTitle}>다섯 그림자를 모두 찾았어요!</Text>
        <Text style={styles.doneText}>꽃과 잎의 모양을 꼼꼼히 살펴보셨어요.</Text>
        <ServiceNotice message={notice} />
      </View>}
    </DetailLayout>
    <View style={styles.footer}>
      <PrimaryButton title={phase === 'example' ? started ? '계속 그림자 찾기' : '직접 그림자 찾기' : phase === 'done' ? '활동 기록하고 마치기' : questionIndex === flowerShadowQuestions.length - 1 ? '활동 마치기' : '다음 꽃으로'}
        disabled={phase === 'puzzle' && !correct} busy={busy}
        onPress={() => {
          if (phase === 'example') { setStarted(true); setPhase('puzzle'); }
          else if (phase === 'done') void finishActivity();
          else next();
        }} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  exampleNotice: { padding: 17, borderRadius: 20, backgroundColor: '#FFF1CB', marginBottom: 16 },
  noticeTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: colors.ink, includeFontPadding: false },
  noticeText: { marginTop: 4, fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.body, includeFontPadding: false },
  progressCard: { marginBottom: 16, padding: 16, borderRadius: 19, backgroundColor: '#F0F4EB' },
  progressLabel: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: '#687861', includeFontPadding: false },
  progressNumber: { marginTop: 2, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  progressTrack: { height: 12, marginTop: 10, borderRadius: 8, backgroundColor: '#D7E1CE', overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: '#E8BD55' },
  flowerCard: { minHeight: 204, alignItems: 'center', justifyContent: 'center', padding: 12, borderRadius: 22, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9E3D5' },
  flowerLabel: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 29, color: colors.ink, includeFontPadding: false },
  flowerImage: { width: 166, height: 166 },
  choiceHeading: { marginTop: 20, fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: colors.ink, includeFontPadding: false },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 12 },
  choice: { minHeight: 158, borderRadius: 20, borderWidth: 4, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center', padding: 14 },
  twoColumnChoice: { width: '48%' },
  stackedChoice: { width: '100%' },
  choiceNumber: { position: 'absolute', top: 8, left: 8, width: 31, height: 31, borderRadius: 16, overflow: 'hidden', textAlign: 'center', lineHeight: 31, backgroundColor: '#FFFFFF', color: '#38453B', fontFamily: fonts.bold, fontSize: 17 },
  shadowImage: { width: 112, height: 112 },
  chosen: { borderColor: '#245E35' },
  wrong: { borderColor: '#A52641' },
  correctLabel: { position: 'absolute', bottom: 7, right: 8, overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 4, borderRadius: 10, backgroundColor: '#FFFFFF', color: '#245E35', fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, includeFontPadding: false },
  feedback: { minHeight: 55, marginTop: 16, fontFamily: fonts.medium, fontSize: 17, lineHeight: 27, color: '#526C49', includeFontPadding: false },
  wrongFeedback: { color: '#994254' },
  exampleButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  exampleLink: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: '#7A7052', textDecorationLine: 'underline', includeFontPadding: false },
  doneCard: { alignItems: 'center', padding: 24, borderRadius: 24, backgroundColor: '#FFF1CB', gap: 10 },
  doneFlower: { width: 150, height: 150 },
  doneTitle: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  doneText: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 27, color: colors.body, textAlign: 'center', includeFontPadding: false },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, backgroundColor: '#FFFDF8', borderTopWidth: 1, borderTopColor: '#EBE8DA' },
  pressed: { opacity: 0.82 },
});
