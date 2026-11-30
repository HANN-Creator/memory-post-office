import { useEffect, useMemo, useState } from 'react';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { worksheetInteraction, type Worksheet } from '../data/worksheetCatalog';
import { colors, fonts } from '../theme';
import { originalAdditionProblems } from '../data/addition';
import { AdditionWorksheet } from './AdditionWorksheet';
import { WorksheetDrawingBoard } from './WorksheetDrawingBoard';
import { Attention24Matching } from './Attention24Matching';
import { Attention39FruitCount } from './Attention39FruitCount';
import { AttentionAppleMatching } from './AttentionAppleMatching';
import { Attention49ColorGrid } from './Attention49ColorGrid';
import { Attention74ColorWords } from './Attention74ColorWords';
import { Attention78ShapeDifferences } from './Attention78ShapeDifferences';
import { AttentionSceneDifferences } from './AttentionSceneDifferences';
import { Language46Maze } from './Language46Maze';
import { Language82Matching } from './Language82Matching';
import { Spatial15Matching } from './Spatial15Matching';
import { Spatial18Maze } from './Spatial18Maze';
import { Spatial25Sequential } from './Spatial25Sequential';
import { Spatial27TreeShadow } from './Spatial27TreeShadow';
import { Spatial32ClockReading } from './Spatial32ClockReading';
import { Spatial33DotTracing } from './Spatial33DotTracing';
import { SourceWorksheetActivity } from './SourceWorksheetActivity';
import { WordChoiceBoard } from './WordChoiceBoard';
import { foodWordRound, proverbRound } from '../data/wordChoiceRounds';
import { NumericAnswerChoices } from './NumericAnswerChoices';

type Props = { worksheet: Worksheet; disabled?: boolean; onResponseChange: (value: string) => void; onPageChange?: () => void };
type GuideType = 'connect' | 'trace' | 'maze' | 'clock' | 'color';

const markerColors = ['#ED8E72', '#F3C85C', '#91AF79', '#7AAFC0'];
const symbols = ['●', '▲', '■', '★'];
const emptySudoku = ['●', '', '■', '★', '', '★', '●', '', '▲', '●', '', '■', '■', '', '★', '●'];

function seedOf(worksheet: Worksheet) {
  return Number(worksheet.sourceNumber.split('-')[0]) || 1;
}

function activityLabel(worksheet: Worksheet) {
  if (worksheet.activityId === 'sequence') return '실행기능';
  if (worksheet.activityId === 'reminiscence') return '회상활동';
  if (worksheet.activityId === 'spatial') return '시공간능력';
  if (worksheet.activityId === 'language') return '언어능력';
  if (worksheet.activityId === 'memory') return '기억력';
  return '주의집중력';
}

function guideType(worksheet: Worksheet): GuideType {
  const title = worksheet.title;
  if (title.includes('미로') || title.includes('주사위')) return 'maze';
  if (title.includes('시계')) return 'clock';
  if (title.includes('색칠') || title.includes('색 점') || title.includes('색상 패턴') || title.includes('색깔놀이')) return 'color';
  if (title.includes('연결') || title.includes('선긋기') || title.includes('국기') || title.includes('표지판')) return 'connect';
  return 'trace';
}

function tileBank(worksheet: Worksheet) {
  const title = worksheet.title;
  if (title.includes('끝말잇기')) return title.includes('김치') ? ['치', '마', '차', '창'] : title.includes('비빔밥') ? ['밥', '상', '상', '자'] : ['이', '발', '소', '금'];
  if (title.includes('과일')) return ['사', '과', '바', '나'];
  if (title.includes('음식')) return ['비', '빔', '밥', '국'];
  if (title.includes('속담')) return ['말', '복', '길', '손'];
  if (title.includes('국가')) return ['한', '국', '일', '본'];
  return ['가', '나', '다', '라'];
}

function wordPrompt(worksheet: Worksheet) {
  const title = worksheet.title;
  if (title.includes('끝말잇기')) return '마지막 글자로 시작하는 낱말을 한 개 만들어 보세요.';
  if (title.includes('과일')) return '그림 대신 큰 글자 힌트를 보고 과일 이름을 적어보세요.';
  if (title.includes('속담')) return '떠오르는 속담의 빈 자리를 채워 보세요.';
  if (title.includes('음절')) return '아래 글자 조각을 눌러 낱말을 만들어 보세요.';
  return '아래 글자 조각을 눌러 답을 만들거나 직접 적어보세요.';
}

