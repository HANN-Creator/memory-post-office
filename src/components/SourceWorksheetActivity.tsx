import { useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { WorksheetDrawingBoard } from './WorksheetDrawingBoard';
import { Weather12Table } from './Weather12Table';
import { worksheetArt } from '../data/worksheetArt';
import { worksheetPieces } from '../data/worksheetPieces';
import { worksheetPanelAspects, worksheetPanels } from '../data/worksheetPanels';
import { sourceWorksheetTasks, type SourceWorksheetTask } from '../data/sourceWorksheetTasks';
import { isKnownKoreanWord } from '../data/koreanLexicon';
import type { Worksheet } from '../data/worksheetCatalog';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';

type Props = { worksheet: Worksheet; disabled: boolean; onResponseChange: (value: string) => void };
const inks = ['#E94745', '#F3A544', '#4E80C6', '#F5D84E', '#7DBD58', '#815EB4', '#2E3442'];
const sea = ['🐠', '🦀', '🪼', '⭐'];
const garden = ['🐛', '🦋', '🐝', '🌼'];
const bulbColors: Record<string, string> = { 빨강: '#E94745', 하늘색: '#72CFD6', 초록: '#58B747', 주황: '#F5A348', 노랑: '#F3DF51' };
const seaGiven = ['', '', '🐠', '🦀', '🦀', '', '', '', '', '', '', '🪼', '🪼', '⭐', '', ''];
const gardenGiven = ['', '', '🐛', '🦋', '🐝', '', '🌼', '', '🦋', '🐛', '', '', '', '🌼', '', '🐝'];
type CardFeedback = { status: 'correct' | 'incorrect' | 'waiting'; message: string };
const wordChainStarts: Record<string, string> = { '13': '김치', '41': '비빔밥', '61': '거북이' };
const instantFeedbackSources = new Set(['12', '34', '43', '56', '59', '85', '86', '93']);
const proverbRows = [
  { title: '첫 번째 속담', images: [0, 1], fields: [0, 1], suffixes: ['잃고', '고친다.'], color: '#D8EDB7' },
  { title: '두 번째 속담', images: [2, 3], fields: [2, 3], suffixes: ['는', '편이라.'], color: '#EBD0A4' },
] as const;
const cleanAnswer = (value: string) => value.replace(/\s/g, '').trim();

function canCheckField(task: SourceWorksheetTask, sourceNumber: string, index: number) {
  return !!task.fields?.[index]?.answer || !!wordChainStarts[sourceNumber] || sourceNumber === '14';
}

function checkWeather12Field(index: number, value: string): CardFeedback {
  if (/[^\d\s,，·./일과와및]/.test(value))
    return { status: 'incorrect', message: '오답이에요. 표에 있는 날짜를 숫자로 적어보세요.' };
  const days = (value.match(/\d+/g) ?? []).map(Number);
  const expected = index === 0 ? [5] : index === 1 ? [7] : [6, 8];
  if (days.length === 0) return { status: 'waiting', message: '날짜를 적어보세요.' };
  if (days.length > expected.length || new Set(days).size !== days.length || days.some(day => !expected.includes(day)))
    return { status: 'incorrect', message: '오답이에요. 날씨 표를 다시 살펴보세요.' };
  if (days.length < expected.length)
    return { status: 'waiting', message: '맞아요! 맑은 날이 하루 더 있어요.' };
  return { status: 'correct', message: '정답이에요! 날씨 표를 잘 보셨어요.' };
}

function checkField(task: SourceWorksheetTask, sourceNumber: string, index: number, value: string, answers: string[], checks: (CardFeedback | undefined)[]): CardFeedback {
  if (sourceNumber === '12') return checkWeather12Field(index, value);
  const answer = cleanAnswer(value);
  const field = task.fields?.[index];
  if (field?.answer) {
    const accepted = [field.answer, ...(field.alternatives ?? [])].map(cleanAnswer);
    if (accepted.includes(answer)) return { status: 'correct', message: '정답이에요! 잘 맞췄어요.' };
    if (accepted.some(candidate => candidate.startsWith(answer)))
      return { status: 'waiting', message: '조금 더 적어보세요.' };
    return { status: 'incorrect', message: '오답이에요. 그림이나 힌트를 다시 살펴보세요.' };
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

  const start = wordChainStarts[sourceNumber];
  if (start) {
    if (index > 0 && checks[index - 1]?.status !== 'correct')
      return { status: 'waiting', message: '앞 카드를 먼저 확인해 주세요.' };
    const previous = index === 0 ? start : cleanAnswer(answers[index - 1] ?? '');
    const firstLetter = previous.at(-1);
    if (!/^[가-힣]{2,}$/.test(answer) || answer[0] !== firstLetter)
      return { status: 'incorrect', message: `오답이에요. ‘${firstLetter}’로 시작하는 두 글자 이상의 낱말을 적어보세요.` };
    if (!isKnownKoreanWord(answer))
      return { status: 'incorrect', message: '오답이에요. 앱 사전에서 찾지 못한 낱말이에요. 다른 낱말을 적어보세요.' };
    if (answers.some((other, otherIndex) => otherIndex < index && cleanAnswer(other) === answer))
      return { status: 'incorrect', message: '오답이에요. 앞에서 쓴 낱말과 다른 낱말을 적어보세요.' };
    return { status: 'correct', message: '정답이에요! 사전에 있는 낱말이고 연결 규칙도 맞아요.' };
  }

  return { status: 'waiting', message: '이 카드는 자동으로 확인할 수 없어요.' };
}

function SourceSudoku({ worksheet, disabled, onResponseChange, task }: Props & { task: SourceWorksheetTask }) {
  const given = task.sudoku === 'garden' ? gardenGiven : seaGiven;
  const icons = task.sudoku === 'garden' ? garden : sea;
  const [cells, setCells] = useState<string[]>(given);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => { setCells(given); setActive(null); onResponseChange(''); }, [worksheet.id]);

  function put(icon: string) {
    if (active === null || disabled || given[active]) return;
    const next = [...cells]; next[active] = icon;
    setCells(next);
    onResponseChange(next.every(Boolean) ? JSON.stringify(next) : '');
  }

  return <View style={styles.card}>
    <Text style={styles.heading}>{task.intro}</Text>
    <Text style={styles.help}>빈칸을 누르고 그림 카드를 골라주세요.</Text>
    <View style={styles.sudokuGrid}>{cells.map((icon, index) => <Pressable key={index} accessibilityRole="button"
      accessibilityLabel={`${Math.floor(index / 4) + 1}행 ${index % 4 + 1}열 ${icon || '빈칸'}`}
      accessibilityState={{ selected: active === index, disabled: !!given[index] || disabled }}
      disabled={disabled || !!given[index]} onPress={() => setActive(index)}
      style={[styles.sudokuCell, active === index && styles.sudokuSelected, !!given[index] && styles.sudokuGiven]}>
      <Text style={styles.sudokuIcon}>{icon || '＋'}</Text>
    </Pressable>)}</View>
    <View style={styles.optionRow}>{icons.map(icon => <Pressable key={icon} accessibilityRole="button" accessibilityLabel={`${icon} 카드 넣기`}
      disabled={disabled || active === null} onPress={() => put(icon)} style={styles.iconOption}><Text style={styles.sudokuIcon}>{icon}</Text></Pressable>)}</View>
    <Text style={styles.progress}>{cells.filter(Boolean).length} / 16칸 채움</Text>
  </View>;
}

export function SourceWorksheetActivity({ worksheet, disabled, onResponseChange }: Props) {
  const task = sourceWorksheetTasks[worksheet.sourceNumber];
  const art = worksheetArt[worksheet.sourceNumber as keyof typeof worksheetArt];
  const pieces = worksheetPieces[worksheet.sourceNumber as keyof typeof worksheetPieces];
  const panels = worksheetPanels[worksheet.sourceNumber as keyof typeof worksheetPanels];
  const { width } = useWindowDimensions();
  const viewportWidth = Math.min(Math.max(width - 80, 220), 380);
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

  useEffect(() => {
    setZoomed(false); setAnswers([]); setPicked([]); setFieldFeedback([]); setPickFeedback([]); setMarked(false); setPanelMarks([]); setInk(inks[0]); setFocused(0);
    onResponseChange('');
  }, [worksheet.id]);

  if (!task || !art) return null;
  if (task.sudoku) return <SourceSudoku worksheet={worksheet} disabled={disabled} onResponseChange={onResponseChange} task={task} />;
  const immediateFeedback = worksheet.activityId === 'language' || instantFeedbackSources.has(worksheet.sourceNumber);

  function report(nextAnswers: string[], nextPicks: string[], nextMarked: boolean,
    nextFieldFeedback = fieldFeedback, nextPickFeedback = pickFeedback) {
    const hasAllFields = (task.fields ?? []).every((_, index) => immediateFeedback && canCheckField(task, worksheet.sourceNumber, index)
      ? nextFieldFeedback[index]?.status === 'correct' : !!nextAnswers[index]?.trim());
    const hasAllPicks = (task.picks ?? []).every((row, index) => worksheet.activityId === 'language' && row.answer
      ? nextPickFeedback[index]?.status === 'correct' : !!nextPicks[index]);
    const hasDrawing = !task.drawing || nextMarked;
    onResponseChange(hasAllFields && hasAllPicks && hasDrawing
      ? JSON.stringify({ answers: nextAnswers.map(value => value.trim()), picks: nextPicks, drawn: nextMarked }) : '');
  }

  function changeAnswer(index: number, value: string, checkNow = false) {
    if (disabled) return;
    const next = [...answers]; next[index] = value;
    const nextFeedback = [...fieldFeedback];
    const clearAfter = !!wordChainStarts[worksheet.sourceNumber] || worksheet.sourceNumber === '14';
    for (let card = index; card < (clearAfter ? nextFeedback.length : index + 1); card++) nextFeedback[card] = undefined;
    if (immediateFeedback && checkNow && value.trim() && canCheckField(task, worksheet.sourceNumber, index)) {
      const checked = checkField(task, worksheet.sourceNumber, index, value, next, nextFeedback);
      nextFeedback[index] = checked;
      if (clearAfter) {
        for (let card = index + 1; card < next.length; card++) {
          if (cleanAnswer(next[card] ?? '').length >= 2)
            nextFeedback[card] = checkField(task, worksheet.sourceNumber, card, next[card], next, nextFeedback);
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
    const checked = checkField(task, worksheet.sourceNumber, index, answers[index], answers, fieldFeedback);
    const nextFeedback = [...fieldFeedback]; nextFeedback[index] = checked;
    setFieldFeedback(nextFeedback); report(answers, picked, marked, nextFeedback, pickFeedback);
    if (checked.status === 'correct' && fieldFeedback[index]?.status !== 'correct') {
      void playSound('correct');
      if (index + 1 < (task.fields?.length ?? 0)) setFocused(index + 1);
    }
  }

  function choose(row: number, option: string) {
    if (disabled) return;
    const next = [...picked]; next[row] = option;
    const nextFeedback = [...pickFeedback];
    const expected = task.picks?.[row]?.answer;
    if (worksheet.activityId === 'language' && expected) {
      const correct = option === expected;
      nextFeedback[row] = correct
        ? { status: 'correct', message: '정답이에요! 그림과 이름이 맞아요.' }
        : { status: 'incorrect', message: '오답이에요. 그림을 다시 보고 골라보세요.' };
      if (correct && pickFeedback[row]?.status !== 'correct') void playSound('correct');
    }
    setPicked(next); setPickFeedback(nextFeedback); report(answers, next, marked, fieldFeedback, nextFeedback);
  }

  const displayWidth = zoomed ? Math.max(600, viewportWidth * 1.65) : viewportWidth;
  const displayHeight = Math.round(displayWidth / art.aspect);
  const showReference = task.showArt !== false && !pieces && !panels;
  const showDrawing = !!task.drawing;

  return <View style={styles.card}>
    {!!task.story && <View style={styles.storyCard}><Text style={styles.storyText}>{task.story}</Text></View>}
    {!!task.intro && <Text style={[styles.heading, !!task.story && styles.headingAfterStory]}>{task.intro}</Text>}
    {worksheet.sourceNumber === '12' && <Weather12Table />}
    {immediateFeedback && !!(task.fields?.length || task.picks?.length) &&
      <Text style={styles.help}>{instantFeedbackSources.has(worksheet.sourceNumber) ? '답을 적으면 바로 정답인지 알려드려요.' : '답을 적거나 보기를 고르면 카드마다 정답인지 알려드려요.'}</Text>}

    {!!task.gallery && !!pieces && <View style={styles.gallery}>
      {pieces.map((piece, index) => <View key={index} style={styles.galleryCard}>
        <Image source={piece} style={styles.galleryImage} resizeMode="contain" accessibilityLabel={`${index + 1}번째 힌트 그림`} />
      </View>)}
    </View>}

    {showReference && !showDrawing && <View style={styles.referenceCard}>
      <View style={styles.referenceTop}><Text style={styles.referenceTitle}>문제 그림</Text><Pressable accessibilityRole="button"
        accessibilityLabel={zoomed ? '그림 작게 보기' : '그림 크게 보기'} onPress={() => setZoomed(value => !value)} style={styles.zoomButton}>
        <Text style={styles.zoomText}>{zoomed ? '작게 보기' : '크게 보기 +'}</Text>
      </Pressable></View>
      <ScrollView horizontal showsHorizontalScrollIndicator ref={artScroll} contentContainerStyle={styles.imageScroll}>
        <Image source={art.source} style={{ width: displayWidth, height: displayHeight }} resizeMode="stretch"
          accessibilityLabel={`${worksheet.sourceNumber}번 학습지 문제 그림`} />
      </ScrollView>
    </View>}

    {!!task.bank?.length && <View style={styles.bankCard}>
      <Text style={styles.groupTitle}>보기 글자</Text>
      <Text style={styles.help}>답을 넣을 카드를 누른 뒤 보기에서 골라주세요.</Text>
      <View style={styles.bankRow}>{task.bank.map((word, index) => <Pressable key={`${word}-${index}`} accessibilityRole="button"
        accessibilityLabel={`${word} 입력`} disabled={disabled} onPress={() => {
          const value = worksheet.sourceNumber === '14' ? `${answers[focused] ?? ''}${word}` : word;
          changeAnswer(focused, value, worksheet.sourceNumber !== '14' || cleanAnswer(value).length >= 2);
        }}
        style={styles.bankChip}><Text style={styles.bankText}>{word}</Text></Pressable>)}</View>
    </View>}

    {worksheet.sourceNumber === '31' && !!pieces && <View style={styles.proverbList}>
      {proverbRows.map(row => <View key={row.title} style={[styles.proverbCard, { backgroundColor: row.color }]}>
        <Text style={styles.proverbTitle}>{row.title}</Text>
        <View style={styles.proverbPictures}>{row.images.map((pieceIndex, pictureIndex) => <Image
          key={pieceIndex} source={pieces[pieceIndex]} style={styles.proverbPicture} resizeMode="contain"
          accessibilityLabel={`${row.title} ${pictureIndex + 1}번째 그림`} />)}</View>
        <View style={styles.proverbSentence} accessibilityLabel={`${row.title} 빈칸 두 곳을 채우세요`}>
          {row.fields.map((fieldIndex, blankIndex) => <View key={fieldIndex} style={styles.proverbSegment}>
            <TextInput accessibilityLabel={`${row.title} ${blankIndex + 1}번째 빈칸: ${task.fields?.[fieldIndex]?.prompt ?? ''}`}
              value={answers[fieldIndex] ?? ''} onFocus={() => setFocused(fieldIndex)}
              onChangeText={value => changeAnswer(fieldIndex, value, cleanAnswer(value).length >= cleanAnswer(task.fields?.[fieldIndex]?.answer ?? '').length)}
              onBlur={() => { if (answers[fieldIndex]?.trim() && !fieldFeedback[fieldIndex]) verifyField(fieldIndex); }}
              onSubmitEditing={() => verifyField(fieldIndex)} editable={!disabled} autoCorrect={false}
              placeholder="입력" placeholderTextColor="#8F968C" maxLength={20}
              style={[styles.proverbInput, { width: 42 + 24 * (task.fields?.[fieldIndex]?.answer?.length ?? 1) },
                fieldFeedback[fieldIndex]?.status === 'correct' && styles.proverbInputCorrect,
                fieldFeedback[fieldIndex]?.status === 'incorrect' && styles.proverbInputIncorrect]} />
            <Text style={styles.proverbWord}>{row.suffixes[blankIndex]}</Text>
          </View>)}
        </View>
        {row.fields.map((fieldIndex, blankIndex) => fieldFeedback[fieldIndex] && <Text key={fieldIndex} accessibilityLiveRegion="polite"
          style={[styles.proverbFeedback, fieldFeedback[fieldIndex]?.status === 'correct' ? styles.feedbackCorrect : styles.feedbackIncorrect]}>
          {blankIndex + 1}번째 빈칸: {fieldFeedback[fieldIndex]?.message}
        </Text>)}
      </View>)}
      <Text style={styles.progress}>{task.fields?.filter((_, index) => fieldFeedback[index]?.status === 'correct').length ?? 0} / 4칸 정답</Text>
    </View>}

    {worksheet.sourceNumber !== '31' && !!task.fields?.length && <View style={styles.answerList}>
      <Text style={styles.groupTitle}>답을 적어보세요</Text>
      {task.fields.map((field, index) => <View key={index} style={[styles.answerCard,
        fieldFeedback[index]?.status === 'correct' && styles.answerCardCorrect,
        fieldFeedback[index]?.status === 'incorrect' && styles.answerCardIncorrect]}>
        {!task.gallery && !!(pieces?.[index] || panels?.[index]) && <Image source={pieces?.[index] || panels?.[index]} style={[styles.pieceImage, ['32', '85'].includes(worksheet.sourceNumber) && styles.photoImage]} resizeMode="contain" accessibilityLabel={`${index + 1}번째 문제 그림`} />}
        {!!task.bulbRows?.[index] && <View style={styles.bulbRow}>{task.bulbRows[index].map((color, bulbIndex) => <View key={bulbIndex} accessible accessibilityLabel={`${bulbIndex + 1}번째 전구 ${color}`} style={styles.bulbItem}>
          <View style={[styles.bulbCircle, { backgroundColor: bulbColors[color] }]} />
          <Text style={styles.bulbNumber}>{bulbIndex + 1}</Text>
        </View>)}</View>}
        {worksheet.sourceNumber !== '59' && <Text style={styles.answerPrompt}>{field.prompt}</Text>}
        <TextInput accessibilityLabel={`${index + 1}번째 답: ${field.prompt}`} value={answers[index] ?? ''}
          onFocus={() => setFocused(index)}
          onChangeText={value => changeAnswer(index, value, immediateFeedback && canCheckField(task, worksheet.sourceNumber, index)
            && (worksheet.sourceNumber === '12' ? !!value.trim() : cleanAnswer(value).length >= (field.answer ? cleanAnswer(field.answer).length : 2)))}
          onBlur={() => {
            if (immediateFeedback && canCheckField(task, worksheet.sourceNumber, index)
              && answers[index]?.trim() && !fieldFeedback[index]) verifyField(index);
          }}
          onSubmitEditing={() => {
            if (immediateFeedback && canCheckField(task, worksheet.sourceNumber, index)) verifyField(index);
          }}
          editable={!disabled}
          keyboardType={field.numeric ? 'number-pad' : 'default'} maxLength={field.numeric ? 16 : 80}
          placeholder={field.numeric ? '숫자 입력' : '답 입력'} placeholderTextColor="#8F968C"
          style={styles.answerInput} />
        {!!fieldFeedback[index] && <Text accessibilityLiveRegion="polite"
          style={[styles.cardFeedback, fieldFeedback[index]?.status === 'correct' ? styles.feedbackCorrect : fieldFeedback[index]?.status === 'incorrect' ? styles.feedbackIncorrect : styles.feedbackWaiting]}>
          {fieldFeedback[index]?.message}
        </Text>}
      </View>)}
      <Text style={styles.progress}>{immediateFeedback
        ? `${task.fields.filter((field, index) => canCheckField(task, worksheet.sourceNumber, index) ? fieldFeedback[index]?.status === 'correct' : !!answers[index]?.trim()).length} / ${task.fields.length}${instantFeedbackSources.has(worksheet.sourceNumber) ? '개 정답' : '개 카드 확인'}`
        : `${answers.filter(value => !!value?.trim()).length} / ${task.fields.length}칸 입력`}</Text>
      {(!!wordChainStarts[worksheet.sourceNumber] || worksheet.sourceNumber === '14') &&
        <Text style={styles.lexiconCredit}>낱말 자료: 국립국어원 한국어기초사전 · CC BY-SA 2.0 KR</Text>}
    </View>}

    {!!task.picks?.length && <View style={styles.answerList}>
      <Text style={styles.groupTitle}>그림을 보고 고르세요</Text>
      {task.picks.map((row, index) => <View key={index} style={[styles.answerCard,
        pickFeedback[index]?.status === 'correct' && styles.answerCardCorrect,
        pickFeedback[index]?.status === 'incorrect' && styles.answerCardIncorrect]}>
        {!!(pieces?.[index] || panels?.[index + (task.panelOffset ?? 0)]) && <Image source={pieces?.[index] || panels?.[index + (task.panelOffset ?? 0)]} style={styles.pieceImage} resizeMode="contain" accessibilityLabel={`${index + 1}번째 문제 그림`} />}
        <Text style={styles.answerPrompt}>{row.prompt}</Text>
        <View style={styles.optionRow}>{row.options.map(option => <Pressable key={option} accessibilityRole="button" accessibilityLabel={`${row.prompt} ${option}`}
          accessibilityState={{ selected: picked[index] === option }} disabled={disabled} onPress={() => choose(index, option)}
          style={[styles.option, picked[index] === option && styles.optionSelected,
            picked[index] === option && pickFeedback[index]?.status === 'correct' && styles.optionCorrect,
            picked[index] === option && pickFeedback[index]?.status === 'incorrect' && styles.optionIncorrect]}>
          <Text style={[styles.optionText, picked[index] === option && styles.optionTextSelected]}>{option}</Text></Pressable>)}</View>
        {!!pickFeedback[index] && <Text accessibilityLiveRegion="polite"
          style={[styles.cardFeedback, pickFeedback[index]?.status === 'correct' ? styles.feedbackCorrect : styles.feedbackIncorrect]}>
          {pickFeedback[index]?.message}
        </Text>}
      </View>)}
      <Text style={styles.progress}>{worksheet.activityId === 'language'
        ? `${task.picks.filter((row, index) => row.answer ? pickFeedback[index]?.status === 'correct' : !!picked[index]).length} / ${task.picks.length}개 카드 확인`
        : `${picked.filter(Boolean).length} / ${task.picks.length}개 선택`}</Text>
    </View>}

    {showDrawing && !!panels && <View style={styles.panelList}>
      <Text style={styles.groupTitle}>그림마다 직접 표시해 보세요</Text>
      {task.colors && <View style={styles.palette}>{inks.map(color => <Pressable key={color} accessibilityRole="button" accessibilityLabel={`${color} 색 선택`}
        accessibilityState={{ selected: ink === color }} disabled={disabled} onPress={() => setInk(color)}
        style={[styles.swatch, { backgroundColor: color }, ink === color && styles.swatchSelected]} />)}</View>}
      {panels.map((panel, index) => {
        const panelWidth = viewportWidth - 24;
        const panelHeight = Math.round(panelWidth / worksheetPanelAspects[worksheet.sourceNumber][index]);
        return <View key={`${worksheet.id}-panel-${index}`} style={styles.panelCard}>
          <Text style={styles.answerPrompt}>{index + 1}번 그림</Text>
          <WorksheetDrawingBoard width={panelWidth} height={panelHeight} guide={<Image source={panel} style={{ width: panelWidth, height: panelHeight }} resizeMode="stretch" />}
            strokeColor={ink} disabled={disabled} accessibilityLabel={`${index + 1}번 그림판. 손가락으로 직접 그리세요.`}
            onChanged={hasMarks => {
              const next = [...panelMarks]; next[index] = hasMarks;
              setPanelMarks(next);
              const allMarked = panels.every((_, panelIndex) => !!next[panelIndex]);
              setMarked(allMarked); report(answers, picked, allMarked);
            }} />
        </View>;
      })}
      <Text style={styles.progress}>{panelMarks.filter(Boolean).length} / {panels.length}개 그림 표시</Text>
    </View>}

    {showDrawing && !panels && <View style={styles.drawingCard}>
      <View style={styles.referenceTop}><Text style={styles.referenceTitle}>손가락으로 직접 그려요</Text><Pressable accessibilityRole="button"
        accessibilityLabel={zoomed ? '그림판 작게 보기' : '그림판 크게 보기'} onPress={() => { setZoomed(value => !value); setMarked(false); report(answers, picked, false); }} style={styles.zoomButton}>
        <Text style={styles.zoomText}>{zoomed ? '작게 보기' : '크게 보기 +'}</Text>
      </Pressable></View>
      <Text style={styles.help}>그림을 따라 선을 긋거나 칠해보세요. 크게 보면 아래 버튼으로 좌우를 이동할 수 있어요.</Text>
      {task.colors && <View style={styles.palette}>{inks.map(color => <Pressable key={color} accessibilityRole="button" accessibilityLabel={`${color} 색 선택`}
        accessibilityState={{ selected: ink === color }} disabled={disabled} onPress={() => setInk(color)}
        style={[styles.swatch, { backgroundColor: color }, ink === color && styles.swatchSelected]} />)}</View>}
      {zoomed && <View style={styles.panRow}>
        <Pressable accessibilityRole="button" onPress={() => artScroll.current?.scrollTo({ x: 0, animated: true })} style={styles.panButton}><Text style={styles.panText}>← 왼쪽</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => artScroll.current?.scrollToEnd({ animated: true })} style={styles.panButton}><Text style={styles.panText}>오른쪽 →</Text></Pressable>
      </View>}
      <ScrollView ref={artScroll} horizontal scrollEnabled={false} showsHorizontalScrollIndicator contentContainerStyle={styles.imageScroll}>
        <WorksheetDrawingBoard key={`${worksheet.id}-${zoomed}`} width={displayWidth} height={displayHeight}
          guide={worksheet.sourceNumber === '47' ? <View style={{ width: displayWidth, height: displayHeight, backgroundColor: '#FFFFFF' }} />
            : <Image source={art.source} style={{ width: displayWidth, height: displayHeight }} resizeMode="stretch" />}
          strokeColor={ink} disabled={disabled} accessibilityLabel={`${worksheet.title} 그림판. 손가락으로 직접 그리세요.`}
          onChanged={hasMarks => { setMarked(hasMarks); report(answers, picked, hasMarks); }} />
      </ScrollView>
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: 24, backgroundColor: '#FFF8E7', borderColor: '#E9D9AC', borderWidth: 1 },
  heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: colors.ink, includeFontPadding: false },
  headingAfterStory: { marginTop: 16 },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  storyCard: { marginTop: 14, padding: 18, borderRadius: 18, backgroundColor: '#EAF3DC' },
  storyText: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 30, color: colors.ink, includeFontPadding: false },
  gallery: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  galleryCard: { width: '48%', minHeight: 158, padding: 8, borderRadius: 16, borderWidth: 1, borderColor: '#E8E5DA', backgroundColor: '#FFFFFF' },
  galleryImage: { width: '100%', height: 140 },
  referenceCard: { marginTop: 16, borderRadius: 20, backgroundColor: '#FFFFFF', overflow: 'hidden', borderWidth: 1, borderColor: '#E8E5DA' },
  referenceTop: { minHeight: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingHorizontal: 14 },
  referenceTitle: { flex: 1, fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  zoomButton: { minHeight: 42, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: '#FFF0C4' },
  zoomText: { fontFamily: fonts.bold, fontSize: 15, color: '#6B5325', includeFontPadding: false },
  imageScroll: { alignItems: 'flex-start' },
  bankCard: { marginTop: 18 },
  groupTitle: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 29, color: colors.ink, includeFontPadding: false },
  bankRow: { marginTop: 8, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bankChip: { minHeight: 48, minWidth: 48, paddingHorizontal: 13, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFE1A1', borderRadius: 13 },
  bankText: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink, includeFontPadding: false },
  answerList: { marginTop: 20, gap: 11 },
  proverbList: { marginTop: 20, gap: 16 },
  proverbCard: { padding: 16, borderRadius: 20, gap: 10 },
  proverbTitle: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: colors.ink, includeFontPadding: false },
  proverbPictures: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 2 },
  proverbPicture: { width: '49%', height: 150 },
  proverbSentence: { minHeight: 78, padding: 12, borderRadius: 16, backgroundColor: '#FFFFFF', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 9 },
  proverbSegment: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  proverbInput: { height: 56, paddingHorizontal: 3, borderRadius: 12, borderWidth: 2, borderColor: '#A4BD7A', backgroundColor: '#F7FAF0', color: colors.ink, fontFamily: fonts.bold, fontSize: 21, textAlign: 'center', includeFontPadding: false },
  proverbInputCorrect: { borderColor: '#5F9D54', backgroundColor: '#E9F7E4' },
  proverbInputIncorrect: { borderColor: '#C67265', backgroundColor: '#FFF0EA' },
  proverbWord: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: colors.ink, includeFontPadding: false },
  proverbFeedback: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 25, includeFontPadding: false },
  answerCard: { padding: 14, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8E5DA' },
  answerCardCorrect: { backgroundColor: '#F4FAF0', borderColor: '#89B580', borderWidth: 2 },
  answerCardIncorrect: { backgroundColor: '#FFF6F1', borderColor: '#DB9180', borderWidth: 2 },
  bulbRow: { marginBottom: 14, flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  bulbItem: { width: 43, alignItems: 'center' },
  bulbCircle: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: '#62594B' },
  bulbNumber: { marginTop: 3, fontFamily: fonts.medium, fontSize: 13, color: colors.body },
  pieceImage: { width: '100%', height: 160, marginBottom: 10, backgroundColor: '#FFFFFF' },
  photoImage: { height: 250 },
  answerPrompt: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 28, color: colors.ink, includeFontPadding: false },
  answerInput: { minHeight: 54, marginTop: 9, paddingHorizontal: 13, borderRadius: 13, borderWidth: 2, borderColor: '#D8C890', backgroundColor: '#FFFEF8', fontFamily: fonts.medium, fontSize: 21, color: colors.ink },
  cardFeedback: { marginTop: 10, fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, includeFontPadding: false },
  feedbackCorrect: { color: '#315F32' },
  feedbackIncorrect: { color: '#A33C31' },
  feedbackWaiting: { color: '#695B3A' },
  progress: { marginTop: 4, fontFamily: fonts.medium, fontSize: 15, lineHeight: 24, color: '#637353', includeFontPadding: false },
  lexiconCredit: { marginTop: 2, fontFamily: fonts.regular, fontSize: 13, lineHeight: 20, color: '#6E7468', includeFontPadding: false },
  optionRow: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { minHeight: 49, minWidth: 54, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: '#F3F4E9', borderWidth: 2, borderColor: '#DDE1D2' },
  optionSelected: { backgroundColor: '#FFE4A3', borderColor: '#E5B94D' },
  optionCorrect: { backgroundColor: '#DCF1D7', borderColor: '#6C9D61' },
  optionIncorrect: { backgroundColor: '#FFE4DD', borderColor: '#CE7567' },
  optionText: { fontFamily: fonts.bold, fontSize: 17, color: colors.ink, includeFontPadding: false },
  optionTextSelected: { color: '#5E471E' },
  drawingCard: { marginTop: 16, paddingBottom: 10, overflow: 'hidden', borderRadius: 20, borderWidth: 1, borderColor: '#E8E5DA', backgroundColor: '#FFFFFF' },
  panelList: { marginTop: 18, gap: 12 },
  panelCard: { padding: 12, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8E5DA', gap: 8 },
  palette: { padding: 12, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 43, height: 43, borderRadius: 22, borderWidth: 3, borderColor: '#FFFFFF' },
  swatchSelected: { borderColor: '#343B37' },
  panRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 12, marginBottom: 8 },
  panButton: { minHeight: 42, paddingHorizontal: 13, borderRadius: 12, justifyContent: 'center', backgroundColor: '#EDF2E8' },
  panText: { fontFamily: fonts.bold, fontSize: 15, color: '#435A3C', includeFontPadding: false },
  sudokuGrid: { width: '100%', aspectRatio: 1, marginTop: 18, flexDirection: 'row', flexWrap: 'wrap', borderWidth: 3, borderColor: '#6383AD', backgroundColor: '#FFFFFF' },
  sudokuCell: { width: '25%', height: '25%', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#A5B8D0', backgroundColor: '#FFFFFF' },
  sudokuSelected: { backgroundColor: '#FFE9A8' },
  sudokuGiven: { backgroundColor: '#EAF2F8' },
  sudokuIcon: { fontSize: 31, lineHeight: 42, includeFontPadding: false },
  iconOption: { minWidth: 58, minHeight: 58, borderRadius: 14, borderWidth: 2, borderColor: '#B8CDE2', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
});
