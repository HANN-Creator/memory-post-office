import { useCallback, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { activities } from '../data/activities';
import type { PracticePart } from '../data/practiceRounds';
import { practiceLevel, questionProgress, type PracticeTrack } from '../data/practiceSequence';
import { practiceHint } from '../data/practiceGuidance';
import { questionSpeech } from '../data/questionSpeech';
import { DetailLayout } from './DetailLayout';
import { PracticeBoard } from './PracticeBoard';
import { QuestionDetailContext } from './QuestionAudio';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { worksheetFor } from '../data/worksheetCatalog';

export function PracticeQuestion({ track, part, number, displayedNumber, step, partCount = 1, onBack, onCorrect, controls, children, disabled = false }: {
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
  children?: ReactNode;
}) {
  const styles = useResponsiveTextStyles(sheet);
  const partKey = `${number}:${step}`;
  const level = practiceLevel(displayedNumber);
  const [openHint, setOpenHint] = useState('');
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
    questionResetKey={disabled ? 'saving' : null} onBack={onBack} scrollToTopKey={pageKey + (track.domain === 'spatial' ? currentDetail?.page ?? 0 : 0)}>
    {controls}
    <View style={styles.guidance}>
      <Text style={styles.level} accessibilityLabel={`난이도 ${level}단계`}>난이도 {level}단계</Text>
      {level === 2 && <Pressable accessibilityRole="button" accessibilityState={{ expanded: openHint === partKey }}
        onPress={() => setOpenHint(openHint === partKey ? '' : partKey)}>
        <Text style={styles.hintButton}>{openHint === partKey ? '힌트 닫기' : '힌트 보기'}</Text>
      </Pressable>}
    </View>
    {(level === 1 || level === 2 && openHint === partKey) && <Text style={styles.hint}>{practiceHint(part)}</Text>}
    {['spatial', 'sequence', 'reminiscence'].includes(track.domain) && partCount > 1 &&
      <Text style={styles.progress} accessibilityLiveRegion="polite">이번 회차 · {partCount}개 중 {step + 1}번째</Text>}
    <QuestionDetailContext.Provider value={updateDetail}>
      <PracticeBoard key={partKey} part={part} source={track.source} seed={number} level={level} disabled={disabled} onQuestionChange={updateFocus} onCorrect={onCorrect} />
    </QuestionDetailContext.Provider>
    {children}
  </DetailLayout>;
}

const sheet = StyleSheet.create({
  guidance: { flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 8 },
  level: { fontFamily: fonts.bold, fontSize: 17, color: '#28583A' },
  hintButton: { minHeight: 44, textAlignVertical: 'center', lineHeight: 44, color: '#28583A', fontFamily: fonts.bold, fontSize: 17, textDecorationLine: 'underline' },
  hint: { padding: 12, marginBottom: 12, borderRadius: 12, backgroundColor: '#EDF3E9', color: '#344D39', fontFamily: fonts.medium, fontSize: 19, lineHeight: 30 },
  progress: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: colors.ink, marginBottom: 12 },
});