function storyPrompt(worksheet: Worksheet) {
  if (worksheet.title.includes('기상예보')) return '오늘의 날씨를 떠올리고, 기억나는 날씨 이야기를 적어보세요.';
  if (worksheet.title.includes('트로트')) return '생각나는 노래나 가수 이름을 한 줄로 적어보세요.';
  if (worksheet.title.includes('마을')) return '살았던 동네 또는 기억나는 풍경을 편하게 적어보세요.';
  if (worksheet.title.includes('윷놀이')) return '윷놀이를 했던 때를 떠올리며 답을 적어보세요.';
  return '이야기를 읽고 떠오르는 답이나 기억을 편하게 적어보세요.';
}

function choiceLabels(worksheet: Worksheet) {
  const title = worksheet.title;
  if (title.includes('그림자')) return ['왼쪽 그림자', '가운데 그림자', '오른쪽 그림자', '아래 그림자'];
  if (title.includes('틀린') || title.includes('다른')) return ['첫 번째 그림', '두 번째 그림', '세 번째 그림', '네 번째 그림'];
  if (title.includes('표지판')) return ['멈춤', '횡단보도', '주차 금지', '방향 안내'];
  if (title.includes('재료')) return ['밥', '국', '반찬', '과일'];
  if (title.includes('테트리스') || title.includes('파이프')) return ['① 조각', '② 조각', '③ 조각', '④ 조각'];
  return ['①번', '②번', '③번', '④번'];
}

function mathFor(worksheet: Worksheet) {
  const seed = seedOf(worksheet);
  const subtract = worksheet.title.includes('뺄셈') || worksheet.title.includes('거스름돈') || worksheet.title.includes('차이');
  const first = subtract ? 11 + seed % 8 : 4 + seed % 6;
  const second = subtract ? 2 + seed % 5 : 2 + seed % 4;
  return { first, second, sign: subtract ? '−' : '+' };
}

