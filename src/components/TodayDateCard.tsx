import { useCallback, useEffect, useState } from 'react';
import { AppState, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { checkTodayDate, localDayKey, type DateAnswer, type DateField } from '../data/todayDate';
import { playSound } from '../features/sound/sounds';
import { useAppLayout, useResponsiveTextStyles } from '../layout';
import { fonts } from '../theme';
import { AppIcon } from './AppIcon';

const emptyAnswer: DateAnswer = { year: '', month: '', day: '' };
const fields: { id: DateField; label: string; placeholder: string; maxLength: number }[] = [
  { id: 'year', label: '연도', placeholder: '4자리', maxLength: 4 },
  { id: 'month', label: '월', placeholder: '월', maxLength: 2 },
  { id: 'day', label: '일', placeholder: '일', maxLength: 2 },
];
type Feedback = { message: string; correct: boolean; fields?: DateField[] } | null;

export function TodayDateCard() {
  const { width, fontScale } = useAppLayout(true);
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const [dayKey, setDayKey] = useState(() => localDayKey(new Date()));
  const [answer, setAnswer] = useState<DateAnswer>(emptyAnswer);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [focusedField, setFocusedField] = useState<DateField | null>(null);
  const stacked = width < 325 || fontScale > 1.4;

  const refreshDay = useCallback(() => setDayKey(localDayKey(new Date())), []);
  useFocusEffect(useCallback(() => { refreshDay(); }, [refreshDay]));
  useEffect(() => {
    const timer = setInterval(refreshDay, 60_000);
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') refreshDay(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, [refreshDay]);
  useEffect(() => {
    setAnswer(emptyAnswer);
    setFeedback(null);
  }, [dayKey]);

  function updateField(id: DateField, value: string) {
    setAnswer(previous => ({ ...previous, [id]: value.replace(/[^0-9]/g, '') }));
    setFeedback(null);
  }

  function checkAnswer() {
    Keyboard.dismiss();
    const today = new Date();
    if (localDayKey(today) !== dayKey) {
      setDayKey(localDayKey(today));
      return;
    }
    const result = checkTodayDate(answer, today);
    if (result.status === 'incomplete') {
      setFeedback({ message: '연도, 월, 일을 모두 입력해 주세요.', correct: false });
    } else if (result.status === 'incorrect') {
      const labels = result.fields.map(field => fields.find(item => item.id === field)!.label).join(' · ');
      const particle = result.fields[result.fields.length - 1] === 'year' ? '를' : '을';
      setFeedback({ message: `${labels}${particle} 다시 확인해 주세요.`, correct: false, fields: result.fields });
    } else {
      setFeedback({ message: '맞았어요! 오늘 날짜를 잘 기억하셨어요.', correct: true });
      void playSound('correct');
    }
  }

  return <View style={styles.card}>
    <View style={styles.headingRow}>
      <View style={styles.icon} aria-hidden><AppIcon name="calendar" size={24} color="#285C3C" /></View>
      <Text accessibilityRole="header" style={styles.title}>오늘은 몇 년 몇 월 며칠일까요?</Text>
    </View>
    <Text style={styles.description}>숫자 키보드로 오늘 날짜를 적어보세요.</Text>
    <View style={[styles.fields, stacked && styles.stackedFields]}>
      {fields.map(field => <View key={field.id} style={[styles.field, field.id === 'year' && styles.yearField, stacked && styles.stackedField]}>
        <Text style={styles.label}>{field.label}</Text>
        <TextInput accessibilityLabel={`오늘 날짜 ${field.label}`} accessibilityHint={field.id === 'year' ? '연도 네 자리를 숫자로 입력해 주세요' : `${field.label}을 숫자로 입력해 주세요`}
          keyboardType="number-pad" inputMode="numeric" autoCorrect={false} maxLength={field.maxLength}
          value={answer[field.id]} placeholder={field.placeholder} placeholderTextColor="#777E70"
          onChangeText={value => updateField(field.id, value)} onFocus={() => setFocusedField(field.id)}
          onBlur={() => setFocusedField(null)} selectTextOnFocus
          style={[styles.input, focusedField === field.id && styles.focusedInput,
            feedback?.fields?.includes(field.id) && styles.incorrectInput]} />
      </View>)}
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="오늘 날짜 확인하기" onPress={checkAnswer}
      style={({ pressed }) => [styles.checkButton, pressed && styles.pressed]}>
      <Text style={styles.checkText}>날짜 확인하기</Text>
    </Pressable>
    {!!feedback && <Text accessibilityRole="alert" accessibilityLiveRegion="polite"
      style={[styles.feedback, feedback.correct ? styles.success : styles.error]}>{feedback.message}</Text>}
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { borderRadius: 21, padding: 18, backgroundColor: '#FFF9E9', borderWidth: 1, borderColor: '#E9DDBF', gap: 9 },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  icon: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#E4F0DD', justifyContent: 'center', alignItems: 'center' },
  title: { flex: 1, color: '#243F2E', fontFamily: fonts.bold, fontSize: 23, lineHeight: 34 },
  description: { color: '#4D594D', fontFamily: fonts.regular, fontSize: 18, lineHeight: 27 },
  fields: { flexDirection: 'row', gap: 9, alignItems: 'flex-end', marginTop: 4 },
  stackedFields: { flexDirection: 'column', alignItems: 'stretch' },
  field: { flex: 1, minWidth: 0, gap: 5 },
  yearField: { flex: 1.35 },
  stackedField: { flex: 0 },
  label: { color: '#304B38', fontFamily: fonts.bold, fontSize: 19, lineHeight: 27 },
  input: { width: '100%', minHeight: 62, borderWidth: 2, borderColor: '#B9C7B2', borderRadius: 14, backgroundColor: '#FFFFFF', paddingHorizontal: 8, paddingVertical: 8, color: '#1D3528', fontFamily: fonts.bold, fontSize: 23, textAlign: 'center', includeFontPadding: false },
  focusedInput: { borderColor: '#287246' },
  incorrectInput: { borderColor: '#B33E2F' },
  checkButton: { minHeight: 58, borderRadius: 15, backgroundColor: '#287443', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, paddingVertical: 9, marginTop: 5 },
  checkText: { color: '#FFFFFF', fontFamily: fonts.bold, fontSize: 20, lineHeight: 29, textAlign: 'center' },
  pressed: { opacity: 0.75 },
  feedback: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 27, paddingTop: 2 },
  success: { color: '#226239' },
  error: { color: '#A43229' },
});
const tabletStyles = {
  card: { padding: 24, gap: 12, borderRadius: 24 },
  icon: { width: 49, height: 49 },
  fields: { gap: 14 },
  input: { minHeight: 72 },
  checkButton: { minHeight: 68 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
