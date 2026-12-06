import { Fragment, useEffect, useRef, useState } from 'react';
import { fitActivityBoard, koreanWordWrap, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';
import { WorksheetDrawingBoard } from './WorksheetDrawingBoard';
import { Weather12Table } from './Weather12Table';
import { NumericAnswerChoices } from './NumericAnswerChoices';
import { worksheetArt } from '../data/worksheetArt';
import { worksheetAtlases, type WorksheetAtlas } from '../data/worksheetAtlases';
import { WorksheetAtlasPiece } from './WorksheetAtlasPiece';
import { WorksheetNoSign } from './WorksheetNoSign';
import { WorksheetNativeDrawingGuide } from './WorksheetNativeDrawingGuide';
import { WorksheetPipePuzzle } from './WorksheetPipePuzzle';
import { WorksheetNativePanel } from './WorksheetNativePanel';
import { WorksheetBlockPuzzle } from './WorksheetBlockPuzzle';
import { worksheetPieces } from '../data/worksheetPieces';
import { worksheetPanelAspects, worksheetPanels } from '../data/worksheetPanels';
import { sourceWorksheetTasks, type SourceWorksheetTask } from '../data/sourceWorksheetTasks';
import { useQuestionDetail } from './QuestionAudio';
import { isKnownKoreanWord } from '../data/koreanLexicon';
import type { Worksheet } from '../data/worksheetCatalog';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';

type Props = { worksheet: Worksheet; disabled: boolean; onResponseChange: (value: string) => void };
export type WorksheetGallery = { atlas: WorksheetAtlas; pictures: readonly { index: number; label: string; showCaption?: boolean }[] };
const inks = ['#E94745', '#F3A544', '#4E80C6', '#F5D84E', '#7DBD58', '#815EB4', '#2E3442'];
const sea = [{ icon: '🐠', name: '물고기' }, { icon: '🦀', name: '꽃게' }, { icon: '🪼', name: '해파리' }, { icon: '⭐', name: '불가사리' }];
const garden = [{ icon: '🐛', name: '애벌레' }, { icon: '🦋', name: '나비' }, { icon: '🐝', name: '벌' }, { icon: '🌼', name: '꽃' }];
const bulbColors: Record<string, string> = { 빨강: '#E94745', 하늘색: '#72CFD6', 초록: '#58B747', 주황: '#F5A348', 노랑: '#F3DF51' };
const seaGiven = ['', '', '🐠', '🦀', '🦀', '', '', '', '', '', '', '🪼', '🪼', '⭐', '', ''];
const gardenGiven = ['', '', '🐛', '🦋', '🐝', '', '🌼', '', '🦋', '🐛', '', '', '', '🌼', '', '🐝'];
// The completed picture grids are shown in the source worksheets 8-1 and 67-1.
const seaSolution = ['⭐', '🪼', '🐠', '🦀', '🦀', '🐠', '🪼', '⭐', '🐠', '🦀', '⭐', '🪼', '🪼', '⭐', '🦀', '🐠'];
const gardenSolution = ['🌼', '🐝', '🐛', '🦋', '🐝', '🦋', '🌼', '🐛', '🦋', '🐛', '🐝', '🌼', '🐛', '🌼', '🦋', '🐝'];
type CardFeedback = { status: 'correct' | 'incorrect' | 'waiting'; message: string };
const instantFeedbackSources = new Set(['12', '34', '43', '59', '85', '89', '93', '97', '98']);
const cleanAnswer = (value: string) => value.replace(/\s/g, '').trim();

function KoreanFlag() {
  const trigram = (x: number, y: number, lines: readonly boolean[]) => lines.map((solid, index) => solid
    ? <Rect key={index} x={x} y={y + index * 8} width={28} height={4} rx={1} fill="#242424" />
    : <Path key={index} d={`M ${x} ${y + index * 8} h 11 m 6 0 h 11`} fill="none" stroke="#242424" strokeWidth={4} strokeLinecap="square" />);
  return <Svg width={140} height={140} viewBox="0 0 140 140" accessible accessibilityLabel="대한민국 태극기">
    <Rect width={140} height={140} rx={14} fill="#FFFDF6" />
    <Rect x={8} y={32} width={124} height={76} rx={3} fill="#FFFFFF" stroke="#D5CBB3" strokeWidth={2} />
    <Circle cx={70} cy={70} r={19} fill="#D83D42" />
    <Path d="M 51 70 C 60 60 70 61 70 70 C 70 79 80 80 89 70 A 19 19 0 0 1 51 70" fill="#235EA8" />
    {trigram(19, 44, [true, true, true])}{trigram(93, 44, [false, true, false])}
    {trigram(19, 80, [true, false, true])}{trigram(93, 80, [false, false, false])}
  </Svg>;
}

const fishRows = [
  { different: 2, color: '#F4A840' }, { different: 0, color: '#D9A8D8' },
  { different: 3, color: '#63B9D1' }, { different: 0, color: '#ED6992' },
  { different: 1, color: '#5BB8CC' }, { different: 2, color: '#E99751' },
] as const;

function FishRow({ index, example = false }: { index: number; example?: boolean }) {
  const row = fishRows[index];
  return <View accessible accessibilityLabel={`${index + 1}번째 줄, 물고기 네 마리${example ? ', 3번이 예시 정답' : ''}`} style={baseStyles.fishRow}>
    <Svg width="100%" height={100} viewBox="0 0 320 100" accessible={false}>
      {Array.from({ length: 4 }, (_, fishIndex) => {
        const x = 40 + fishIndex * 80;
        const direction = fishIndex === row.different ? -1 : 1;
        return <Fragment key={fishIndex}>
          <Path d="M -22 0 C -18 -14 8 -18 20 0 C 8 18 -18 14 -22 0 Z M -19 0 L -34 -15 L -34 15 Z"
            transform={`translate(${x} 39) scale(${direction} 1)`} fill={row.color} stroke="#6E5138" strokeWidth={2} strokeLinejoin="round" />
          <Circle cx={x + direction * 11} cy={35} r={2.8} fill="#2D3331" />
          <SvgText x={x} y={88} fontSize={18} fontWeight="700" textAnchor="middle" fill="#4F5146">{fishIndex + 1}</SvgText>
          {example && fishIndex === row.different && <Circle cx={x} cy={41} r={33} fill="none" stroke="#D94C43" strokeWidth={3} />}
        </Fragment>;
      })}
    </Svg>
  </View>;
}

function canCheckField(task: SourceWorksheetTask, sourceNumber: string, index: number) {
  return !!task.fields?.[index]?.answer || sourceNumber === '14';
}

function checkWeather12Field(index: number, value: string): CardFeedback {
  if (/[^\d\s,，·./일과와및]/.test(value))
    return { status: 'incorrect', message: '오답이에요. 표에 있는 날짜를 다시 골라보세요.' };
  const days = (value.match(/\d+/g) ?? []).map(Number);
  const expected = index === 0 ? [5] : index === 1 ? [7] : [6, 8];
  if (days.length === 0) return { status: 'waiting', message: '날짜를 골라보세요.' };
  if (days.length > expected.length || new Set(days).size !== days.length || days.some(day => !expected.includes(day)))
    return { status: 'incorrect', message: '오답이에요. 날씨 표를 다시 살펴보세요.' };
  if (days.length < expected.length)
    return { status: 'waiting', message: '맞아요! 맑은 날이 하루 더 있어요.' };
  return { status: 'correct', message: '정답이에요! 날씨 표를 잘 보셨어요.' };
}

function checkField(task: SourceWorksheetTask, sourceNumber: string, index: number, value: string, answers: string[]): CardFeedback {
  if (sourceNumber === '12') return checkWeather12Field(index, value);
  const answer = cleanAnswer(value);
  const field = task.fields?.[index];
  if (field?.answer) {
    const accepted = [field.answer, ...(field.alternatives ?? [])].map(cleanAnswer);
    if (accepted.includes(answer)) return { status: 'correct', message: '정답이에요! 잘 맞췄어요.' };
    if (accepted.some(candidate => candidate.startsWith(answer)))
      return { status: 'waiting', message: '조금 더 적어보세요.' };
    return { status: 'incorrect', message: sourceNumber === '26'
      ? '오답이에요. 글을 다시 읽고 보기에서 골라보세요.'
      : '오답이에요. 그림이나 힌트를 다시 살펴보세요.' };
  }

  if (sourceNumber === '14') {
    const available = [...(task.bank ?? [])];
    const usesBank = [...answer].length === 2 && [...answer].every(letter => {
      const at = available.indexOf(letter);
      if (at < 0) return false;
      available.splice(at, 1);
      return true;
    });
    if (!usesBank) return { status: 'incorrect', message: '오답이에요. 보기 글자 두 개를 골라 낱말을 만들어보세요.' };
    if (!isKnownKoreanWord(answer)) return { status: 'incorrect', message: '오답이에요. 앱 사전에서 찾지 못한 낱말이에요.' };
    if (answers.some((other, otherIndex) => otherIndex !== index && cleanAnswer(other) === answer))
      return { status: 'incorrect', message: '오답이에요. 앞 카드와 다른 낱말을 만들어보세요.' };
    return { status: 'correct', message: '정답이에요! 사전에 있는 낱말을 만들었어요.' };
  }

  return { status: 'waiting', message: '이 카드는 자동으로 확인할 수 없어요.' };
}

function SourceSudoku({ worksheet, disabled, onResponseChange, task }: Props & { task: SourceWorksheetTask }) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const given = task.sudoku === 'garden' ? gardenGiven : seaGiven;
  const icons = task.sudoku === 'garden' ? garden : sea;
  const solution = task.sudoku === 'garden' ? gardenSolution : seaSolution;
  const [cells, setCells] = useState<string[]>(given);
  const [active, setActive] = useState<number | null>(given.findIndex(icon => !icon));
  const [feedback, setFeedback] = useState<{ status: 'correct' | 'incorrect'; message: string } | null>(null);

  useEffect(() => {
    setCells(given); setActive(given.findIndex(icon => !icon)); setFeedback(null); onResponseChange('');
  }, [worksheet.id]);

  function put(icon: string) {
    if (active === null || active < 0 || disabled || cells[active]) return;
    const location = `${Math.floor(active / 4) + 1}행 ${active % 4 + 1}열`;
    if (icon !== solution[active]) {
      setFeedback({ status: 'incorrect', message: `${location}: 오답이에요. 가로줄과 세로줄을 다시 살펴보세요.` });
      return;
    }
    const next = [...cells]; next[active] = icon;
    setCells(next);
    const nextEmpty = next.findIndex((value, index) => !value && index > active);
    const firstEmpty = next.findIndex(value => !value);
    setActive(nextEmpty >= 0 ? nextEmpty : firstEmpty >= 0 ? firstEmpty : null);
    setFeedback({ status: 'correct', message: firstEmpty < 0 ? '정답이에요! 그림을 모두 맞혔어요.' : `${location}: 정답이에요! 다음 노란 칸을 맞혀보세요.` });
    void playSound(firstEmpty < 0 ? 'complete' : 'correct');
    onResponseChange(firstEmpty < 0 ? JSON.stringify(next) : '');
  }

  const blankCount = given.filter(icon => !icon).length;
  const correctCount = cells.filter((icon, index) => !!icon && !given[index]).length;
  const rowIcons = active === null ? [] : cells.slice(Math.floor(active / 4) * 4, Math.floor(active / 4) * 4 + 4).filter(Boolean);
  const columnIcons = active === null ? [] : cells.filter((icon, index) => index % 4 === active % 4 && !!icon);
  const iconNames = (values: string[]) => values.map(value => icons.find(item => item.icon === value)?.name).filter(Boolean).join(' · ') || '아직 없어요';
  useQuestionDetail(worksheet.instruction);
  return <View style={styles.card}>
    <Text style={styles.heading}>{task.intro}</Text>
    <Text style={styles.help}>노란 칸에 알맞은 그림을 골라주세요. 맞으면 다음 칸으로 넘어가요.</Text>
    <Text style={styles.sudokuStep}>{active === null ? '모든 칸을 맞혔어요!' : `지금 맞힐 칸: ${Math.floor(active / 4) + 1}행 ${active % 4 + 1}열`}</Text>
    <View style={styles.sudokuGrid}>{cells.map((icon, index) => <Pressable key={index} accessibilityRole="button"
      accessibilityLabel={`${Math.floor(index / 4) + 1}행 ${index % 4 + 1}열 ${icon ? icons.find(item => item.icon === icon)?.name : '빈칸'}`}
      accessibilityState={{ selected: active === index, disabled: !!icon || disabled }}
      disabled={disabled || !!icon} onPress={() => { setActive(index); setFeedback(null); }}
      style={[styles.sudokuCell, index % 4 === 2 && styles.sudokuBoxLeft, Math.floor(index / 4) === 2 && styles.sudokuBoxTop,
        !!given[index] && styles.sudokuGiven, !!icon && !given[index] && styles.sudokuPlaced,
        active === index && styles.sudokuSelected, active === index && feedback?.status === 'incorrect' && styles.sudokuIncorrect]}>
      <Text style={styles.sudokuIcon}>{icon || '＋'}</Text>
    </Pressable>)}</View>
    {active !== null && <View style={styles.sudokuClue}>
      <Text style={styles.sudokuClueText}>가로줄에 있는 그림: {iconNames(rowIcons)}</Text>
      <Text style={styles.sudokuClueText}>세로줄에 있는 그림: {iconNames(columnIcons)}</Text>
    </View>}
    <View style={styles.sudokuOptions}>{icons.map(item => <Pressable key={item.name} accessibilityRole="button" accessibilityLabel={`${item.name} 그림 놓기`}
      accessibilityState={{ disabled: disabled || active === null }}
      disabled={disabled || active === null} onPress={() => put(item.icon)} style={({ pressed }) => [styles.sudokuOption, pressed && styles.sudokuOptionPressed]}>
      <Text style={styles.sudokuOptionIcon}>{item.icon}</Text><Text style={styles.sudokuOptionName}>{item.name}</Text>
    </Pressable>)}</View>
    <Text accessibilityLiveRegion="polite" style={[styles.sudokuFeedback, feedback?.status === 'correct' ? styles.feedbackCorrect : styles.feedbackIncorrect]}>
      {feedback?.message ?? '그림을 놓을 때마다 정답인지 바로 알려드려요.'}
    </Text>
    <Text style={styles.progress}>{correctCount} / {blankCount}개 맞힘</Text>
  </View>;
}