function DrawingGuide({ type, width, height, seed }: { type: GuideType; width: number; height: number; seed: number }) {
  const accent = markerColors[seed % markerColors.length];
  const labelStyle = { fontFamily: fonts.bold, fontSize: 15, fill: '#687159', textAnchor: 'middle' as const };
  if (type === 'maze') return <Svg width={width} height={height} viewBox="0 0 320 240" accessible={false}>
    <Rect width={320} height={240} fill="#F7F5EA" />
    <Path d="M32 32H288V208H32ZM32 78H116V32M116 78H202V32M202 78H288M32 126H78V78M78 126H160V174M160 126H244V78M244 126H288M32 174H116V208M116 174H202V126M202 174H288" fill="none" stroke="#C7CFB2" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    <Circle cx={48} cy={48} r={17} fill="#F3C85C" /><SvgText x={48} y={54} {...labelStyle}>시작</SvgText>
    <Circle cx={272} cy={192} r={17} fill={accent} /><SvgText x={272} y={198} {...labelStyle}>도착</SvgText>
  </Svg>;
  if (type === 'clock') return <Svg width={width} height={height} viewBox="0 0 320 240" accessible={false}>
    <Rect width={320} height={240} fill="#F7F5EA" />
    <Circle cx={160} cy={120} r={82} fill="#FFFEF8" stroke="#D8CAA4" strokeWidth={5} />
    {[...Array(12)].map((_, index) => {
      const angle = (index * 30 - 90) * Math.PI / 180;
      const x1 = 160 + Math.cos(angle) * 67; const y1 = 120 + Math.sin(angle) * 67;
      const x2 = 160 + Math.cos(angle) * 75; const y2 = 120 + Math.sin(angle) * 75;
      return <Line key={index} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#8CA275" strokeWidth={index % 3 === 0 ? 4 : 2} />;
    })}
    <Circle cx={160} cy={120} r={9} fill={accent} /><SvgText x={160} y={30} {...labelStyle}>바늘을 직접 그려보세요</SvgText>
  </Svg>;
  if (type === 'color') return <Svg width={width} height={height} viewBox="0 0 320 240" accessible={false}>
    <Rect width={320} height={240} fill="#F7F5EA" />
    <Circle cx={78} cy={82} r={42} fill="#FFFDF8" stroke="#C8B980" strokeWidth={4} strokeDasharray="7 6" />
    <Rect x={182} y={40} width={82} height={82} rx={16} fill="#FFFDF8" stroke="#C8B980" strokeWidth={4} strokeDasharray="7 6" />
    <Path d="M86 186l34-54 34 54Z" fill="#FFFDF8" stroke="#C8B980" strokeWidth={4} strokeDasharray="7 6" />
    <Path d="M221 146l34 25-13 40h-42l-13-40Z" fill="#FFFDF8" stroke="#C8B980" strokeWidth={4} strokeDasharray="7 6" />
    <SvgText x={160} y={28} {...labelStyle}>고른 색으로 표시해 보세요</SvgText>
  </Svg>;
  if (type === 'connect') return <Svg width={width} height={height} viewBox="0 0 320 240" accessible={false}>
    <Rect width={320} height={240} fill="#F7F5EA" />
    {[{ y: 55, left: '●', right: '●', color: '#E88B70' }, { y: 120, left: '▲', right: '▲', color: '#89A978' }, { y: 185, left: '■', right: '■', color: '#6EA9BE' }].map(item => <SvgText key={`left-${item.y}`} x={55} y={item.y + 10} fontFamily={fonts.bold} fontSize={42} fill={item.color} textAnchor="middle">{item.left}</SvgText>)}
    {[{ y: 55, left: '●', right: '●', color: '#E88B70' }, { y: 120, left: '▲', right: '▲', color: '#89A978' }, { y: 185, left: '■', right: '■', color: '#6EA9BE' }].map(item => <SvgText key={`right-${item.y}`} x={265} y={item.y + 10} fontFamily={fonts.bold} fontSize={42} fill={item.color} textAnchor="middle">{item.right}</SvgText>)}
    <SvgText x={160} y={28} {...labelStyle}>같은 모양을 선으로 이어보세요</SvgText>
  </Svg>;
  return <Svg width={width} height={height} viewBox="0 0 320 240" accessible={false}>
    <Rect width={320} height={240} fill="#F7F5EA" />
    <Path d="M45 180 C75 30 125 220 165 75 S245 45 275 165" fill="none" stroke="#D6DDBF" strokeWidth={7} strokeDasharray="10 10" strokeLinecap="round" />
    {[{ x: 45, y: 180 }, { x: 76, y: 90 }, { x: 112, y: 112 }, { x: 150, y: 140 }, { x: 190, y: 73 }, { x: 232, y: 88 }, { x: 275, y: 165 }].map((point, index) => <Circle key={index} cx={point.x} cy={point.y} r={10} fill={index === 0 ? '#F3C85C' : '#FFFDF8'} stroke={accent} strokeWidth={3} />)}
    <SvgText x={160} y={28} {...labelStyle}>점선을 천천히 따라가 보세요</SvgText>
  </Svg>;
}

