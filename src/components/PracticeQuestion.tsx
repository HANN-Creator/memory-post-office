import { useCallback, useState, type ReactNode } from 'react';
import { activities } from '../data/activities';
import type { PracticePart } from '../data/practiceRounds';
import { questionProgress, type PracticeTrack } from '../data/practiceSequence';
import { DetailLayout } from './DetailLayout';
import { PracticeBoard } from './PracticeBoard';
import { QuestionDetailContext } from './QuestionAudio';

export function PracticeQuestion({ track, part, number, displayedNumber, step, onBack, onCorrect, controls, children, disabled = false }: {
  track: PracticeTrack;
  part: PracticePart;
  number: number;
  displayedNumber: number;
  step: number;
  onBack: () => void;
  onCorrect: () => void;
  disabled?: boolean;
  controls?: ReactNode;
  children?: ReactNode;
}) {
  const partKey = `${number}:${step}`;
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
  let audio = part.prompt;
  if (part.kind === 'weather-table') audio = currentFocus || part.questions[0].prompt;
  if (part.kind === 'pick' && part.clues) {
    audio = [...part.clues.flat(), part.prompt.replace('읽고', '듣고')].join(' ');
  }

  return <DetailLayout title={track.title} badge={domain ? `${domain} · ${fraction}` : fraction}
    description={part.prompt} questionAudio={currentDetail?.text ?? audio} questionPage={pageKey + (currentDetail?.page ?? 0)}
    questionResetKey={disabled ? 'saving' : null} onBack={onBack} scrollToTopKey={pageKey}>
    {controls}
    <QuestionDetailContext.Provider value={updateDetail}>
      <PracticeBoard key={partKey} part={part} source={track.source} seed={number} disabled={disabled} onQuestionChange={updateFocus} onCorrect={onCorrect} />
    </QuestionDetailContext.Provider>
    {children}
  </DetailLayout>;
}
