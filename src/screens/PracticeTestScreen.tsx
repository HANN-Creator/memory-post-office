import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackScreenProps } from '@react-navigation/native-stack';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { PracticeQuestion } from '../components/PracticeQuestion';
import { activities, type ActivityId } from '../data/activities';
import { practiceParts } from '../data/practiceRounds';
import { practiceCount, type PracticeTrack } from '../data/practiceSequence';
import { practiceTestFirstQuestion, practiceTestRound, practiceTracks } from '../data/practiceTest';
import { koreanWordWrap, useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';

type TestStack = {
  PracticeTestList: undefined;
  PracticeTestRound: { id: string; displayedNumber: number };
};
const Stack = createNativeStackNavigator<TestStack>();
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.white } };

export function PracticeTestScreen() {
  return <NavigationContainer theme={theme} documentTitle={{ formatter: () => '뇌춘시대 · 추가 문제 테스트' }}>
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'none' }}>
      <Stack.Screen name="PracticeTestList" component={TestList} />
      <Stack.Screen name="PracticeTestRound" component={TestRound} />
    </Stack.Navigator>
  </NavigationContainer>;
}

function TestList({ navigation }: NativeStackScreenProps<TestStack, 'PracticeTestList'>) {
  const styles = useResponsiveTextStyles(sheet);
  const [domain, setDomain] = useState<ActivityId>('attention');
  const [number, setNumber] = useState(String(practiceTestFirstQuestion));
  const tracks = practiceTracks.filter(track => track.domain === domain);
  const valid = !!tracks[0] && !!practiceTestRound(tracks[0].id, number);

  function open(track: PracticeTrack) {
    const selection = practiceTestRound(track.id, number);
    if (selection) navigation.navigate('PracticeTestRound', { id: selection.track.id, displayedNumber: selection.displayedNumber });
  }

  return <DetailLayout title="추가 문제 테스트" badge="웹 테스트"
    description="문항 번호를 입력하고 활동을 누르면 바로 풀 수 있어요. 테스트 결과는 활동 기록에 저장되지 않아요.">
    <View style={styles.section}>
      <Text style={styles.label}>테스트할 문항 번호</Text>
      <TextInput accessibilityLabel="테스트할 문항 번호" value={number} onChangeText={setNumber}
        inputMode="numeric" maxLength={3} selectTextOnFocus style={styles.numberInput} />
      <Text accessibilityLiveRegion="polite" style={[styles.help, !valid && styles.invalid]}>
        {valid ? '2/100부터 100/100까지 골라 볼 수 있어요.' : '2부터 100 사이의 번호를 입력해 주세요.'}
      </Text>
    </View>
    <Text style={styles.label}>활동 영역</Text>
    <View style={styles.row}>
      {activities.map(activity => <TestButton key={activity.id} title={activity.domain} selected={activity.id === domain}
        onPress={() => setDomain(activity.id)} />)}
    </View>
    <View style={styles.list}>
      {tracks.map(track => <Pressable key={track.id} accessibilityRole="button" accessibilityLabel={track.title}
        accessibilityState={{ disabled: !valid }} disabled={!valid} onPress={() => open(track)}
        style={({ pressed }) => [styles.track, !valid && styles.disabled, pressed && styles.pressed]}>
        <Text style={[styles.trackTitle, koreanWordWrap]}>{track.title}</Text>
        <Text style={styles.arrow} aria-hidden>›</Text>
      </Pressable>)}
    </View>
    <View style={styles.section}>
      <TestButton title="일반 앱으로 돌아가기" onPress={() => window.location.assign(window.location.pathname)} />
    </View>
  </DetailLayout>;
}

function TestRound({ navigation, route }: NativeStackScreenProps<TestStack, 'PracticeTestRound'>) {
  const [displayedNumber, setDisplayedNumber] = useState(route.params.displayedNumber);
  const [reset, setReset] = useState(0);
  const selection = practiceTestRound(route.params.id, String(displayedNumber));
  if (!selection) return <DetailLayout title="문항을 찾을 수 없어요" badge="웹 테스트" onBack={navigation.goBack}>
    <Text>활동 목록에서 문항을 다시 골라주세요.</Text>
  </DetailLayout>;
  return <TestAttempt key={`${selection.track.id}:${displayedNumber}:${reset}`} selection={selection} onBack={navigation.goBack}
    onChange={setDisplayedNumber} onReset={() => setReset(value => value + 1)} />;
}

