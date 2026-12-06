import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { activities } from '../data/activities';
import type { PracticePart } from '../data/practiceRounds';
import { questionProgress, worksheetLevel, type PracticeTrack } from '../data/practiceSequence';
import { questionLevel } from '../data/singlePracticeQuestion';
import { questionSpeech } from '../data/questionSpeech';
import { DetailLayout } from './DetailLayout';
import { PracticeBoard } from './PracticeBoard';
import { QuestionDetailContext } from './QuestionAudio';
import { useResponsiveTextStyles } from '../layout';
import { fonts } from '../theme';
import { worksheetFor } from '../data/worksheetCatalog';

export function PracticeQuestion({ track, part, number, displayedNumber, step, onBack, onCorrect, controls, footer, onSelectLevel, children, disabled = false }: {
  track: PracticeTrack;
  part: PracticePart;
  number: number;
  displayedNumber: number;
  step: number;
  partCount?: number;
  onBack: () => void;
  onCorrect: () => void;
  disabled?: boolean;
  controls?: ReactNode;
  footer?: ReactNode;
  onSelectLevel?: (level: 1 | 2 | 3) => void;
  children?: ReactNode;
}) {
  const styles = useResponsiveTextStyles(sheet);
  const partKey = `${number}:${step}`;
  const level = worksheetLevel(track.source, displayedNumber);
  const visibleLevel = questionLevel(track.source, displayedNumber);
  const pageKey = number * 1024 + step * 64;
  const [focusedQuestion, setFocusedQuestion] = useState<{ key: string; text: string } | null>(null);
  const [detail, setDetail] = useState<{ key: string; text: string; page: number } | null>(null);
  const updateDetail = useCallback((text: string, page = 0) => {
    setDetail(previous => text ? { key: partKey, text, page } : previous?.key === partKey ? null : previous);
  }, [partKey]);
  const updateFocus = useCallback((text: string) => setFocusedQuestion({ key: partKey, text }), [partKey]);
  const currentDetail = detail?.key === partKey ? detail : null;
  const currentFocus = focusedQuestion?.key === partKey ? focusedQuestion.text : '';
  const domain = activities.find(item => item.id === track.domain)?.domain;
  const fraction = questionProgress(displayedNumber);
  const prompt = part.kind === 'spatial-original' ? worksheetFor(track.id)?.instruction ?? '' : part.prompt;
  let audio = prompt;
  if (part.kind === 'weather-table') audio = currentFocus || part.questions[0].prompt;
  if (part.kind === 'recall-choice') audio = part.spokenPrompt ?? prompt;
  if (part.kind === 'yut-board') audio = '윷 네 개를 보고 알맞은 이름을 골라보세요.';
  if (part.kind === 'pick' && part.clues) {
    audio = [...part.clues.flat(), part.prompt.replace('읽고', '듣고')].join(' ');
  }
  if (part.kind === 'pick' && part.syllables) {
    audio = questionSpeech(part.prompt, ...part.syllables.map((letters, index) => `${index === 0 ? '첫 글자' : '둘째 글자'}는 ${letters}`));
  }
  if (part.kind === 'language-group') {
    const details = part.questions.map((question, index) => {
      const order = index === 0 ? '첫 번째' : '두 번째';
      if (question.kind === 'word-choices') {
        const sentence = question.segments.map(segment => typeof segment === 'string' ? segment : ' 빈칸 ').join('');
        return `${order}, ${sentence}`;
      }
      if (question.syllables) return `${order}, 첫 글자 ${question.syllables[0]}, 둘째 글자 ${question.syllables[1]}`;
      return question.caption ? `${order}, ${question.caption}` : undefined;
    });
    audio = questionSpeech(part.prompt, ...details);
  }

  return <DetailLayout title={track.title} badge={domain ? `${domain} · ${fraction}` : fraction}
    description={prompt} questionAudio={currentDetail?.text ?? audio} questionPage={pageKey + (currentDetail?.page ?? 0)}
    questionResetKey={disabled ? 'saving' : null} onBack={onBack} footer={footer}
    scrollToTopKey={pageKey + (track.domain === 'spatial' ? currentDetail?.page ?? 0 : 0)}>
    {controls}
    {visibleLevel && <View style={styles.levels} accessibilityLabel="난이도 선택">
      {([1, 2, 3] as const).map(choice => <Pressable key={choice} accessibilityRole="button"
        accessibilityLabel={`난이도 ${choice}단계 선택`} accessibilityState={{ selected: choice === visibleLevel }}
        disabled={!onSelectLevel || disabled} onPress={() => onSelectLevel?.(choice)}
        style={[styles.levelButton, choice === visibleLevel && styles.activeLevel]}>
        <Text style={[styles.levelText, choice === visibleLevel && styles.activeLevelText]}>{choice}단계</Text>
      </Pressable>)}
    </View>}
    <QuestionDetailContext.Provider value={updateDetail}>
      <PracticeBoard key={partKey} part={part} source={track.source} seed={number} level={level} disabled={disabled} onQuestionChange={updateFocus} onCorrect={onCorrect} />
    </QuestionDetailContext.Provider>
    {children}
  </DetailLayout>;
}

const sheet = StyleSheet.create({
  levels: { flexDirection: 'row', gap: 8, marginBottom: 15 },
  levelButton: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 13, borderWidth: 1, borderColor: '#B9CDBA', backgroundColor: '#F5F8F0' },
  activeLevel: { borderColor: '#286335', backgroundColor: '#286335' },
  levelText: { fontFamily: fonts.bold, fontSize: 18, color: '#28583A' },
  activeLevelText: { color: '#FFFFFF' },
});