export function WorksheetActivity({ worksheet, disabled = false, onResponseChange, onPageChange }: Props) {
  const interaction = worksheetInteraction(worksheet);
  const { contentWidth, drawingHeight, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const boardWidth = fitActivityBoard(contentWidth, Math.min(tablet ? 660 : 440, drawingHeight / 0.7), 18);
  const drawingGuide = guideType(worksheet);
  const boardHeight = Math.round(boardWidth * 0.7);
  const [answer, setAnswer] = useState('');
  const [selected, setSelected] = useState('');
  const [ink, setInk] = useState(markerColors[0]);
  const [sudoku, setSudoku] = useState(emptySudoku);
  const choices = useMemo(() => choiceLabels(worksheet), [worksheet]);

  useEffect(() => {
    setAnswer(''); setSelected(''); setInk(markerColors[0]); setSudoku(emptySudoku); onResponseChange('');
  }, [worksheet.id]);

  function updateAnswer(value: string) {
    if (disabled) return;
    setAnswer(value);
    onResponseChange(value);
  }

  function select(value: string) {
    if (disabled) return;
    setSelected(value);
    onResponseChange(value);
  }

  if (worksheet.id === 'worksheet-attention-17') return <AdditionWorksheet key={worksheet.id} problems={originalAdditionProblems} disabled={disabled}
    onResultChange={answers => onResponseChange(answers ? JSON.stringify({ answers }) : '')} />;
  if (worksheet.id === 'worksheet-attention-24') return <Attention24Matching key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.id === 'worksheet-attention-39') return <Attention39FruitCount key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.id === 'worksheet-attention-45') return <AttentionAppleMatching key={worksheet.id} variant="45" disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.id === 'worksheet-attention-49') return <Attention49ColorGrid key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.id === 'worksheet-attention-50') return <AttentionAppleMatching key={worksheet.id} variant="50" disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.id === 'worksheet-attention-74') return <Attention74ColorWords key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.id === 'worksheet-attention-78') return <Attention78ShapeDifferences key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.id === 'worksheet-attention-88') return <AttentionSceneDifferences key={worksheet.id} variant="88" disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.id === 'worksheet-attention-95') return <AttentionSceneDifferences key={worksheet.id} variant="95" disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.id === 'worksheet-attention-100') return <AttentionSceneDifferences key={worksheet.id} variant="100" disabled={disabled} onResponseChange={onResponseChange} />;

  if (worksheet.sourceNumber === '46') return <Language46Maze key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.sourceNumber === '31' || worksheet.sourceNumber === '35') return <WordChoiceBoard key={worksheet.id}
    round={worksheet.sourceNumber === '31' ? proverbRound(1) : foodWordRound(1)} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.sourceNumber === '82') return <Language82Matching key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.sourceNumber === '15') return <Spatial15Matching key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.sourceNumber === '18') return <Spatial18Maze key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.sourceNumber === '25') return <Spatial25Sequential key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} />;
  if (worksheet.sourceNumber === '27') return <Spatial27TreeShadow key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} onPageChange={onPageChange} />;
  if (worksheet.sourceNumber === '32') return <Spatial32ClockReading key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} onPageChange={onPageChange} />;
  if (worksheet.sourceNumber === '33') return <Spatial33DotTracing key={worksheet.id} disabled={disabled} onResponseChange={onResponseChange} onPageChange={onPageChange} />;
  if (worksheet.activityId !== 'attention') return <SourceWorksheetActivity key={worksheet.id} worksheet={worksheet} disabled={disabled} onResponseChange={onResponseChange} />;

  if (interaction === 'number') {
    const math = mathFor(worksheet);
    const result = math.sign === '−' ? math.first - math.second : math.first + math.second;
    return <View style={styles.activityCard}>
      <Text style={styles.eyebrow}>큰 숫자로 천천히 계산해요</Text>
      <View style={styles.mathRow}><Text style={styles.mathNumber}>{math.first}</Text><Text style={styles.mathSign}>{math.sign}</Text><Text style={styles.mathNumber}>{math.second}</Text><Text style={styles.mathSign}>=</Text><Text style={styles.mathAnswer}>{answer || '?'}</Text></View>
      <Text style={styles.help}>아래 보기에서 답을 골라보세요.</Text>
      <NumericAnswerChoices answer={result} seed={seedOf(worksheet)} selected={answer} disabled={disabled || answer === String(result)}
        onChoose={value => { setAnswer(value); onResponseChange(value === String(result) ? value : ''); }} />
      {!!answer && <Text accessibilityLiveRegion="polite" style={styles.help}>{answer === String(result) ? '정답이에요!' : '다시 계산해 보세요.'}</Text>}
    </View>;
  }

  if (interaction === 'word' || interaction === 'story') {
    const story = interaction === 'story';
    const tiles = tileBank(worksheet);
    return <View style={styles.activityCard}>
      <Text style={styles.eyebrow}>{story ? '생각나는 이야기를 적어보세요' : '글자 조각으로 낱말을 만들어요'}</Text>
      <View style={[styles.clueCard, story && styles.storyClue]}><Text style={styles.clueLabel}>{story ? '오늘의 이야기' : '힌트'}</Text><Text style={styles.clueText}>{story ? storyPrompt(worksheet) : wordPrompt(worksheet)}</Text></View>
      {!story && <View style={styles.tileBank}>{tiles.map((tile, index) => <Pressable key={`${tile}-${index}`} accessibilityRole="button" accessibilityLabel={`${tile} 글자 넣기`} disabled={disabled}
        onPress={() => updateAnswer(`${answer}${tile}`)} style={({ pressed }) => [styles.tile, disabled && styles.disabled, pressed && styles.pressed]}><Text style={styles.tileText}>{tile}</Text></Pressable>)}</View>}
      <TextInput accessibilityLabel={`${worksheet.title} 답 입력`} value={answer} onChangeText={updateAnswer} editable={!disabled} multiline={story} maxLength={story ? 300 : 60}
        placeholder={story ? '편하게 적어보세요.' : '여기에 낱말을 적어보세요.'} placeholderTextColor={colors.placeholder} style={[styles.textInput, story && styles.storyInput]} />
      {!story && <Pressable accessibilityRole="button" accessibilityLabel="답 모두 지우기" disabled={disabled || !answer} onPress={() => updateAnswer('')} style={({ pressed }) => [styles.smallReset, (!answer || disabled) && styles.disabled, pressed && styles.pressed]}><Text style={styles.smallResetText}>답 지우기</Text></Pressable>}
    </View>;
  }

  if (interaction === 'sudoku') {
    const blankIndexes = sudoku.map((value, index) => value ? -1 : index).filter(index => index >= 0);
    const selectedCell = selected ? Number(selected) : -1;
    function setCell(value: string) {
      if (disabled || selectedCell < 0) return;
      const next = [...sudoku]; next[selectedCell] = value; setSudoku(next);
      onResponseChange(next.join(''));
    }
    return <View style={styles.activityCard}>
      <Text style={styles.eyebrow}>같은 모양이 겹치지 않게 채워보세요</Text>
      <Text style={styles.help}>빈 칸을 먼저 누르고 아래 모양을 골라주세요.</Text>
      <View style={styles.sudoku}>{sudoku.map((value, index) => <Pressable key={index} accessibilityRole="button" accessibilityLabel={`${Math.floor(index / 4) + 1}행 ${index % 4 + 1}열 ${value || '빈 칸'}`} disabled={disabled || !!value}
        onPress={() => !value && select(String(index))} style={({ pressed }) => [styles.sudokuCell, value && styles.givenCell, selectedCell === index && styles.activeCell, pressed && styles.pressed]}><Text style={[styles.sudokuSymbol, { color: markerColors[index % markerColors.length] }]}>{value || '?'}</Text></Pressable>)}</View>
      <View style={styles.symbolChoices}>{symbols.map((symbol, index) => <Pressable key={symbol} accessibilityRole="button" accessibilityLabel={`${symbol} 모양 넣기`} disabled={disabled || selectedCell < 0}
        onPress={() => setCell(symbol)} style={({ pressed }) => [styles.symbolChoice, { borderColor: markerColors[index] }, (disabled || selectedCell < 0) && styles.disabled, pressed && styles.pressed]}><Text style={[styles.symbolChoiceText, { color: markerColors[index] }]}>{symbol}</Text></Pressable>)}</View>
      {!blankIndexes.length && <Text style={styles.readyText}>모든 칸을 채웠어요. 아래에서 활동을 마쳐보세요.</Text>}
    </View>;
  }

  if (interaction === 'pick') return <View style={styles.activityCard}>
    <Text style={styles.eyebrow}>정답이라고 생각하는 카드를 눌러보세요</Text>
    <Text style={styles.help}>고른 뒤에도 다른 카드를 다시 눌러 바꿀 수 있어요.</Text>
    <View style={styles.choiceGrid}>{choices.map((choice, index) => <Pressable key={choice} accessibilityRole="button" accessibilityLabel={choice} accessibilityState={{ selected: selected === choice }} disabled={disabled}
      onPress={() => select(choice)} style={({ pressed }) => [styles.choiceCard, selected === choice && styles.choiceSelected, disabled && styles.disabled, pressed && styles.pressed]}>
      <View style={[styles.choiceSymbol, { backgroundColor: `${markerColors[index]}26` }]}><Text style={[styles.choiceSymbolText, { color: markerColors[index] }]}>{symbols[index]}</Text></View><Text style={styles.choiceLabel}>{choice}</Text>
    </Pressable>)}</View>
    {!!selected && <Text style={styles.readyText}>“{selected}”을 골랐어요.</Text>}
  </View>;

  const guide = drawingGuide;
  const colorMode = interaction === 'color';
  return <View style={[styles.activityCard, styles.drawingActivityCard]}>
    <Text style={styles.eyebrow}>{guide === 'maze' ? '길을 따라 도착점까지 가보세요' : guide === 'clock' ? '시계 위에 바늘을 직접 그려보세요' : colorMode ? '색을 고르고 도형을 표시해보세요' : '손가락으로 직접 그려보세요'}</Text>
    <Text style={styles.help}>{guide === 'connect' ? '같은 모양끼리 이어주세요. 선이 다른 모양 위로 지나가지 않게 천천히 그려보세요.' : worksheet.instruction}</Text>
    {colorMode && <View style={styles.palette}>{markerColors.map(color => <Pressable key={color} accessibilityRole="button" accessibilityLabel="그리기 색 선택" accessibilityState={{ selected: ink === color }} disabled={disabled}
      onPress={() => setInk(color)} style={({ pressed }) => [styles.swatch, { backgroundColor: color }, ink === color && styles.swatchActive, disabled && styles.disabled, pressed && styles.pressed]} />)}</View>}
    <WorksheetDrawingBoard key={worksheet.id} width={boardWidth} height={boardHeight} guide={<DrawingGuide type={guide} width={boardWidth} height={boardHeight} seed={seedOf(worksheet)} />}
      accessibilityLabel={`${worksheet.title} 활동판. 손가락이나 마우스로 직접 표시하세요.`} strokeColor={ink} disabled={disabled} onChanged={marked => onResponseChange(marked ? '직접 표시함' : '')} />
  </View>;
}