function TestAttempt({ selection, onBack, onChange, onReset }: {
  selection: NonNullable<ReturnType<typeof practiceTestRound>>;
  onBack: () => void;
  onChange: (number: number) => void;
  onReset: () => void;
}) {
  const styles = useResponsiveTextStyles(sheet);
  const { track, number, displayedNumber } = selection;
  const parts = useMemo(() => practiceParts(track.source, number, displayedNumber), [track.source, number, displayedNumber]);
  const [step, setStep] = useState(0);
  const [correct, setCorrect] = useState(false);
  const finalPart = step === parts.length - 1;
  const onCorrect = useCallback(() => setCorrect(true), []);
  const nextPart = useCallback(() => {
    setCorrect(false);
    setStep(value => value + 1);
  }, []);

  useEffect(() => {
    if (!correct || finalPart || track.source !== '79') return;
    const timer = setTimeout(nextPart, 1400);
    return () => clearTimeout(timer);
  }, [correct, finalPart, nextPart, track.source]);

  return <PracticeQuestion track={track} part={parts[step]} number={number} displayedNumber={displayedNumber} step={step}
    onBack={onBack} onCorrect={onCorrect} controls={<View style={styles.controls}>
      <Text style={styles.help}>테스트 중 · 활동 기록에 저장되지 않아요.</Text>
      <View style={styles.row}>
        <TestButton title="이전 문항" disabled={displayedNumber <= practiceTestFirstQuestion} onPress={() => onChange(displayedNumber - 1)} />
        <TestButton title="다음 문항" disabled={displayedNumber >= practiceCount} onPress={() => onChange(displayedNumber + 1)} />
        <TestButton title="다시 풀기" onPress={onReset} />
        <TestButton title="활동 고르기" onPress={onBack} />
      </View>
      {parts.length > 1 && <Text style={styles.help}>이 문항의 풀이 {step + 1}/{parts.length}</Text>}
    </View>}>
    <View style={styles.section}>
      {correct && !finalPart && track.source !== '79' && <PrimaryButton title="다음 칸 풀기" onPress={nextPart} />}
      {correct && finalPart && <Text accessibilityLiveRegion="polite" style={styles.label}>테스트 문항을 완료했어요.</Text>}
    </View>
  </PracticeQuestion>;
}

function TestButton({ title, onPress, disabled = false, selected }: {
  title: string; onPress: () => void; disabled?: boolean; selected?: boolean;
}) {
  const styles = useResponsiveTextStyles(sheet);
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled, selected }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, selected && styles.selected, disabled && styles.disabled, pressed && styles.pressed]}>
    <Text style={[styles.buttonText, selected && styles.selectedText]}>{title}</Text>
  </Pressable>;
}

const sheet = StyleSheet.create({
  section: { gap: 8, marginBottom: 18, marginTop: 6 },
  controls: { padding: 13, gap: 9, marginBottom: 16, borderWidth: 1, borderColor: '#D8E4D4', backgroundColor: '#F2F7EF', borderRadius: 15 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  label: { fontFamily: fonts.bold, color: colors.ink, fontSize: 21, lineHeight: 30 },
  help: { fontFamily: fonts.medium, color: colors.body, fontSize: 16, lineHeight: 24 },
  invalid: { color: colors.error },
  numberInput: { width: 118, minHeight: 54, borderWidth: 2, borderColor: '#A5BAA2', borderRadius: 12,
    backgroundColor: '#FFFFFF', paddingHorizontal: 12, color: colors.ink, fontFamily: fonts.bold, fontSize: 23 },
  list: { gap: 10, marginTop: 15, marginBottom: 15 },
  track: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, borderRadius: 14,
    borderWidth: 1, borderColor: '#E4DBC4', backgroundColor: '#FFFFFF', paddingHorizontal: 15, paddingVertical: 10 },
  trackTitle: { flex: 1, fontFamily: fonts.bold, color: colors.ink, fontSize: 20, lineHeight: 29 },
  arrow: { fontFamily: fonts.bold, color: '#4A684D', fontSize: 25 },
  button: { alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 12, paddingVertical: 7, justifyContent: 'center',
    borderWidth: 1, borderColor: '#B9CBB5', backgroundColor: '#FFFFFF', borderRadius: 10 },
  selected: { borderColor: '#28573A', backgroundColor: '#28573A' },
  selectedText: { color: '#FFFFFF' },
  buttonText: { fontFamily: fonts.bold, color: colors.ink, fontSize: 16, lineHeight: 24 },
  disabled: { opacity: 0.48 },
  pressed: { opacity: 0.75 },
});
