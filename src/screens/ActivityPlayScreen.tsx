import { useActivityLayout, useResponsiveTextStyles } from '../layout';
import { useRef, useState } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { ExerciseArt } from '../components/ExerciseArt';
import { activities } from '../data/activities';
import { lessonFor } from '../data/exercises';
import { useSession } from '../services/session';
import { dataService } from '../services/data';
import { authErrorMessage } from '../services/auth';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import type { ActivityStackScreenProps } from '../navigation/types';

type Result = { correct: boolean; scored: boolean; feedback: string; saved: boolean };
export function ActivityPlayScreen({ navigation, route }: ActivityStackScreenProps<'ActivityPlay'>) {
  const lesson = lessonFor(route.params.id);
  const [index, setIndex] = useState(() => Math.max(0, lesson.findIndex(item => item.id === route.params.startExerciseId)));
  const [selected, setSelected] = useState('');
  const [sequence, setSequence] = useState<string[]>([]);
  const [story, setStory] = useState('');
  const [remembering, setRemembering] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [completed, setCompleted] = useState<Result[]>([]);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const request = useRef<{ id: string; answer: string; exercise: string } | null>(null);
  const session = useSession();
  const { contentWidth, tablet, fontScale } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const stacked = contentWidth < 290 || fontScale > 1.25;
  const question = lesson[index];
  if (!question) return <DetailLayout title="활동을 다시 골라주세요" onBack={() => navigation.goBack()}><PrimaryButton title="활동 선택으로" onPress={() => navigation.popTo('Activities')} /></DetailLayout>;
  const reflection = question.kind === 'reflection';
  const domain = activities.find(activity => activity.id === route.params.id)?.domain;
  const showMemory = question.kind === 'memory' && remembering;
  const audio = showMemory ? question.cue : question.prompt;
  const answer = reflection ? story.trim() : question.kind === 'sequence' ? sequence.join(',') : selected;
  const ready = reflection ? !!answer : question.kind === 'sequence' ? sequence.length === question.choices.length : !!answer;

  async function submit() {
    if (!ready || busy || result) return;
    Keyboard.dismiss(); setBusy(true); setNotice('');
    if (request.current?.answer !== answer || request.current?.exercise !== question.id) request.current = { id: randomUUID(), answer, exercise: question.id };
    try {
      const response: Result = session
        ? { ...await dataService.submitExercise(request.current.id, question.id, answer), saved: true }
        : { correct: reflection || answer === question.answer, scored: !reflection, feedback: question.explanation, saved: false };
      setResult(response);
      if (response.scored && response.correct) void playSound('correct');
      else if (!response.scored && response.saved) void playSound('saved');
    } catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }
  function next() {
    if (!result) return;
    const all = [...completed, result];
    if (index + 1 === lesson.length) {
      const scored = all.filter(item => item.scored);
      navigation.replace('ActivityComplete', {
        activityId: route.params.id,
        count: scored.length,
        correct: scored.filter(item => item.correct).length,
        saved: all.every(item => item.saved),
        unscored: scored.length === 0,
        activityTitle: all.length === 1 ? question.title : undefined,
        summary: reflection ? '오늘 떠올린 추억을 이야기로 남겼어요.' : undefined,
      });
    } else { setCompleted(all); setIndex(index + 1); setSelected(''); setSequence([]); setRemembering(true); setResult(null); setNotice(''); request.current = null; }
  }
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><DetailLayout key={index} title={question.title}
    badge={reflection ? '나의 소중한 기억' : domain} questionAudio={audio}
    questionResetKey={result ? 'answered' : null} onBack={() => navigation.goBack()}>
    <View accessibilityRole="progressbar" accessibilityLabel="활동 진행" accessibilityValue={{ min: 0, max: lesson.length, now: index + 1 }} style={styles.progress}><View style={[styles.progressFill, { width: `${(index + 1) / lesson.length * 100}%` }]} /></View>
    <Text style={styles.prompt}>{showMemory ? question.cue : question.prompt}</Text>
    {question.kind === 'word' && <View style={styles.cueCard}><Text style={styles.small}>마지막 글자를 이어주세요</Text><Text style={styles.word}>{question.cue.slice(0, -1)}<Text style={styles.lastLetter}>{question.cue.slice(-1)}</Text></Text><Text style={styles.small}>↓</Text><Text style={styles.nextWord}>{selected ? question.choices.find(item => item.id === selected)?.label : '어떤 낱말이 이어질까요?'}</Text></View>}
    {question.kind === 'shape' && <View accessible accessibilityLabel={`기준 그림자, ${question.cue === 'triangle' ? '세모' : question.cue === 'circle' ? '동그라미' : '네모'}`} style={styles.cueCard}><ExerciseArt name={question.cue} silhouette size={120} /><Text style={styles.small}>이 그림자와 같은 모양은?</Text></View>}
    {showMemory && <><View style={[styles.memoryBoard, stacked && { flexDirection: 'column' }]}>{question.reference.map(item => <View key={item.id} accessible accessibilityLabel={item.label} style={styles.memoryItem}><ExerciseArt name={item.art} size={tablet ? 90 : 65} /><Text style={styles.choiceText}>{item.label}</Text></View>)}</View><Text style={styles.note}>충분히 살펴본 뒤 눌러주세요.</Text></>}
    {reflection && <><View style={styles.storyImage}><Image source={require('../../assets/images/story-post-office.png')} style={{ width: '100%', height: '100%' }} resizeMode="cover" accessible={false} /></View><Text style={styles.note}>함께 놀던 친구, 자주 가던 가게, 좋아했던 음식…{ '\n' }짧은 한 문장도 좋아요.</Text><TextInput accessibilityLabel="나의 추억 이야기" placeholder="우리 동네에는…" placeholderTextColor={colors.placeholder} value={story} onChangeText={setStory} multiline maxLength={2000} editable={!busy && !result} style={styles.storyInput} /><Text style={styles.count}>{story.length} / 2,000자</Text></>}
    {!showMemory && !reflection && <>
      {question.kind === 'sequence' && <View style={styles.sequencePreview}><Text style={styles.small}>내가 고른 순서</Text><Text style={styles.sequenceText}>{sequence.length ? sequence.map(id => question.choices.find(item => item.id === id)?.label).join(' → ') : '아래 카드를 차례대로 눌러주세요.'}</Text></View>}
      <View accessibilityRole={question.kind === 'sequence' ? undefined : 'radiogroup'} accessibilityLabel="답 고르기" style={[styles.choices, stacked && { flexDirection: 'column' }]}>
        {question.choices.map(item => { const order = sequence.indexOf(item.id); const chosen = question.kind === 'sequence' ? order >= 0 : selected === item.id; return <Pressable key={item.id} accessibilityRole={question.kind === 'sequence' ? 'checkbox' : 'radio'} accessibilityLabel={`${item.label}${order >= 0 ? `, ${order + 1}번째` : ''}`} accessibilityState={{ checked: chosen, disabled: busy || !!result }} aria-checked={chosen} disabled={busy || !!result} onPress={() => { setNotice(''); if (question.kind === 'sequence') setSequence(old => old.includes(item.id) ? old.filter(id => id !== item.id) : [...old, item.id]); else setSelected(item.id); }} style={({ pressed }) => [styles.choice, (question.kind === 'word' || question.kind === 'sequence' || stacked) && styles.wideChoice, chosen && styles.chosen, pressed && { opacity: 0.8 }]}>
          <ExerciseArt name={item.art} size={question.kind === 'word' || question.kind === 'sequence' ? (tablet ? 62 : 48) : (tablet ? 85 : 64)} />
          <Text style={styles.choiceText}>{item.label}</Text>
          <Text style={[styles.choiceMark, chosen && styles.chosenMark]}>{chosen ? question.kind === 'sequence' ? String(order + 1) : '✓' : ''}</Text>
        </Pressable>; })}
      </View>
      {question.kind === 'sequence' && !result && <PrimaryButton title="순서 다시 놓기" disabled={!sequence.length || busy} onPress={() => setSequence([])} style={styles.secondary} />}
      {question.kind === 'memory' && !result && <PrimaryButton title="그림 다시 보기" disabled={busy} onPress={() => { setRemembering(true); setSelected(''); }} style={styles.secondary} />}
    </>}
    {result ? <View style={styles.result} accessibilityLiveRegion="polite"><Text style={styles.feedbackTitle}>{!result.scored ? '소중한 이야기를 남기셨어요' : result.correct ? '잘 찾으셨어요!' : '함께 살펴볼까요?'}</Text><Text style={styles.feedback}>{result.scored ? result.feedback : '추억에는 정답이 없어요. 오늘 떠올린 기억을 소중히 간직해 보세요.'}</Text><Text style={styles.saved}>{result.saved ? '내 활동 기록에 저장했어요.' : '미리보기 활동이에요. 기록은 저장되지 않아요.'}</Text>{!result.correct && <PrimaryButton title="한 번 더 골라보기" onPress={() => { setResult(null); setSelected(''); setSequence([]); request.current = null; }} style={styles.secondary} />}</View> : !showMemory && <><ServiceNotice message={notice} /><Text style={styles.note}>{session ? reflection ? '이야기를 남기면 내 기록에 저장돼요.' : '답을 확인하면 내 기록에 저장돼요.' : '지금은 미리보기예요. 로그인하면 기록을 남길 수 있어요.'}</Text></>}
  </DetailLayout><View style={styles.footer}>
    {result ? <PrimaryButton title={index + 1 === lesson.length ? '활동 마치기' : '다음 문제'} onPress={next} /> : showMemory ? <PrimaryButton title="다 기억했어요" onPress={() => setRemembering(false)} /> : <PrimaryButton title={reflection ? '이야기 남기기' : '선택한 답 확인'} disabled={!ready} busy={busy} onPress={submit} />}
  </View></KeyboardAvoidingView>;
}
const baseStyles = StyleSheet.create({
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, backgroundColor: '#FFFDF8', borderTopWidth: 1, borderTopColor: '#EBE8DA' },
  progress: { height: 6, backgroundColor: '#EEEDE2', borderRadius: 3, marginTop: 16, marginBottom: 22, overflow: 'hidden' }, progressFill: { height: 6, backgroundColor: '#E8BC50' },
  prompt: { fontFamily: fonts.bold, fontSize: 27, lineHeight: 41, color: colors.ink, marginBottom: 20 }, cueCard: { alignItems: 'center', padding: 22, gap: 10, backgroundColor: '#FFF3CF', borderRadius: 24, marginBottom: 20 }, small: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 29, color: colors.body }, word: { fontFamily: fonts.bold, fontSize: 44, lineHeight: 64, color: colors.ink }, lastLetter: { color: '#936D21', backgroundColor: '#FFE19A' }, nextWord: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 32, color: colors.goldInk },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, choice: { flexGrow: 1, flexBasis: '44%', minHeight: 128, borderWidth: 2, borderColor: '#E1E1D4', borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 14 }, wideChoice: { flexBasis: '100%', flexDirection: 'row', minHeight: 80, justifyContent: 'flex-start' }, chosen: { backgroundColor: '#FFF2C5', borderColor: '#B28C34' }, choiceText: { fontFamily: fonts.bold, fontSize: 25, lineHeight: 37, color: colors.ink, flexShrink: 1, textAlign: 'center' }, choiceMark: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#F0F0E6', color: colors.goldInk, textAlign: 'center', lineHeight: 26, fontFamily: fonts.bold, fontSize: 16 }, chosenMark: { backgroundColor: '#EDCC74' },
  memoryBoard: { flexDirection: 'row', backgroundColor: '#F0F4E7', paddingVertical: 28, paddingHorizontal: 12, borderRadius: 24, gap: 8 }, memoryItem: { flex: 1, alignItems: 'center', gap: 10 }, note: { fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, marginVertical: 18 }, secondary: { backgroundColor: '#EBEEDF', marginTop: 12 }, sequencePreview: { backgroundColor: '#F0F3E8', padding: 18, borderRadius: 18, marginBottom: 18, gap: 8 }, sequenceText: { fontFamily: fonts.medium, fontSize: 20, lineHeight: 33, color: colors.ink }, storyImage: { height: 170, width: '100%', borderRadius: 22, overflow: 'hidden' }, storyInput: { minHeight: 180, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#BFC7AE', borderRadius: 18, padding: 18, textAlignVertical: 'top', fontFamily: fonts.regular, fontSize: 22, lineHeight: 35, color: colors.ink }, count: { fontFamily: fonts.regular, fontSize: 16, color: colors.body, textAlign: 'right', marginTop: 8 }, result: { backgroundColor: '#EDF2E3', padding: 20, borderRadius: 22, marginTop: 22, gap: 12 }, feedbackTitle: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 37, color: colors.ink }, feedback: { fontFamily: fonts.regular, fontSize: 23, lineHeight: 35, color: colors.ink }, saved: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: colors.body, marginBottom: 6 },
});

const tabletStyles = { choice: { minHeight: 154 }, storyImage: { height: 240 }, storyInput: { minHeight: 212 } };