export function worksheetActivityLabel(worksheet: Worksheet) {
  if (worksheet.sourceNumber === '46') return '글자 길 찾기';
  if (worksheet.sourceNumber === '82') return '선으로 잇기';
  const interaction = worksheetInteraction(worksheet);
  const labels = { finger: '손가락 운동하기', draw: '손으로 그리기', pick: '답 고르기', color: '색 고르기', sudoku: '칸 채우기', word: '낱말 만들기', story: '이야기 적기', number: '보기에서 고르기' };
  return labels[interaction];
}

export function worksheetDomainLabel(worksheet: Worksheet) {
  return activityLabel(worksheet);
}

const baseStyles = StyleSheet.create({
  activityCard: { padding: 18, borderRadius: 24, borderWidth: 1, borderColor: '#E7D8AA', backgroundColor: '#FFF8E7' },
  drawingActivityCard: { paddingHorizontal: 8 },
  eyebrow: { fontFamily: fonts.bold, fontSize: 27, lineHeight: 40, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 4, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  fingerGuide: { marginTop: 16, padding: 14, borderRadius: 20, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fingerPose: { flex: 1, alignItems: 'center' },
  fingerStep: { width: 24, height: 24, borderRadius: 12, overflow: 'hidden', backgroundColor: '#F6D46A', textAlign: 'center', fontFamily: fonts.bold, fontSize: 15, lineHeight: 24, color: '#705B2D', includeFontPadding: false },
  fingerLabel: { marginTop: 4, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  fingerArrow: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 26, color: '#A19678', includeFontPadding: false },
  fingerProgress: { marginTop: 14, padding: 14, borderRadius: 18, backgroundColor: '#F0F4EB' },
  fingerProgressWords: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  fingerProgressNumber: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 29, color: colors.ink, includeFontPadding: false },
  fingerProgressText: { flex: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.body, textAlign: 'right', includeFontPadding: false },
  progressTrack: { height: 11, marginTop: 8, overflow: 'hidden', borderRadius: 8, backgroundColor: '#DCE2D0' },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: '#E7BB55' },
  fingerButton: { minHeight: 56, marginTop: 14, borderRadius: 18, backgroundColor: '#FFD66B', alignItems: 'center', justifyContent: 'center' },
  fingerButtonText: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#65512A', includeFontPadding: false },
  mathRow: { minHeight: 98, marginTop: 18, paddingHorizontal: 16, borderRadius: 18, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  mathNumber: { fontFamily: fonts.bold, fontSize: 41, lineHeight: 52, color: '#506649', includeFontPadding: false },
  mathSign: { fontFamily: fonts.bold, fontSize: 35, lineHeight: 48, color: '#8F7141', includeFontPadding: false },
  mathAnswer: { minWidth: 58, borderBottomWidth: 3, borderBottomColor: '#E2BE63', fontFamily: fonts.bold, fontSize: 40, lineHeight: 52, color: '#C96B50', textAlign: 'center', includeFontPadding: false },
  keypad: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 16 },
  key: { width: '22%', minHeight: 56, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3D9BF', justifyContent: 'center', alignItems: 'center' },
  eraseKey: { backgroundColor: '#F3EEE0' },
  keyText: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 31, color: colors.ink, includeFontPadding: false },
  clueCard: { marginTop: 16, padding: 16, borderRadius: 18, backgroundColor: '#EDF3E7' },
  storyClue: { backgroundColor: '#FCE9C5' },
  clueLabel: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: '#6A765A', includeFontPadding: false },
  clueText: { marginTop: 4, fontFamily: fonts.medium, fontSize: 24, lineHeight: 36, color: colors.ink, includeFontPadding: false },
  tileBank: { marginTop: 15, flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  tile: { width: 56, minHeight: 56, borderRadius: 16, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D7C891', alignItems: 'center', justifyContent: 'center' },
  tileText: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 30, color: '#5C6E50', includeFontPadding: false },
  textInput: { minHeight: 64, marginTop: 16, paddingHorizontal: 16, paddingVertical: 12, borderWidth: 2, borderColor: '#B8C7A1', borderRadius: 16, backgroundColor: '#FFFFFF', fontFamily: fonts.medium, fontSize: 22, lineHeight: 32, color: colors.ink, includeFontPadding: false },
  storyInput: { minHeight: 152, textAlignVertical: 'top' },
  smallReset: { alignSelf: 'flex-end', minHeight: 40, marginTop: 8, paddingHorizontal: 12, justifyContent: 'center' },
  smallResetText: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 25, color: '#6F765F', includeFontPadding: false },
  sudoku: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 16, overflow: 'hidden', borderRadius: 17, borderWidth: 2, borderColor: '#C7D0B0', backgroundColor: '#FFFFFF' },
  sudokuCell: { width: '25%', aspectRatio: 1, borderWidth: 0.75, borderColor: '#D6DDC4', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFDF7' },
  givenCell: { backgroundColor: '#EEF2E5' },
  activeCell: { backgroundColor: '#FFE9A9', borderWidth: 2, borderColor: '#E7B750' },
  sudokuSymbol: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 39, includeFontPadding: false },
  symbolChoices: { marginTop: 14, flexDirection: 'row', gap: 8 },
  symbolChoice: { flex: 1, minHeight: 52, borderRadius: 15, borderWidth: 2, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  symbolChoiceText: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 33, includeFontPadding: false },
  choiceGrid: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  choiceCard: { width: '47%', minHeight: 132, padding: 12, borderRadius: 18, borderWidth: 2, borderColor: '#E3D9BF', backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  choiceSelected: { borderColor: '#E5B851', backgroundColor: '#FFF2C7' },
  choiceSymbol: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  choiceSymbolText: { fontFamily: fonts.bold, fontSize: 29, lineHeight: 35, includeFontPadding: false },
  choiceLabel: { marginTop: 8, fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, textAlign: 'center', color: colors.ink, includeFontPadding: false },
  palette: { marginTop: 14, marginBottom: 12, flexDirection: 'row', gap: 12 },
  swatch: { width: 42, height: 42, borderRadius: 21, borderWidth: 3, borderColor: '#FFFFFF' },
  swatchActive: { borderColor: '#665A41', transform: [{ scale: 1.1 }] },
  readyText: { marginTop: 14, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: '#58754D', includeFontPadding: false },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.72 },
});

const tabletStyles = {
  key: { minHeight: 66 },
  tile: { width: 64, minHeight: 64 },
  textInput: { minHeight: 74 },
  choiceCard: { minHeight: 154 },
  choiceSymbol: { height: 64, width: 64, borderRadius: 32 },
  swatch: { height: 52, width: 52, borderRadius: 26 },
  symbolChoice: { minHeight: 62 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
