import { useQuestionMistake } from './QuestionOutcomeContext';
import { useContext, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { AdditionKind, AdditionProblem } from '../data/addition';
import { playSound } from '../features/sound/sounds';
import { useActivityLayout, useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { AppIcon } from './AppIcon';
import { DetailScrollToContext } from './DetailLayout';
import { NumericAnswerChoices } from './NumericAnswerChoices';

function AdditionToken({ kind, size }: { kind: AdditionKind; size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 32 32" accessible={false}>
    {kind === 'bean' && <><Path d="M6 18C3 11 7 4 14 5c2-5 10-3 12 3 2 7-4 15-12 17-4 1-7-2-8-7Z" fill="#B14E66" stroke="#6F3546" strokeWidth={1.7} /><Path d="M13 7c3 2 5 2 7 1" stroke="#E995A5" strokeWidth={1.5} strokeLinecap="round" /></>}
    {kind === 'button' && <><Circle cx={16} cy={16} r={12} fill="#EE8B9B" stroke="#803545" strokeWidth={2} /><Circle cx={12} cy={12} r={1.7} fill="#FFF5DF" /><Circle cx={20} cy={12} r={1.7} fill="#FFF5DF" /><Circle cx={12} cy={20} r={1.7} fill="#FFF5DF" /><Circle cx={20} cy={20} r={1.7} fill="#FFF5DF" /></>}
    {kind === 'flower' && <><Path d="M16 19v9" stroke="#668953" strokeWidth={2.2} strokeLinecap="round" /><Path d="M16 23c-5-1-6 2-7 4 4 1 6-1 7-4Zm1 2c4-3 6-1 7 1-3 2-6 1-7-1Z" fill="#76A963" /><Circle cx={16} cy={11} r={6} fill="#FFF5CB" stroke="#A6782D" strokeWidth={1.5} />{[[16,4],[22,8],[20,15],[12,15],[10,8]].map(([cx,cy],index) => <Circle key={index} cx={cx} cy={cy} r={4.3} fill="#FFF3A7" stroke="#A6782D" strokeWidth={1.1} />)}<Circle cx={16} cy={11} r={3.2} fill="#E6AD3B" /></>}
    {kind === 'tomato' && <><Circle cx={16} cy={18} r={10} fill="#E94D4E" stroke="#9A3D3E" strokeWidth={1.6} /><Path d="M16 10 11 6m5 4 5-4m-5 4V4" stroke="#43815A" strokeWidth={2.4} strokeLinecap="round" /><Path d="m16 8-5 2 2-4m3 2 5 2-2-4" fill="#62A668" stroke="#43815A" strokeWidth={1} /></>}
  </Svg>;
}

function AdditionGroup({ kind, count, label, dense }: { kind: AdditionKind; count: number; label: string; dense: boolean }) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  return <View style={[styles.additionGroup, dense && styles.denseGroup]} accessibilityLabel={`${label} ${count}개`}>
    <View style={styles.tokenRow}>{Array.from({ length: count }, (_, index) =>
      <AdditionToken key={index} kind={kind} size={dense ? 24 : 30} />)}</View>
    <Text style={styles.countNumber}>{count}</Text>
  </View>;
}

export function AdditionWorksheet({ problems, disabled = false, lockCompleted = false, onResultChange }: {
  problems: readonly AdditionProblem[];
  disabled?: boolean;
  lockCompleted?: boolean;
  onResultChange: (answers: number[] | null) => void;
}) {
  const reportMistake = useQuestionMistake();
  const { contentWidth, fontScale } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const wide = contentWidth >= 440 && fontScale <= 1.25;
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  const [scrollTarget, setScrollTarget] = useState<number | 'summary' | null>(null);
  const problemRefs = useRef<(View | null)[]>([]);
  const summaryRef = useRef<View>(null);
  const scrollTo = useContext(DetailScrollToContext);
  const [answers, setAnswers] = useState(() => problems.map(() => ''));
  const answersRef = useRef(answers);
  const solutions = problems.map(({ first, second }) => String(first + second));
  const correctCount = answers.filter((answer, index) => answer === solutions[index]).length;
  const inputDisabled = disabled || (lockCompleted && correctCount === problems.length);

  useEffect(() => {
    if (!scrollTo || scrollTarget === null) return;
    // Measure after the keypad changes the layout.
    const frame = requestAnimationFrame(() => {
      const target = scrollTarget === 'summary' ? summaryRef.current : problemRefs.current[scrollTarget];
      if (target) scrollTo(target);
    });
    return () => cancelAnimationFrame(frame);
  }, [scrollTarget, scrollTo]);

  function updateAnswer(index: number, answer: string) {
    if (inputDisabled) return;
    const previous = answersRef.current;
    const next = [...previous];
    next[index] = answer;
    answersRef.current = next;
    setAnswers(next);
    const remaining = solutions.flatMap((solution, item) => next[item] === solution ? [] : [item]);
    if (answer === solutions[index]) {
      if (answer !== previous[index]) void playSound('correct');
      const nextIndex = remaining.find(item => item > index) ?? remaining[0];
      setActiveIndex(nextIndex ?? null);
      setScrollTarget(nextIndex ?? 'summary');
    }
    if (answer && answer !== solutions[index]) reportMistake();
    onResultChange(remaining.length === 0 ? next.map(Number) : null);
  }

  return <View style={styles.activityCard}>
    <Text style={styles.eyebrow}>그림을 세고 네 개의 답을 채워보세요</Text>
    <Text style={styles.help}>그림을 세고 보기에서 답을 골라주세요.</Text>
    <View style={styles.additionList}>
      {problems.map((problem, index) => {
        const answer = answers[index];
        const correct = answer === solutions[index];
        const hasFullAnswer = !!answer;
        const active = activeIndex === index;
        const dense = Math.max(problem.first, problem.second) > 8;

        return <View key={problem.kind} ref={node => { problemRefs.current[index] = node; }}
          collapsable={false} style={styles.additionCard}>
          <View style={[styles.additionProblem, wide && styles.wideAdditionProblem]}>
            <View style={[styles.additionOperands, wide && styles.wideAdditionOperands]}>
              <AdditionGroup kind={problem.kind} count={problem.first} label={problem.label} dense={dense} />
              <Text accessibilityElementsHidden style={styles.additionSign}>+</Text>
              <AdditionGroup kind={problem.kind} count={problem.second} label={problem.label} dense={dense} />
            </View>
            <View style={[styles.additionResult, wide && styles.wideAdditionResult]}>
              <Text accessibilityElementsHidden style={styles.additionSign}>=</Text>
              <Pressable accessibilityRole="button"
                accessibilityLabel={`${problem.label} 덧셈 답 ${answer || '입력 전'}${correct ? ', 정답' : ''}`}
                accessibilityState={{ selected: active, disabled: inputDisabled }} disabled={inputDisabled} onPress={() => {
                  setScrollTarget(null);
                  setActiveIndex(index);
                }}
                style={({ pressed }) => [styles.additionAnswer, active && styles.activeAdditionAnswer,
                  correct && styles.correctAdditionAnswer, pressed && styles.pressed]}>
                <Text style={styles.additionAnswerText}>{answer || '?'}</Text>
                {correct && <View aria-hidden><AppIcon name="check" size={23} color="#285F39" /></View>}
              </Pressable>
            </View>
          </View>
          {hasFullAnswer && <Text accessibilityLiveRegion="polite"
            style={[styles.additionFeedback, correct ? styles.additionCorrect : styles.additionIncorrect]}>
            {correct ? '정답이에요! 잘하셨어요.' : '오답이에요. 그림을 다시 세고 고쳐보세요.'}
          </Text>}
          {active && <NumericAnswerChoices answer={solutions[index]} seed={index + problem.first + problem.second}
            selected={answer} disabled={inputDisabled} onChoose={value => updateAnswer(index, value)} />}
        </View>;
      })}
    </View>
    <View ref={summaryRef} collapsable={false}>
      <Text accessibilityLiveRegion="polite" style={styles.additionProgress}>정답 {correctCount} / {problems.length}개</Text>
    </View>
  </View>;
}

const baseStyles = StyleSheet.create({
  activityCard: { padding: 18, borderRadius: 24, borderWidth: 1, borderColor: '#E7D8AA', backgroundColor: '#FFF8E7' },
  eyebrow: { fontFamily: fonts.bold, fontSize: 27, lineHeight: 40, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 4, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  pressed: { opacity: 0.72 },
  additionList: { gap: 12, marginTop: 16 },
  additionCard: { paddingHorizontal: 12, paddingVertical: 14, borderRadius: 21, backgroundColor: '#BDDDA7', alignItems: 'center', gap: 8 },
  additionProblem: { width: '100%', alignItems: 'center', gap: 8 },
  wideAdditionProblem: { flexDirection: 'row', justifyContent: 'center', gap: 16 },
  additionOperands: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  wideAdditionOperands: { width: 'auto', flex: 1, maxWidth: 420 },
  additionResult: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 },
  wideAdditionResult: { width: 'auto' },
  additionGroup: { width: 78, flexShrink: 1, alignItems: 'center' },
  denseGroup: { flex: 1, maxWidth: 150 },
  tokenRow: { width: '100%', minHeight: 60, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center' },
  countNumber: { marginTop: 1, fontFamily: fonts.bold, fontSize: 31, lineHeight: 38, color: '#242128', includeFontPadding: false },
  additionSign: { paddingHorizontal: 2, fontFamily: fonts.bold, fontSize: 35, lineHeight: 43, color: '#242128', includeFontPadding: false },
  additionAnswer: { minWidth: 78, minHeight: 60, paddingHorizontal: 10, flexDirection: 'row', gap: 4, justifyContent: 'center', alignItems: 'center',
    borderRadius: 13, borderWidth: 2, borderColor: '#859C79', backgroundColor: '#FFFFFF' },
  activeAdditionAnswer: { borderColor: '#326044', backgroundColor: '#FFF7D6' },
  correctAdditionAnswer: { backgroundColor: '#EAF5E4' },
  additionAnswerText: { fontFamily: fonts.bold, fontSize: 32, lineHeight: 43, color: '#242128', includeFontPadding: false },
  additionFeedback: { width: '100%', padding: 10, borderRadius: 12, fontFamily: fonts.bold, fontSize: 20, lineHeight: 31, textAlign: 'center', includeFontPadding: false },
  additionCorrect: { color: '#315F37', backgroundColor: '#EAF5E4' },
  additionIncorrect: { color: '#953E32', backgroundColor: '#FFF0E9' },
  additionProgress: { marginTop: 15, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: '#486C44', textAlign: 'center', includeFontPadding: false },
});

const tabletStyles = {
  additionCard: { paddingHorizontal: 26, paddingVertical: 18, gap: 12 },
  additionGroup: { width: 116 },
  additionAnswer: { minWidth: 82, minHeight: 68 },
};