export function SourceWorksheetActivity({ worksheet, disabled, onResponseChange, taskOverride, galleryOverride }: Props & {
  taskOverride?: SourceWorksheetTask; galleryOverride?: WorksheetGallery;
}) {
  const task = taskOverride ?? sourceWorksheetTasks[worksheet.sourceNumber];
  const art = worksheetArt[worksheet.sourceNumber as keyof typeof worksheetArt];
  const nativeDrawing = ['51', '76', '93'].includes(worksheet.sourceNumber);
  const atlas = worksheetAtlases[worksheet.sourceNumber];
  const pieces = worksheetPieces[worksheet.sourceNumber as keyof typeof worksheetPieces];
  const panels = worksheetPanels[worksheet.sourceNumber as keyof typeof worksheetPanels];
  const nativePanelCount = ({ '64': 5, '75': 2, '79': 4, '80': 3 } as Record<string, number>)[worksheet.sourceNumber] ?? 0;
  const panelCount = nativePanelCount || panels?.length || 0;
  const { contentWidth, drawingHeight, fontScale, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const cardWidth = contentWidth - (tablet ? 42 : 34);
  const artAspect = nativeDrawing ? 340 / (worksheet.sourceNumber === '51' ? 620 : 550) : art?.aspect ?? 1;
  const boardLimit = task?.drawing && !panelCount ? drawingHeight * artAspect : Infinity;
  const viewportWidth = fitActivityBoard(cardWidth, Math.min(tablet ? 680 : 440, boardLimit), 2);
  const gallerySize = fitActivityBoard(cardWidth * 0.48, tablet ? 198 : 160, 18);
  const answerColumns = cardWidth >= 650 && fontScale <= 1.25 &&
    !['14', '87', '89', '98'].includes(worksheet.sourceNumber);
  const [zoomed, setZoomed] = useState(false);
  const [answers, setAnswers] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [fieldFeedback, setFieldFeedback] = useState<(CardFeedback | undefined)[]>([]);
  const [pickFeedback, setPickFeedback] = useState<(CardFeedback | undefined)[]>([]);
  const [marked, setMarked] = useState(false);
  const [panelMarks, setPanelMarks] = useState<boolean[]>([]);
  const [ink, setInk] = useState(inks[0]);
  const [focused, setFocused] = useState(0);
  const artScroll = useRef<ScrollView>(null);
  const focusedQuestion = task?.fields?.[focused]?.prompt;
  useQuestionDetail(task && !task.sudoku
    ? focusedQuestion?.includes('?') ? focusedQuestion : task.intro || worksheet.instruction
    : '');

  useEffect(() => {
    setZoomed(false); setAnswers([]); setPicked([]); setFieldFeedback([]); setPickFeedback([]); setMarked(false); setPanelMarks([]); setInk(inks[0]); setFocused(0);
    onResponseChange('');
  }, [worksheet.id]);

  if (!task) return null;
  if (task.sudoku) return <SourceSudoku worksheet={worksheet} disabled={disabled} onResponseChange={onResponseChange} task={task} />;
  const literature = worksheet.sourceNumber === '26';
  const country = worksheet.sourceNumber === '68';
  const answerLocked = (literature || country) && fieldFeedback[0]?.status === 'correct';
  const immediateFeedback = worksheet.activityId === 'language' || instantFeedbackSources.has(worksheet.sourceNumber)
    || worksheet.sourceNumber === '44' || !!task.fields?.some(field => field.numeric);

  function report(nextAnswers: string[], nextPicks: string[], nextMarked: boolean,
    nextFieldFeedback = fieldFeedback, nextPickFeedback = pickFeedback) {
    const hasAllFields = (task.fields ?? []).every((_, index) => immediateFeedback && canCheckField(task, worksheet.sourceNumber, index)
      ? nextFieldFeedback[index]?.status === 'correct' : !!nextAnswers[index]?.trim());
    const hasAllPicks = (task.picks ?? []).every((row, index) => immediateFeedback && row.answer
      ? nextPickFeedback[index]?.status === 'correct' : !!nextPicks[index]);
    const hasDrawing = !task.drawing || nextMarked;
    onResponseChange(hasAllFields && hasAllPicks && hasDrawing
      ? JSON.stringify({ answers: nextAnswers.map(value => value.trim()), picks: nextPicks, drawn: nextMarked }) : '');
  }

  function changeAnswer(index: number, value: string, checkNow = false) {
    if (disabled || answerLocked) return;
    const next = [...answers]; next[index] = value;
    const nextFeedback = [...fieldFeedback];
    const clearAfter = worksheet.sourceNumber === '14';
    for (let card = index; card < (clearAfter ? nextFeedback.length : index + 1); card++) nextFeedback[card] = undefined;
    if (immediateFeedback && checkNow && value.trim() && canCheckField(task, worksheet.sourceNumber, index)) {
      const checked = checkField(task, worksheet.sourceNumber, index, value, next);
      nextFeedback[index] = checked;
      if (clearAfter) {
        for (let card = index + 1; card < next.length; card++) {
          if (cleanAnswer(next[card] ?? '').length >= 2)
            nextFeedback[card] = checkField(task, worksheet.sourceNumber, card, next[card], next);
        }
      }
      if (checked.status === 'correct' && fieldFeedback[index]?.status !== 'correct') {
        void playSound('correct');
        if (index + 1 < (task.fields?.length ?? 0)) setFocused(index + 1);
      }
    }
    setAnswers(next); setFieldFeedback(nextFeedback); report(next, picked, marked, nextFeedback, pickFeedback);
  }

  function verifyField(index: number) {
    if (disabled || !answers[index]?.trim() || !canCheckField(task, worksheet.sourceNumber, index)) return;
    const checked = checkField(task, worksheet.sourceNumber, index, answers[index], answers);
    const nextFeedback = [...fieldFeedback]; nextFeedback[index] = checked;
    setFieldFeedback(nextFeedback); report(answers, picked, marked, nextFeedback, pickFeedback);
    if (checked.status === 'correct' && fieldFeedback[index]?.status !== 'correct') {
      void playSound('correct');
      if (index + 1 < (task.fields?.length ?? 0)) setFocused(index + 1);
    }
  }

  function choose(row: number, option: string) {
    if (disabled || (worksheet.sourceNumber === '44' && pickFeedback[row]?.status === 'correct')) return;
    const next = [...picked]; next[row] = option;
    const nextFeedback = [...pickFeedback];
    const expected = task.picks?.[row]?.answer;
    if (immediateFeedback && expected) {
      const correct = option === expected;
      nextFeedback[row] = correct
        ? { status: 'correct', message: worksheet.sourceNumber === '44' ? '정답이에요! 다른 방향으로 헤엄치는 물고기를 찾았어요.' : '정답이에요! 그림과 이름이 맞아요.' }
        : { status: 'incorrect', message: worksheet.sourceNumber === '44' ? '오답이에요. 물고기가 바라보는 방향을 다시 살펴보세요.' : '오답이에요. 그림을 다시 보고 골라보세요.' };
      if (correct && pickFeedback[row]?.status !== 'correct') void playSound('correct');
    }
    setPicked(next); setPickFeedback(nextFeedback); report(answers, next, marked, fieldFeedback, nextFeedback);
  }

  const displayWidth = zoomed ? Math.max(600, viewportWidth * 1.65) : viewportWidth;
  const displayHeight = Math.round(displayWidth / artAspect);
  const showReference = task.showArt !== false && !pieces && !panelCount && !atlas && !['87', '89', '97', '98'].includes(worksheet.sourceNumber);
  const showDrawing = !!task.drawing;

  return <View style={styles.card}>
    {!!task.story && <View style={styles.storyCard}><Text lineBreakStrategyIOS="hangul-word" style={[styles.storyText, koreanWordWrap]}>{task.story}</Text></View>}
    {!!task.intro && <Text lineBreakStrategyIOS="hangul-word" style={[styles.heading, !!task.story && styles.headingAfterStory, koreanWordWrap]}>{task.intro}</Text>}
    {worksheet.sourceNumber === '12' && <Weather12Table />}
    {immediateFeedback && !literature && !!(task.fields?.length || task.picks?.length) &&
      <Text style={styles.help}>{worksheet.sourceNumber === '44' ? '물고기 번호를 고르면 줄마다 바로 정답인지 알려드려요.' : task.fields?.some(field => field.numeric) ? '보기에서 숫자를 고르면 바로 정답인지 알려드려요.' : instantFeedbackSources.has(worksheet.sourceNumber) ? '답을 적으면 바로 정답인지 알려드려요.' : '답을 적거나 보기를 고르면 카드마다 정답인지 알려드려요.'}</Text>}

    {galleryOverride ? <View style={styles.gallery}>
      {galleryOverride.pictures.map(({ index, label, showCaption = true }, position) => <View key={position} style={styles.galleryCard}>
        <WorksheetAtlasPiece atlas={galleryOverride.atlas} index={index} label={label} size={gallerySize} />
        {showCaption && <Text style={[styles.galleryCaption, koreanWordWrap]}>{label}</Text>}
      </View>)}
    </View> : !!task.gallery && (!!pieces || !!atlas) && <View style={styles.gallery}>
      {Array.from({ length: atlas ? atlas.columns * atlas.rows : pieces?.length ?? 0 }, (_, index) => <View key={index} style={styles.galleryCard}>
        {worksheet.sourceNumber === '68' && index === 0 ? <KoreanFlag />
          : atlas ? <WorksheetAtlasPiece atlas={atlas} index={index} label={`${index + 1}번째 새 힌트 그림`} size={gallerySize} />
          : <Image source={pieces![index]} style={styles.galleryImage} resizeMode="contain" accessibilityLabel={`${index + 1}번째 힌트 그림`} />}
      </View>)}
    </View>}

    {showReference && !showDrawing && art && <View style={styles.referenceCard}>
      <View style={styles.referenceTop}><Text style={styles.referenceTitle}>문제 그림</Text><Pressable accessibilityRole="button"
        accessibilityLabel={zoomed ? '그림 작게 보기' : '그림 크게 보기'} onPress={() => setZoomed(value => !value)} style={styles.zoomButton}>
        <Text style={styles.zoomText}>{zoomed ? '작게 보기' : '크게 보기 +'}</Text>
      </Pressable></View>
      <ScrollView horizontal showsHorizontalScrollIndicator ref={artScroll} contentContainerStyle={!zoomed && styles.centeredImageScroll}>
        <Image source={art.source} style={{ width: displayWidth, height: displayHeight }} resizeMode="stretch"
          accessibilityLabel={`${worksheet.title} 문제 그림`} />
      </ScrollView>
    </View>}

    {!!task.bank?.length && <View style={styles.bankCard}>
      <Text style={styles.groupTitle}>{literature ? '보기' : '보기 글자'}</Text>
      {!literature && <Text style={styles.help}>답을 넣을 카드를 누른 뒤 보기에서 골라주세요.</Text>}
      <View style={styles.bankRow}>{task.bank.map((word, index) => <Pressable key={`${word}-${index}`} accessibilityRole="button"
        accessibilityLabel={`${word} 입력`} disabled={disabled || answerLocked} onPress={() => {
          const value = worksheet.sourceNumber === '14' ? `${answers[focused] ?? ''}${word}` : word;
          changeAnswer(focused, value, worksheet.sourceNumber !== '14' || cleanAnswer(value).length >= 2);
        }}
        style={styles.bankChip}><Text style={styles.bankText}>{word}</Text></Pressable>)}</View>
    </View>}

    {!!task.fields?.length && <View style={styles.answerList}>
      <Text style={styles.groupTitle}>{literature || task.fields.some(field => field.numeric) ? '보기에서 답을 골라보세요' : '답을 적어보세요'}</Text>
      <View style={[styles.answerCards, answerColumns && styles.answerColumns]}>
        {task.fields.map((field, index) => <View key={index} style={[styles.answerCard, answerColumns && styles.halfAnswer,
          fieldFeedback[index]?.status === 'correct' && styles.answerCardCorrect,
          fieldFeedback[index]?.status === 'incorrect' && styles.answerCardIncorrect]}>
          {!task.gallery && atlas && <WorksheetAtlasPiece atlas={atlas} index={index} label={`${index + 1}번째 새 문제 그림`} size={tablet ? 208 : 160} />}
          {!task.gallery && !atlas && !!(pieces?.[index] || panels?.[index]) && <Image source={pieces?.[index] || panels?.[index]} style={[styles.pieceImage, ['32', '85'].includes(worksheet.sourceNumber) && styles.photoImage]} resizeMode="contain" accessibilityLabel={`${index + 1}번째 문제 그림`} />}
          {!!task.bulbRows?.[index] && <View style={styles.bulbRow}>{task.bulbRows[index].map((color, bulbIndex) => <View key={bulbIndex} accessible accessibilityLabel={`${bulbIndex + 1}번째 전구 ${color}`} style={styles.bulbItem}>
            <View style={[styles.bulbCircle, { backgroundColor: bulbColors[color] }]} />
            <Text style={styles.bulbNumber}>{bulbIndex + 1}</Text>
          </View>)}</View>}
          {worksheet.sourceNumber !== '59' && <Text lineBreakStrategyIOS="hangul-word" style={[styles.answerPrompt, koreanWordWrap]}>{field.prompt}</Text>}
          {field.numeric ? <>
            <Pressable accessibilityRole="button" accessibilityLabel={`${index + 1}번째 답: ${field.prompt}, ${answers[index] || '선택 전'}`}
              disabled={disabled} onPress={() => setFocused(index)} style={styles.answerInput}>
              <Text style={styles.numericAnswerText}>{answers[index] || '보기를 눌러 고르세요'}</Text>
            </Pressable>
            {focused === index && field.answer && <NumericAnswerChoices answer={field.answer} seed={index + Number(worksheet.sourceNumber)}
              selected={answers[index]} disabled={disabled || fieldFeedback[index]?.status === 'correct'}
              onChoose={value => changeAnswer(index, value, true)} />}
          </> : <TextInput accessibilityLabel={`${index + 1}번째 답: ${field.prompt}`} value={answers[index] ?? ''}
            onFocus={() => setFocused(index)}
            onChangeText={value => changeAnswer(index, value, immediateFeedback && canCheckField(task, worksheet.sourceNumber, index)
              && (worksheet.sourceNumber === '12' ? !!value.trim()
                : cleanAnswer(value).length >= (field.answer ? cleanAnswer(field.answer).length : 2)
                  || !!field.alternatives?.some(alias => cleanAnswer(alias) === cleanAnswer(value))))}
            onBlur={() => {
              if (immediateFeedback && canCheckField(task, worksheet.sourceNumber, index)
                && answers[index]?.trim() && !fieldFeedback[index]) verifyField(index);
            }}
            onSubmitEditing={() => {
              if (immediateFeedback && canCheckField(task, worksheet.sourceNumber, index)) verifyField(index);
            }}
            editable={!disabled && !answerLocked}
            keyboardType="default" maxLength={80}
            placeholder="답 입력" placeholderTextColor="#8F968C"
            style={styles.answerInput} />}
          {!!fieldFeedback[index] && <Text accessibilityLiveRegion="polite"
            style={[styles.cardFeedback, fieldFeedback[index]?.status === 'correct' ? styles.feedbackCorrect : fieldFeedback[index]?.status === 'incorrect' ? styles.feedbackIncorrect : styles.feedbackWaiting]}>
            {fieldFeedback[index]?.message}
          </Text>}
        </View>)}
      </View>
      <Text style={styles.progress}>{immediateFeedback
        ? `${task.fields.filter((field, index) => canCheckField(task, worksheet.sourceNumber, index) ? fieldFeedback[index]?.status === 'correct' : !!answers[index]?.trim()).length} / ${task.fields.length}${instantFeedbackSources.has(worksheet.sourceNumber) ? '개 정답' : '개 카드 확인'}`
        : `${answers.filter(value => !!value?.trim()).length} / ${task.fields.length}칸 입력`}</Text>
      {(worksheet.sourceNumber === '14') &&
        <Text style={styles.lexiconCredit}>낱말 자료: 국립국어원 한국어기초사전 · CC BY-SA 2.0 KR</Text>}
    </View>}

    {!!task.picks?.length && <View style={styles.answerList}>
      <Text style={styles.groupTitle}>그림을 보고 고르세요</Text>
      {worksheet.sourceNumber === '44' && <View style={styles.answerCard}>
        <Text style={styles.answerPrompt}>1번째 줄 · 예시</Text>
        <FishRow index={0} example />
        <Text style={styles.help}>3번 물고기가 다른 방향으로 헤엄쳐요.</Text>
      </View>}
      <View style={[styles.answerCards, answerColumns && styles.answerColumns]}>
        {task.picks.map((row, index) => <View key={index} style={[styles.answerCard, answerColumns && styles.halfAnswer,
          pickFeedback[index]?.status === 'correct' && styles.answerCardCorrect,
          pickFeedback[index]?.status === 'incorrect' && styles.answerCardIncorrect]}>
          {worksheet.sourceNumber === '44' ? <FishRow index={index + 1} />
            : worksheet.sourceNumber === '87' ? <WorksheetPipePuzzle focus={index} />
            : ['89', '98'].includes(worksheet.sourceNumber) ? <WorksheetBlockPuzzle sourceNumber={worksheet.sourceNumber} index={index} />
            : worksheet.sourceNumber === '97' ? <WorksheetNoSign kind={index} />
            : atlas && index < atlas.columns * atlas.rows ? <WorksheetAtlasPiece atlas={atlas} index={index} label={`${index + 1}번째 새 문제 그림`} size={tablet ? 208 : 160} />
            : atlas ? <Image source={atlas.source} style={styles.pieceImage} resizeMode="contain" accessibilityLabel="새 문제 그림 전체" />
            : !!(pieces?.[index] || panels?.[index + (task.panelOffset ?? 0)]) && <Image source={pieces?.[index] || panels?.[index + (task.panelOffset ?? 0)]} style={styles.pieceImage} resizeMode="contain" accessibilityLabel={`${index + 1}번째 문제 그림`} />}
          <Text lineBreakStrategyIOS="hangul-word" style={[styles.answerPrompt, koreanWordWrap]}>{row.prompt}</Text>
          <View style={styles.optionRow}>{row.options.map(option => <Pressable key={option} accessibilityRole="button" accessibilityLabel={`${row.prompt} ${option}`}
            accessibilityState={{ selected: picked[index] === option, disabled: disabled || (worksheet.sourceNumber === '44' && pickFeedback[index]?.status === 'correct') }}
            disabled={disabled || (worksheet.sourceNumber === '44' && pickFeedback[index]?.status === 'correct')} onPress={() => choose(index, option)}
            style={[styles.option, picked[index] === option && styles.optionSelected,
              picked[index] === option && pickFeedback[index]?.status === 'correct' && styles.optionCorrect,
              picked[index] === option && pickFeedback[index]?.status === 'incorrect' && styles.optionIncorrect]}>
            <Text style={[styles.optionText, picked[index] === option && styles.optionTextSelected]}>{option}</Text></Pressable>)}</View>
          {!!pickFeedback[index] && <Text accessibilityLiveRegion="polite"
            style={[styles.cardFeedback, pickFeedback[index]?.status === 'correct' ? styles.feedbackCorrect : styles.feedbackIncorrect]}>
            {pickFeedback[index]?.message}
          </Text>}
        </View>)}
      </View>
      <Text style={styles.progress}>{immediateFeedback
        ? `${task.picks.filter((row, index) => row.answer ? pickFeedback[index]?.status === 'correct' : !!picked[index]).length} / ${task.picks.length}${worksheet.sourceNumber === '44' ? '줄 정답' : '개 카드 확인'}`
        : `${picked.filter(Boolean).length} / ${task.picks.length}개 선택`}</Text>
    </View>}

    {showDrawing && panelCount > 0 && <View style={styles.panelList}>
      <Text style={styles.groupTitle}>그림마다 직접 표시해 보세요</Text>
      {task.colors && <View style={styles.palette}>{inks.map(color => <Pressable key={color} accessibilityRole="button" accessibilityLabel={`${color} 색 선택`}
        accessibilityState={{ selected: ink === color }} disabled={disabled} onPress={() => setInk(color)}
        style={[styles.swatch, { backgroundColor: color }, ink === color && styles.swatchSelected]} />)}</View>}
      {Array.from({ length: panelCount }, (_, index) => {
        const aspect = worksheetPanelAspects[worksheet.sourceNumber][index];
        const panelWidth = fitActivityBoard(viewportWidth, drawingHeight * aspect, 26);
        const panelHeight = Math.round(panelWidth / aspect);
        return <View key={`${worksheet.id}-panel-${index}`} style={styles.panelCard}>
          <Text style={styles.answerPrompt}>{index + 1}번 그림</Text>
          <WorksheetDrawingBoard width={panelWidth} height={panelHeight} guide={nativePanelCount
            ? <WorksheetNativePanel sourceNumber={worksheet.sourceNumber} index={index} width={panelWidth} height={panelHeight} />
            : <Image source={panels![index]} style={{ width: panelWidth, height: panelHeight }} resizeMode="stretch" />}
            strokeColor={ink} disabled={disabled} accessibilityLabel={`${index + 1}번 그림판. 손가락으로 직접 그리세요.`}
            onChanged={hasMarks => {
              const next = [...panelMarks]; next[index] = hasMarks;
              setPanelMarks(next);
              const allMarked = Array.from({ length: panelCount }).every((_, panelIndex) => !!next[panelIndex]);
              setMarked(allMarked); report(answers, picked, allMarked);
            }} />
        </View>;
      })}
      <Text style={styles.progress}>{panelMarks.filter(Boolean).length} / {panelCount}개 그림 표시</Text>
    </View>}

    {showDrawing && !panelCount && (art || nativeDrawing) && <View style={styles.drawingCard}>
      <View style={styles.referenceTop}><Text style={styles.referenceTitle}>손가락으로 직접 그려요</Text><Pressable accessibilityRole="button"
        accessibilityLabel={zoomed ? '그림판 작게 보기' : '그림판 크게 보기'} onPress={() => { setZoomed(value => !value); setMarked(false); report(answers, picked, false); }} style={styles.zoomButton}>
        <Text style={styles.zoomText}>{zoomed ? '작게 보기' : '크게 보기 +'}</Text>
      </Pressable></View>
      <Text style={styles.drawingHelp}>그림에 선을 긋거나 색칠해 보세요. 확대하면 버튼으로 그림을 옮길 수 있어요.</Text>
      {task.colors && <View style={styles.palette}>{inks.map(color => <Pressable key={color} accessibilityRole="button" accessibilityLabel={`${color} 색 선택`}
        accessibilityState={{ selected: ink === color }} disabled={disabled} onPress={() => setInk(color)}
        style={[styles.swatch, { backgroundColor: color }, ink === color && styles.swatchSelected]} />)}</View>}
      {zoomed && <View style={styles.panRow}>
        <Pressable accessibilityRole="button" onPress={() => artScroll.current?.scrollTo({ x: 0, animated: true })} style={styles.panButton}><Text style={styles.panText}>← 왼쪽</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => artScroll.current?.scrollToEnd({ animated: true })} style={styles.panButton}><Text style={styles.panText}>오른쪽 →</Text></Pressable>
      </View>}
      <ScrollView ref={artScroll} horizontal scrollEnabled={false} showsHorizontalScrollIndicator contentContainerStyle={!zoomed && styles.centeredImageScroll}>
        <WorksheetDrawingBoard key={`${worksheet.id}-${zoomed}`} width={displayWidth} height={displayHeight}
          guide={nativeDrawing ? <WorksheetNativeDrawingGuide sourceNumber={worksheet.sourceNumber} width={displayWidth} height={displayHeight} />
            : art ? <Image source={art.source} style={{ width: displayWidth, height: displayHeight }} resizeMode="stretch" /> : null}
          strokeColor={ink} disabled={disabled} accessibilityLabel={`${worksheet.title} 그림판. 손가락으로 직접 그리세요.`}
          onChanged={hasMarks => { setMarked(hasMarks); report(answers, picked, hasMarks); }} />
      </ScrollView>
    </View>}
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { padding: 16, borderRadius: 24, backgroundColor: '#FFF8E7', borderColor: '#E9D9AC', borderWidth: 1 },
  fishRow: { width: '100%', height: 100, marginBottom: 10, borderRadius: 13, backgroundColor: '#F5F8EF' },
  heading: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  headingAfterStory: { marginTop: 16 },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  drawingHelp: { paddingHorizontal: 14, paddingBottom: 10, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body },
  storyCard: { marginTop: 14, padding: 18, borderRadius: 18, backgroundColor: '#EAF3DC' },
  storyText: { fontFamily: fonts.medium, fontSize: 24, lineHeight: 37, color: colors.ink, includeFontPadding: false },
  gallery: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  galleryCard: { width: '48%', minHeight: 158, padding: 8, borderRadius: 16, borderWidth: 1, borderColor: '#E8E5DA', backgroundColor: '#FFFFFF' },
  galleryImage: { width: '100%', height: 140 },
  galleryCaption: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 27, textAlign: 'center', color: colors.ink },
  referenceCard: { marginTop: 16, borderRadius: 20, backgroundColor: '#FFFFFF', overflow: 'hidden', borderWidth: 1, borderColor: '#E8E5DA' },
  referenceTop: { minHeight: 56, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 14, paddingVertical: 6 },
  referenceTitle: { flex: 1, fontFamily: fonts.bold, fontSize: 23, color: colors.ink, includeFontPadding: false },
  zoomButton: { minHeight: 42, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: '#FFF0C4' },
  zoomText: { fontFamily: fonts.bold, fontSize: 17, color: '#6B5325', includeFontPadding: false },
  centeredImageScroll: { flexGrow: 1, justifyContent: 'center' },
  bankCard: { marginTop: 18 },
  groupTitle: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: colors.ink, includeFontPadding: false },
  bankRow: { marginTop: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bankChip: { minHeight: 48, minWidth: 48, paddingHorizontal: 13, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFE1A1', borderRadius: 13 },
  bankText: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  answerList: { marginTop: 20, gap: 11 },
  answerCards: { gap: 11 },
  answerColumns: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 15 },
  halfAnswer: { width: '48.5%', minWidth: 0 },
  answerCard: { padding: 14, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8E5DA' },
  answerCardCorrect: { backgroundColor: '#F4FAF0', borderColor: '#89B580', borderWidth: 2 },
  answerCardIncorrect: { backgroundColor: '#FFF6F1', borderColor: '#DB9180', borderWidth: 2 },
  bulbRow: { marginBottom: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  bulbItem: { width: 43, alignItems: 'center' },
  bulbCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: '#62594B' },
  bulbNumber: { marginTop: 3, fontFamily: fonts.medium, fontSize: 13, color: colors.body },
  pieceImage: { width: '100%', height: 160, marginBottom: 10, backgroundColor: '#FFFFFF' },
  photoImage: { height: 250 },
  answerPrompt: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: colors.ink, includeFontPadding: false },
  answerInput: { minHeight: 54, marginTop: 9, paddingHorizontal: 13, borderRadius: 13, borderWidth: 2, borderColor: '#D8C890', backgroundColor: '#FFFEF8', fontFamily: fonts.medium, fontSize: 26, color: colors.ink },
  numericAnswerText: { minHeight: 50, textAlignVertical: 'center', fontFamily: fonts.bold, fontSize: 24, color: colors.ink },
  cardFeedback: { marginTop: 10, fontFamily: fonts.bold, fontSize: 20, lineHeight: 31, includeFontPadding: false },
  feedbackCorrect: { color: '#315F32' },
  feedbackIncorrect: { color: '#A33C31' },
  feedbackWaiting: { color: '#695B3A' },
  progress: { marginTop: 4, fontFamily: fonts.medium, fontSize: 20, lineHeight: 30, color: '#637353', includeFontPadding: false },
  lexiconCredit: { marginTop: 2, fontFamily: fonts.regular, fontSize: 13, lineHeight: 20, color: '#6E7468', includeFontPadding: false },
  optionRow: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { minHeight: 49, minWidth: 54, maxWidth: '100%', paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: '#F3F4E9', borderWidth: 2, borderColor: '#DDE1D2' },
  optionSelected: { backgroundColor: '#FFE4A3', borderColor: '#E5B94D' },
  optionCorrect: { backgroundColor: '#DCF1D7', borderColor: '#6C9D61' },
  optionIncorrect: { backgroundColor: '#FFE4DD', borderColor: '#CE7567' },
  optionText: { fontFamily: fonts.bold, fontSize: 23, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  optionTextSelected: { color: '#5E471E' },
  drawingCard: { marginTop: 16, paddingBottom: 10, overflow: 'hidden', borderRadius: 20, borderWidth: 1, borderColor: '#E8E5DA', backgroundColor: '#FFFFFF' },
  panelList: { marginTop: 18, gap: 12 },
  panelCard: { padding: 12, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8E5DA', gap: 8 },
  palette: { padding: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 43, height: 43, borderRadius: 22, borderWidth: 3, borderColor: '#FFFFFF' },
  swatchSelected: { borderColor: '#343B37' },
  panRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12, marginBottom: 8 },
  panButton: { minHeight: 42, paddingHorizontal: 13, borderRadius: 12, justifyContent: 'center', backgroundColor: '#EDF2E8' },
  panText: { fontFamily: fonts.bold, fontSize: 17, color: '#435A3C', includeFontPadding: false },
  sudokuStep: { marginTop: 14, fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: '#53451F', includeFontPadding: false },
  sudokuGrid: { width: '100%', maxWidth: 420, aspectRatio: 1, alignSelf: 'center', marginTop: 12, flexDirection: 'row', flexWrap: 'wrap', borderWidth: 3, borderColor: '#6383AD', backgroundColor: '#FFFFFF' },
  sudokuCell: { width: '25%', height: '25%', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#A5B8D0', backgroundColor: '#FFFFFF' },
  sudokuBoxLeft: { borderLeftWidth: 3, borderLeftColor: '#6383AD' },
  sudokuBoxTop: { borderTopWidth: 3, borderTopColor: '#6383AD' },
  sudokuSelected: { backgroundColor: '#FFE9A8', borderColor: '#D49B22', borderWidth: 3 },
  sudokuIncorrect: { backgroundColor: '#FFE6DF', borderColor: '#B64C3C' },
  sudokuGiven: { backgroundColor: '#EAF2F8' },
  sudokuPlaced: { backgroundColor: '#E5F3DF' },
  sudokuIcon: { fontSize: 31, lineHeight: 42, includeFontPadding: false },
  sudokuClue: { marginTop: 14, padding: 13, borderRadius: 14, backgroundColor: '#EEF3E9', gap: 3 },
  sudokuClueText: { fontFamily: fonts.medium, fontSize: 21, lineHeight: 31, color: colors.ink, includeFontPadding: false },
  sudokuOptions: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  sudokuOption: { width: '48%', minHeight: 72, borderRadius: 16, borderWidth: 2, borderColor: '#9DAFC6', backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  sudokuOptionPressed: { backgroundColor: '#FFF0BD' },
  sudokuOptionIcon: { fontSize: 32, lineHeight: 43, includeFontPadding: false },
  sudokuOptionName: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  sudokuFeedback: { minHeight: 54, marginTop: 14, fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, includeFontPadding: false },
});

const tabletStyles = {
  card: { padding: 20 },
  galleryCard: { minHeight: 196 },
  galleryImage: { height: 180 },
  answerCard: { padding: 18 },
  answerInput: { minHeight: 65 },
  option: { minHeight: 58, minWidth: 64 },
  bankChip: { minHeight: 56, minWidth: 56 },
  zoomButton: { minHeight: 52 },
  panButton: { minHeight: 52 },
  sudokuGrid: { maxWidth: 500 },
  sudokuOption: { minHeight: 86 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
