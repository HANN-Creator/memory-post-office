import { useQuestionMistake } from './QuestionOutcomeContext';
import { useCallback, useEffect, useState } from 'react';
import { Image, Keyboard, Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Circle, G, Line as SvgLine, Path, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { fitActivityBoard, koreanWordWrap, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { fonts } from '../theme';
import { attentionFruitLabels } from '../data/attentionFruit';
import { drawingFeedback } from '../data/practiceDrawing';
import { worksheetFor } from '../data/worksheetCatalog';
import { scramble, type GostopBreakdown, type LanguageGroup, type Line, type Match, type Pick, type Point, type PracticePart, type Sudoku, type Tile } from '../data/practiceRounds';
import { playSound } from '../features/sound/sounds';
import { AttentionFruitIcon } from './Attention39FruitCount';
import { AdditionWorksheet } from './AdditionWorksheet';
import { Attention24Matching } from './Attention24Matching';
import { AttentionAppleMatching } from './AttentionAppleMatching';
import { Attention39FruitCount } from './Attention39FruitCount';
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
import { NumberWorksheetPractice } from './NumberWorksheetPractice';
import { NumericAnswerChoices } from './NumericAnswerChoices';
import { ColorWheelPractice } from './PracticePictureBoards';
import { RecallChoiceBoard, RecallYutBoard } from './RecallPracticeBoard';
import { RecallGlyph, RecallIllustration } from './RecallIllustrations';
import type { PracticeLevel } from '../data/practiceSequence';
import { WorksheetNoSign } from './WorksheetNoSign';
import { WorksheetAtlasPiece } from './WorksheetAtlasPiece';
import { countryHintGlyphs, worksheetAtlases } from '../data/worksheetAtlases';
import { WeatherPracticeBoard } from './WeatherPracticeBoard';
import { FlowerShadowPracticeBoard } from './FlowerShadowPracticeBoard';
import { GostopBoard } from './GostopBoard';
import { ShapeConnectPracticeBoard } from './ShapeConnectPracticeBoard';
import { RpsHandImage } from './RpsHandImage';
import { WorksheetDrawingBoard } from './WorksheetDrawingBoard';
import { SourceWorksheetActivity } from './SourceWorksheetActivity';
import { WordChoiceBoard } from './WordChoiceBoard';
import { QuestionDetailContext } from './QuestionAudio';
import { WorksheetActivity } from './WorksheetActivity';
import { traceDots } from '../data/spatialPractice';
import { WorksheetPipePuzzle } from './WorksheetPipePuzzle';
import { FoodPlate, GardenPicture } from './ExecutionWorksheetArt';

type BoardProps = {
  part: PracticePart; source?: string; onCorrect: () => void;
  disabled?: boolean; showAnswer?: boolean; seed: number; cardWidth?: number; inputLabel?: string; level?: PracticeLevel;
};

const hwatuAtlas = require('../../assets/images/attention-gostop/hwatu-atlas.png');
const hwatuSource = 'https://commons.wikimedia.org/wiki/File:Hwatu_overview.svg';

function PhoneFlag({ symbol }: { symbol: string }) {
  const flag = [...symbol].map(letter => String.fromCharCode((letter.codePointAt(0) ?? 0)-127397)).join('');
  const horizontal: Record<string,string[]> = { IN:['#EF812A','#FFF','#228C46'], NL:['#AE2430','#FFF','#20488A'] };
  const vertical: Record<string,string[]> = { FR:['#153D85','#FFF','#CC3045'], IT:['#278859','#FFF','#C93545'] };
  const strips = vertical[flag] ?? horizontal[flag];
  return <Svg width={52} height={35} viewBox="0 0 60 40" aria-hidden>
    <Rect width={60} height={40} rx={1} fill={['GB','AU'].includes(flag)?'#214279':['CN','US'].includes(flag)?'#C63732':flag==='BR'?'#237544':'#FFF'} />
    {strips?.map((color,i)=><Rect key={color} x={vertical[flag]?i*20:0} y={horizontal[flag]?i*40/3:0} width={vertical[flag]?20:60} height={horizontal[flag]?40/3:40} fill={color} />)}
    {flag==='JP' && <Circle cx={30} cy={20} r={11} fill="#B92844" />}
    {flag==='KR' && <>
      <Circle cx={30} cy={20} r={9} fill="#BC3450" /><Path d="M21 20Q25.5 13 30 20Q34.5 27 39 20A9 9 0 0 1 21 20Z" fill="#275C9D" />
      {[[13,10,-40],[47,10,40],[13,30,40],[47,30,-40]].map(([x,y,r],n)=>
        <G key={n} transform={`translate(${x} ${y}) rotate(${r})`}>{[-3,0,3].map(v=><SvgLine key={v} x1={-4} x2={4} y1={v} y2={v} stroke="#232928" strokeWidth={1.5}/>)}</G>)}
    </>}
    {flag==='CN' && <SvgText x={6} y={15} fill="#FFD45C" fontSize={15}>★</SvgText>}
    {flag==='BR' && <><Path d="M6 20L30 5L54 20L30 35Z" fill="#F6D34E" /><Circle cx={30} cy={20} r={8} fill="#224995"/><Path d="M23 18L37 22" stroke="white" strokeWidth={2}/></>}
    {flag==='IN' && <Circle cx={30} cy={20} r={4.5} stroke="#204485" fill="none" strokeWidth={1.5} />}
    {flag==='EG' && <><Rect width={60} height={13.33} fill="#C73838"/><Rect y={26.66} width={60} height={13.34} fill="#252423"/><SvgText x={26} y={24} fill="#956816" fontSize={10}>◆</SvgText></>}
    {flag==='CA' && <><Rect width={14} height={40} fill="#CF3039"/><Rect x={46} width={14} height={40} fill="#CF3039"/><Path d="M30 6l3 8 4-3-1 7 6-2-3 7-6 3 1 5h-9l1-5-6-3-3-7 6 2-1-7 4 3z" fill="#CE333D"/></>}
    {flag==='US' && <>{Array.from({length:6},(_,i)=><Rect key={i} y={i*40/6+3} width={60} height={3.2} fill="#FFF" />)}<Rect width={26} height={21} fill="#294376"/><SvgText x={4} y={15} fill="white" fontSize={12}>★★</SvgText></>}
    {['GB','AU'].includes(flag) && <G scale={flag==='AU'?.55:1}>
      <Path d="M0 0l60 40M60 0L0 40" stroke="white" strokeWidth={7}/><Path d="M0 0l60 40M60 0L0 40" stroke="#C32F45" strokeWidth={2.3}/>
      <Path d="M30 0v40M0 20h60" stroke="white" strokeWidth={11}/><Path d="M30 0v40M0 20h60" stroke="#C32F45" strokeWidth={6}/>
    </G>}
    {flag==='AU' && <SvgText x={38} y={30} fill="white" fontSize={14}>✦</SvgText>}
    {flag === 'LR' && <>
      {Array.from({ length: 11 }, (_, i) => <Rect key={i} y={i * 40 / 11} width={60} height={40 / 11} fill={i % 2 ? '#FFF' : '#BF2944'} />)}
      <Rect width={18} height={200 / 11} fill="#24457F" />
      <SvgText x={9} y={13} fill="#FFF" textAnchor="middle" fontSize={12}>★</SvgText>
    </>}
    {flag === 'JM' && <>
      <Rect width={60} height={40} fill="#1B8D4C" />
      <Path d="M0 0L30 20L0 40ZM60 0L30 20L60 40Z" fill="#242725" />
      <Path d="M0 0L60 40M60 0L0 40" stroke="#F6CF40" strokeWidth={6} />
    </>}
    {flag === 'NA' && <>
      <Rect width={60} height={40} fill="#237F4C" />
      <Path d="M0 0H60L0 40Z" fill="#234F95" />
      <Path d="M0 40L60 0" stroke="#FFF" strokeWidth={13} />
      <Path d="M0 40L60 0" stroke="#C73B4B" strokeWidth={9} />
      <SvgText x={13} y={16} fill="#F9D966" textAnchor="middle" fontSize={16}>☀</SvgText>
    </>}
    <Rect x={.5} y={.5} width={59} height={39} rx={1} stroke="#152E34" strokeWidth={1} fill="none" />
  </Svg>;
}

function ClockFace({ paths = [], size = 245 }: { paths?: Point[][]; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 230 230" aria-hidden>
    <Circle cx={115} cy={115} r={110} fill="#FFFCF2" stroke="#296249" strokeWidth={4}/>
    {Array.from({length:12},(_,i)=>{
      const a=(i+1)*Math.PI/6;
      return <SvgText key={i} x={115+89*Math.sin(a)} y={121-89*Math.cos(a)} textAnchor="middle" fontSize={19} fill="#193B2A" fontWeight="bold">{i+1}</SvgText>;
    })}
    {paths.map(([a,b],i)=><SvgLine key={i} x1={a[0]*230} y1={a[1]*230} x2={b[0]*230} y2={b[1]*230} stroke={i===0?'#246248':'#235D9E'} strokeWidth={i===0?7:5} strokeLinecap="round" />)}
    <Circle cx={115} cy={115} r={5} fill="#255442" />
  </Svg>;
}
const tablet = { action: { minHeight: 68 }, panel: { padding: 18 } };
function Blocks({ tile }: { tile: Tile }) {
  const cavity=tile.symbol==='cavity';
  const points=tile.shape ?? [];
  const holes=new Set(points.map(([x,y])=>`${x},${y}`));
  const cells=cavity?Array.from({length:25},(_,i)=>[i%5,Math.floor(i/5)]):points;
  const colors = ['#8DB793', '#E8AA70', '#83ABCD', '#E2C367', '#BD9DBB'];
  return <Svg width={cavity?180:94} height={cavity?180:94} viewBox={cavity?'0 0 155 155':'0 0 124 124'} aria-hidden>
    {cells.map(([x,y])=><Rect key={`${x}-${y}`} x={x*31+1} y={y*31+1} width={29} height={29} rx={3}
      fill={cavity ? holes.has(`${x},${y}`) ? '#FFFFFF' : colors[(x + Math.floor(y / 2) * 2) % colors.length] : tile.color ?? '#43765B'}
      stroke={cavity&&holes.has(`${x},${y}`)?'#536558':'#254D44'} strokeWidth={1.5}/>)}
  </Svg>;
}
function PipeArtwork({ tile }: { tile: Tile }) {
  const [gapX, gapY] = tile.pipeGap ?? [2, 2];
  return <Svg width={224} height={224} viewBox="0 0 200 200" aria-hidden>
    <Rect width={200} height={200} rx={16} fill="#ECF3EC"/>
    <Rect x={gapX * 40} y={gapY * 40} width={40} height={40} rx={7} fill="#fff" stroke="#627C69" strokeDasharray="5 4" strokeWidth={2.5}/>
    {tile.shape?.map(([x,y,kind],i)=>{
      const cx=x*40+20,cy=y*40+20;
      if(kind===3) return <Circle key={i} cx={cx} cy={cy} r={10} fill="#C76424"/>;
      return <SvgLine key={i} x1={cx-(kind===2?20:0)} y1={cy-(kind===1?20:0)} x2={cx+(kind===2?20:0)} y2={cy+(kind===1?20:0)}
        stroke="#2B726C" strokeWidth={15}/>;
    })}
  </Svg>;
}
function PipePiece({ symbol }: { symbol: string }) {
  const paths: Record<string, string> = {
    '━': 'M8 34H64', '┃': 'M36 6V62', '┏': 'M36 62V35Q36 34 37 34H64',
    '┓': 'M8 34H35Q36 34 36 35V62', '┗': 'M36 6V33Q36 34 37 34H64',
    '┛': 'M8 34H35Q36 34 36 33V6',
    '╋': 'M8 34H64 M36 6V62', '┳': 'M8 34H64 M36 34V62', '┻': 'M8 34H64 M36 34V6',
    '┣': 'M36 6V62 M36 34H64', '┫': 'M36 6V62 M36 34H8',
  };
  return <Svg width={62} height={62} viewBox="0 0 72 68" accessible={false}>
    <Path d={paths[symbol]} fill="none" stroke="#214B48" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
    <Path d={paths[symbol]} fill="none" stroke="#57A094" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>;
}
function Tokens({ tile, showText = true, showHandColor = false, handSize = 64, fruitSize = 55, cropBorder = false }: {
  tile: Tile; showText?: boolean; showHandColor?: boolean; handSize?: number; fruitSize?: number; cropBorder?: boolean;
}) {
  const styles = useResponsiveTextStyles(sheet, tablet);
  if(tile.symbol==='piece'||tile.symbol==='cavity') return <Blocks tile={tile}/>;
  if (tile.symbol === 'pipe-board') return tile.pipeWorksheetPanel === undefined
    ? <PipeArtwork tile={tile} /> : <WorksheetPipePuzzle focus={tile.pipeWorksheetPanel} width={248} />;
  if (tile.symbol && '━┃┏┓┗┛╋┳┻┣┫'.includes(tile.symbol)) return <PipePiece symbol={tile.symbol} />;
  if (tile.symbol === 'fish-left' || tile.symbol === 'fish-right') {
    const profile = tile.shape?.[0]?.[0] ?? 0;
    const height = [12, 18, 23, 13, 20, 17][profile];
    return <View style={styles.tokens}>
      <Svg width={73} height={56} viewBox="0 0 60 50" aria-hidden>
        <G transform={tile.symbol === 'fish-right' ? 'translate(60 0) scale(-1 1)' : undefined}>
          <Path d={`M5 25 Q21 ${25 - height} 43 20 L56 12 Q${49 + profile} 25 56 38 L43 30 Q21 ${25 + height} 5 25Z`}
            fill={tile.color} stroke="#2B4545" strokeWidth={1.5} />
          {profile % 2 === 0 && <Path d="M31 16Q26 9 22 11L24 18M27 28l5 5l4-6" fill="none" stroke="#FAF1D6" strokeWidth={2} />}
          <Circle cx={14} cy={24} r={2.5} fill="white" />
          <Circle cx={13.5} cy={24} r={1.1} fill="#21362B" />
        </G>
      </Svg>
      {showText && <Text style={styles.tileText}>{tile.text}</Text>}
    </View>;
  }
  if (tile.text === 'clock' && tile.shape) {
    const points = tile.shape as unknown as Point[];
    return <ClockFace paths={[points.slice(0,2),points.slice(2,4)]} />;
  }
  const isFlag = tile.symbol && /^[\u{1F1E6}-\u{1F1FF}]{2}$/u.test(tile.symbol);
  const art = tile.illustration;
  return <View style={styles.tokens}>
    {art?.kind === 'hand' && <View aria-hidden><RpsHandImage hand={art.hand} size={handSize} tintColor={showHandColor ? tile.color : undefined} /></View>}
    {art?.kind === 'atlas' && <WorksheetAtlasPiece atlas={worksheetAtlases[art.source]} index={art.index} label={showText ? tile.text : '제시 그림'} size={handSize} cropBorder={cropBorder} />}
    {art?.kind === 'garden-picture' && <GardenPicture index={art.index} size={handSize} />}
    {art?.kind === 'recall-object' && <RecallIllustration art={{ kind: 'object', item: art.item, variant: 1 }} size={handSize} />}
    {art?.kind === 'custom-glyph' && <RecallGlyph glyph={art.glyph} size={handSize} cropBorder={cropBorder} />}
    {art?.kind === 'food-plate' && <FoodPlate art={art.art} size={handSize} />}
    {art?.kind === 'sign' && <WorksheetNoSign kind={art.index} size={handSize} />}
    {art?.kind === 'juice' && <Svg width={handSize} height={handSize} viewBox="0 0 80 80" accessible={false}>
      <Path d="M17 18H65L59 67Q41 74 23 67Z" fill="#FFFFFF" stroke="#54665F" strokeWidth={3} />
      <Path d="M22 31H60L56 65Q41 70 26 65Z" fill={tile.color} />
      <SvgLine x1={43} y1={32} x2={52} y2={6} stroke="#54665F" strokeWidth={4} strokeLinecap="round" />
    </Svg>}
    {art?.kind === 'fruit' ? <View style={styles.symbols} aria-hidden>
      {Array.from({ length: tile.count ?? 1 }, (_, index) => <AttentionFruitIcon key={index} kind={art.fruit} size={tile.count === undefined ? fruitSize : 26} />)}
    </View> : !art && !!tile.symbol && <View style={styles.symbols} aria-hidden>
      {isFlag ? <PhoneFlag symbol={tile.symbol!} /> : Array.from({length: Math.min(tile.count ?? 1,24)},(_,i)=>
        <Text key={i} style={[styles.symbol, tile.count !== undefined && styles.smallSymbol, tile.color ? {color:tile.color} : undefined]}>{tile.symbol}</Text>)}
    </View>}
    {showText && <Text style={[styles.tileText,koreanWordWrap,!art && !tile.symbol && tile.color ? {color:tile.color}:undefined]}>{tile.text === tile.symbol ? '' : tile.text}</Text>}
  </View>;
}

function isFoodTile(tile: Tile) {
  return tile.illustration?.kind === 'food-plate' || tile.illustration?.kind === 'atlas' && tile.illustration.source === '42';
}

function Choice({ tile, selected, correct, wrong, disabled, onPress, hiddenLabel, hint, paired, cropBorder, showCheck }: {
  tile: Tile; selected?: boolean; correct?: boolean; wrong?: boolean; disabled?: boolean; onPress: () => void; hiddenLabel?: boolean; hint?: string; paired?: boolean; cropBorder?: boolean; showCheck?: boolean;
}) {
  const styles = useResponsiveTextStyles(sheet, tablet);
  const { tablet: largeScreen } = useActivityLayout();
  const food = isFoodTile(tile);
  const pictureChoice = !!hint && !!tile.illustration;
  return <Pressable accessibilityRole="button" accessibilityLabel={hint ?? tile.text}
    accessibilityState={{ selected: !!selected, disabled }} disabled={disabled} onPress={onPress}
    style={({pressed})=>[styles.action,paired && styles.pairedChoice,food && styles.foodChoice,selected && styles.selected,correct && styles.correct,wrong && styles.badChoice,pressed && styles.pressed]}>
    <Tokens tile={tile} showText={!hiddenLabel} showHandColor={correct} cropBorder={cropBorder} handSize={food ? 115 : pictureChoice ? largeScreen ? 102 : 80 : 64}
      fruitSize={pictureChoice ? largeScreen ? 85 : 68 : undefined} />
    {showCheck && correct && <View style={styles.answerCheck} aria-hidden><Text style={styles.answerCheckText}>✓</Text></View>}
  </Pressable>;
}

function Result({ status, draw = false, wrongMessage, correctMessage }: {
  status: 'correct' | 'wrong' | 'partial' | null; draw?: boolean; wrongMessage?: string; correctMessage?: string;
}) {
  const styles = useResponsiveTextStyles(sheet, tablet);
  if (!status) return null;
  return <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.notice,status==='wrong' && styles.wrong]}>
    {status==='correct'?(correctMessage ?? '정답입니다! 🎉'):status==='partial'?'좋아요. 나머지 선도 그어보세요.':wrongMessage ?? (draw?'선을 다시 살펴보고 그려보세요.':'다시 한 번 살펴보고 골라보세요.')}
  </Text>;
}

function HwatuPracticeGroup({ title, cards }: { title: string; cards: readonly number[] }) {
  const styles = useResponsiveTextStyles(sheet, tablet);
  const { contentWidth } = useActivityLayout();
  const rowSize = 5;
  const cardWidth = fitActivityBoard((contentWidth - 38 - 8 * (rowSize - 1)) / rowSize, 84);
  const cardHeight = Math.round(cardWidth * 260 / 160);
  return <View style={styles.panel} accessibilityLabel={title}>
    <Text style={styles.hwatuHeading}>{title}</Text>
    <View style={styles.hwatuRows} aria-hidden>
      {Array.from({ length: Math.ceil(cards.length / rowSize) }, (_, row) =>
        <View key={row} style={styles.hwatuRow}>
          {cards.slice(row * rowSize, (row + 1) * rowSize).map(card =>
            <View key={card} style={[styles.hwatuCard, { width: cardWidth, height: cardHeight }]}>
              <Image source={hwatuAtlas} resizeMode="stretch" fadeDuration={0} accessible={false}
                style={{ position: 'absolute', width: 12 * cardWidth, height: 4 * cardHeight,
                  left: -(card % 12) * cardWidth, top: -Math.floor(card / 12) * cardHeight }} />
            </View>)}
        </View>)}
    </View>
  </View>;
}

function GostopBreakdownBoard({ part, disabled, onCorrect }: { part: GostopBreakdown; disabled?: boolean; onCorrect: () => void }) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet, tablet);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [wrong, setWrong] = useState<number | null>(null);
  return <View style={styles.stack}>
    {part.groups.map((group, index) => <View key={group.label} style={styles.panel}>
      <HwatuPracticeGroup title={`${group.label} ${group.cards.length}장`} cards={group.cards} />
      <Text style={styles.label}>{group.label}의 점수는 몇 점일까요?</Text>
      <NumericAnswerChoices answer={group.points} seed={group.cards.length + index * 17}
        selected={answers[index]} disabled={disabled || Number(answers[index]) === group.points}
        onChoose={value => {
          setAnswers(previous => ({ ...previous, [index]: value }));
          if (Number(value) !== group.points) reportMistake();
          setWrong(Number(value) === group.points ? null : index);
          if (Number(value) === group.points && part.groups.every((item, step) =>
            step === index || Number(answers[step]) === item.points)) onCorrect();
        }} />
      {wrong === index && <Text accessibilityLiveRegion="polite" style={styles.wrong}>오답이에요. 패의 수를 다시 세어보세요.</Text>}
    </View>)}
  </View>;
}

function ArithmeticChoiceBoard({ part, disabled, onCorrect }: { part: Extract<PracticePart, { kind: 'fruit-equations' }>; disabled?: boolean; onCorrect: () => void }) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet, tablet);
  const [selected, setSelected] = useState('');
  const equation = part.equations[0];
  const correct = Number(selected) === equation.answer;
  return <View style={styles.panel}>
    <Text style={styles.label}>{equation.text} = ?</Text>
    <NumericAnswerChoices answer={equation.answer} selected={selected} disabled={disabled || correct}
      onChoose={value => {
        setSelected(value);
        if (Number(value) === equation.answer) onCorrect();
        else reportMistake();
      }} />
    {!!selected && <Result status={correct ? 'correct' : 'wrong'} />}
  </View>;
}

function Picking({ part, onCorrect, disabled, cardWidth, showAnswer = false }: { part: Pick; onCorrect: () => void; disabled?: boolean; cardWidth?: number; showAnswer?: boolean }) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet, tablet);
  const solvedIndex = showAnswer ? part.options.findIndex(tile => tile.text === part.answer || part.kind === 'memory' && tile.symbol === part.answer) : -1;
  const [hidden,setHidden]=useState(showAnswer && part.kind === 'memory');
  const [status,setStatus]=useState<'correct'|'wrong'|null>(showAnswer ? 'correct' : null);
  const [marked,setMarked]=useState<number[]>(showAnswer && part.kind === 'difference' ? part.positions ?? []
    : showAnswer && part.kind === 'colors' ? part.display?.map((_, index) => index) ?? [] : []);
  const [counted, setCounted] = useState<number[]>([]);
  const [answerIndex, setAnswerIndex] = useState<number | null>(solvedIndex < 0 ? null : solvedIndex);
  const [color,setColor]=useState('');
  const [wrongIndex,setWrongIndex]=useState<number|null>(null);
  const done=status==='correct';
  function finish() { setStatus('correct'); onCorrect(); }
  function choose(index: number) {
    if (done || disabled) return;
    if (part.kind==='difference' || part.kind==='colors') {
      if (marked.includes(index)) return;
      if (part.kind==='colors' && !color) { setStatus('wrong'); return; }
      const valid = part.kind==='difference' ? part.positions?.includes(index) : part.display?.[index]?.text===color;
      if (!valid) { reportMistake(); setWrongIndex(index); setStatus('wrong'); return; }
      setWrongIndex(null);
      const next=[...marked,index];
      setMarked(next);
      setStatus(null);
      if (next.length===(part.kind==='difference'?part.positions?.length:part.display?.length)) finish();
      return;
    }
    setAnswerIndex(index);
    if (part.options[index].text===part.answer || (part.kind==='memory' && part.options[index].symbol===part.answer)) finish();
    else { reportMistake(); setStatus('wrong'); }
  }
  const difference=part.kind==='difference';
  const coloring=part.kind==='colors';
  const memory=part.kind==='memory';
  const targetFruit = part.countingFruit;
  const referenceHand = part.display?.[0]?.illustration?.kind === 'hand';
  const hwatu = part.display?.[0]?.illustration?.kind === 'gostop';
  const { contentWidth, tablet: largeScreen } = useActivityLayout();
  const firstArt = part.display?.[0]?.illustration;
  const actionScene = firstArt?.kind === 'atlas' && (firstArt.source === '90' || firstArt.source === '90-scenes');
  const fishChoices = part.options[0]?.symbol?.startsWith('fish-');
  const pairedChoices = !!part.clues || !!part.syllables || actionScene || fishChoices;
  return <View style={styles.stack}>
    {part.clues?.map(([question, reply]) => <View key={question} style={[styles.panel, styles.clueCard]}>
      <Text style={[styles.clueQuestion, koreanWordWrap]}>{question}</Text>
      <Text style={[styles.clueReply, koreanWordWrap]}>{reply}</Text>
    </View>)}
    {!!part.caption && !coloring && <Text style={[styles.caption,koreanWordWrap]}>{part.caption}</Text>}
    {part.syllables && <View style={styles.syllableRow}>
      {part.syllables.map((syllable, index) => <View key={index} style={styles.syllableCard}>
        <Text style={styles.syllableLabel}>{index === 0 ? '첫 글자' : '둘째 글자'}</Text>
        <Text style={styles.syllableLetters}>{syllable}</Text>
      </View>)}
    </View>}
    {targetFruit && <View style={[styles.panel, styles.fruitPanel]}>
      <Text style={styles.label}>{attentionFruitLabels[targetFruit]} 그림을 눌러가며 세어 보세요.</Text>
      <View style={styles.tiles}>
        {part.display?.map(({ illustration, text }, index) => {
          if (illustration?.kind !== 'fruit') return null;
          const target = illustration.fruit === targetFruit;
          const marked = counted.includes(index);
          return <Pressable key={index} accessibilityRole="button" accessibilityLabel={text}
            accessibilityState={{ selected: marked, disabled: !!disabled || done }} disabled={disabled || done}
            onPress={() => setCounted(current => current.includes(index) ? current.filter(item => item !== index) : [...current, index])}
            style={[styles.fruitTile, target && styles.targetFruit, marked && styles.countedFruit]}>
            <AttentionFruitIcon kind={illustration.fruit} size={46} />
            {marked && <Text style={styles.fruitCheck} aria-hidden>✓</Text>}
          </Pressable>;
        })}
      </View>
    </View>}
    {part.fullGostopBoard && <View style={[styles.panel, styles.fullGostopBoard]} accessible accessibilityRole="image"
      accessibilityLabel="고스톱 판. 위에는 바닥 패와 뒤집힌 더미, 아래에는 영희가 모은 광 패 5장, 고도리 3장, 피 패 10장이 있어요.">
      <GostopBoard width={fitActivityBoard(cardWidth ?? contentWidth, largeScreen ? 620 : 460, 26)} />
    </View>}
    {hwatu && !part.fullGostopBoard && part.display?.map(({ illustration, text }) => illustration?.kind === 'gostop'
      ? <HwatuPracticeGroup key={text} title={(part.hwatuHints === 3 || part.hwatuHints === 2 && text.startsWith('피 패'))
        ? text.split(' · ')[0] : text} cards={illustration.cards} /> : null)}
    {!hwatu && !targetFruit && part.display && !(memory && hidden) && <View style={[styles.panel, referenceHand && styles.handPanel]}>
      {memory && <Text style={styles.caption}>{part.display.length}개의 그림을 먼저 기억해 보세요.</Text>}
      {difference && <Text style={styles.label}>보기 그림</Text>}
      <View style={styles.tiles}>
        {part.display.map((tile,i)=><View key={i} style={[styles.displayTile, tile.count !== undefined && styles.countTile]}>
          <Tokens tile={tile} cropBorder={memory} showText={!difference && !coloring && !memory && tile.text!=='제시 그림' && tile.text!=='제시 국기'}
            showHandColor={referenceHand} handSize={actionScene ? fitActivityBoard(cardWidth ?? contentWidth, largeScreen ? 300 : 240, 44) : 122} />
          {tile.count!==undefined && !tile.text.endsWith('점') && <Text style={styles.label}>{tile.count}</Text>}
        </View>)}
      </View>
    </View>}
    {memory && !hidden ? <Choice tile={{text:'그림 가리기'}} onPress={()=>setHidden(true)} /> :
      coloring ? <>
        <View style={styles.options}>{part.options.map(tile=><Choice key={tile.text} tile={tile} selected={color===tile.text}
          onPress={()=>{if(!done){setColor(tile.text);setStatus(null);}}} />)}</View>
        <Text style={styles.label}>색칠할 칸을 누르세요</Text>
        <View style={styles.options}>{part.display?.map((tile,i)=><Pressable key={i} accessibilityRole="button" accessibilityLabel={`${i+1}번째 칸`}
          onPress={()=>choose(i)} style={[styles.paintCell,marked.includes(i) && {backgroundColor:tile.color},wrongIndex===i && styles.badCell]}>
          </Pressable>)}</View>
      </> : <View accessibilityLabel={pairedChoices ? '정답 보기' : undefined} style={styles.options}>{part.options.map((tile,i)=><Choice key={i} tile={tile} paired={pairedChoices} cropBorder={memory} hiddenLabel={difference||memory||!fishChoices&&!!tile.shape||!!tile.symbol&&/^[\u{1F1E6}-\u{1F1FF}]{2}$/u.test(tile.symbol)}
        hint={memory ? `${i+1}번 그림` : undefined} selected={answerIndex === i || marked.includes(i)}
        correct={marked.includes(i) || (done && answerIndex === i)} wrong={(status === 'wrong' && answerIndex === i) || wrongIndex === i}
        showCheck={showAnswer} disabled={disabled || done || marked.includes(i)}
        onPress={()=>choose(i)} />)}</View>}
    {!showAnswer && <Result status={status} correctMessage={part.correctDetail} wrongMessage={actionScene ? '오답이에요. 그림의 행동을 다시 살펴보세요.'
      : part.syllables ? '오답이에요. 자음과 모음을 다시 살펴보세요.'
      : part.clues ? '오답이에요. 단서를 다시 읽고 골라보세요.' : undefined}/>}
    {hwatu && <Text accessibilityRole="link" onPress={() => { void Linking.openURL(hwatuSource).catch(() => {}); }}
      style={styles.hwatuCredit}>화투패 그림 · Marcus Richert, Louie Mantia Jr. · CC BY-SA 4.0</Text>}
  </View>;
}

const writingSources = new Set(['7', '14', '92']);
const plainAnswer = (value: string) => value.normalize('NFC').replace(/[\s.,!?·‘’'"()/]/g, '').toLowerCase();

function WrittenAnswer({ part, disabled, onCorrect, fruitCard = false, initialSound = false, cardWidth, inputLabel = '정답 입력' }: {
  part: Pick; disabled?: boolean; onCorrect: () => void; fruitCard?: boolean; initialSound?: boolean; cardWidth?: number; inputLabel?: string;
}) {
  const styles = useResponsiveTextStyles(sheet, tablet);
  const { contentWidth, tablet: largeScreen } = useActivityLayout();
  const [value, setValue] = useState('');
  const [done, setDone] = useState(false);
  const [checked, setChecked] = useState(false);
  const [usedLetters, setUsedLetters] = useState<number[]>([]);
  const answers = [part.answer, ...(part.alternatives ?? [])].map(plainAnswer);
  const normalized = plainAnswer(value);
  const composingLetter = (fruitCard || initialSound) && !checked && /^[ㄱ-ㅎㅏ-ㅣ\u1100-\u11ff]$/u.test(normalized.at(-1) ?? '');
  const wrong = !!normalized && !done && !composingLetter && (part.letterBank ? usedLetters.length === 2 : checked || !answers.some(answer => answer.startsWith(normalized)));
  function update(text: string) {
    setValue(text);
    setChecked(false);
    if (!done && answers.includes(plainAnswer(text))) {
      setDone(true);
      if (initialSound) Keyboard.dismiss();
      onCorrect();
    }
  }
  const caption = !!part.caption && <Text style={[styles.caption, koreanWordWrap, initialSound && styles.initialSoundCaption]}>{part.caption}</Text>;
  const pictureFirst = fruitCard || initialSound;
  return <View style={styles.stack}>
    {!pictureFirst && caption}
    {!!part.display?.length && <View style={styles.panel}>
      <View style={styles.tiles}>{part.display.map((tile, index) => <View key={index} style={styles.displayTile}>
        <Tokens tile={tile} showText={tile.text !== '제시 그림' && tile.text !== '제시 국기'}
          handSize={initialSound ? fitActivityBoard(cardWidth ?? contentWidth, largeScreen ? 230 : 174, 44) : 140} fruitSize={fruitCard ? 140 : undefined} />
      </View>)}</View>
    </View>}
    {pictureFirst && caption}
    {part.letterBank ? <>
      <Text accessibilityLiveRegion="polite" style={[styles.caption, done && styles.writeCorrect]}>{value || '□  □'}</Text>
      <View style={styles.options}>{part.letterBank.map((letter, index) => <Choice key={index} tile={{ text: letter }}
        selected={usedLetters.includes(index)} disabled={disabled || done || usedLetters.includes(index)}
        onPress={() => {
          const restart = usedLetters.length === 2;
          setUsedLetters(restart ? [index] : [...usedLetters, index]);
          update((restart ? '' : value) + letter);
        }} />)}</View>
      {!!usedLetters.length && !done && <Choice tile={{ text: '고른 글자 지우기' }} disabled={disabled} onPress={() => { setUsedLetters([]); update(''); }} />}
    </> : <TextInput accessibilityLabel={inputLabel} value={value} onChangeText={update} onBlur={() => setChecked(true)} onSubmitEditing={() => setChecked(true)}
      editable={!disabled && !done} autoCorrect={false} placeholder="여기에 답을 적어보세요" placeholderTextColor="#8A9285"
      style={[styles.writeInput, done && styles.writeCorrect, wrong && styles.badChoice]} />}
    {(done || wrong) && <Text accessibilityLiveRegion="polite" style={[styles.notice, wrong && styles.wrong]}>
      {done ? '정답이에요!' : '아직 맞지 않아요. 다시 생각해 보세요.'}
    </Text>}
  </View>;
}

function InitialSoundWritingBoard({ part, disabled, onCorrect }: { part: Pick; disabled?: boolean; onCorrect: () => void }) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet, tablet);
  const { contentWidth } = useActivityLayout();
  const [drawn, setDrawn] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);
  const width = fitActivityBoard(contentWidth, 430, 20);
  return <View style={styles.stack}>
    {!!part.display?.length && <View style={styles.panel}><View style={styles.tiles}>{part.display.map((tile, index) =>
      <Tokens key={index} tile={tile} showText={false} handSize={180} />)}</View></View>}
    {!!part.caption && <Text style={[styles.caption, styles.initialSoundCaption]}>{part.caption}</Text>}
    <Text style={styles.label}>손가락으로 낱말을 써 보세요.</Text>
    <WorksheetDrawingBoard width={width} height={190} guide={null} accessibilityLabel="낱말을 손으로 쓰는 칸"
      disabled={disabled || finished} onChanged={setDrawn} />
    {drawn && !revealed && <Choice tile={{ text: '정답 확인하기' }} disabled={disabled} onPress={() => setRevealed(true)} />}
    {revealed && <View style={styles.panel}>
      <Text style={styles.label}>정답: {part.answer}</Text>
      {!finished && <Choice tile={{ text: '다르게 썼어요' }} disabled={disabled} onPress={() => { reportMistake(); setRevealed(false); }} />}
      <Choice tile={{ text: finished ? '잘했어요!' : '맞게 썼어요' }} disabled={disabled || finished} onPress={() => {
        setFinished(true);
        onCorrect();
      }} />
    </View>}
  </View>;
}

function Matching({ part, onCorrect, seed, disabled }: { part: Match; onCorrect: () => void; seed: number; disabled?: boolean }) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet, tablet);
  const right=scramble(part.pairs.map((_,i)=>i),seed);
  const [selected,setSelected]=useState<number|null>(null);
  const [linked,setLinked]=useState<number[]>([]);
  const [status,setStatus]=useState<'correct'|'wrong'|null>(null);
  function match(i:number) {
    if (disabled||linked.includes(i)||selected===null) return;
    if (selected!==i) {reportMistake();setStatus('wrong');return;}
    const next=[...linked,i];
    setLinked(next);setSelected(null);setStatus(null);
    if(next.length===part.pairs.length){setStatus('correct');onCorrect();}
  }
  return <View style={styles.stack}>
    <View style={styles.columns}>
      <View style={styles.column}>{part.pairs.map(([tile],i)=><Choice key={i} tile={tile} hiddenLabel={!!tile.symbol && /^[\u{1F1E6}-\u{1F1FF}]{2}$/u.test(tile.symbol)}
        selected={selected===i} correct={linked.includes(i)} onPress={()=>{if(!disabled&&!linked.includes(i)){setSelected(i);setStatus(null);}}} />)}</View>
      <View style={styles.column}>{right.map(i=><Choice key={i} tile={part.pairs[i][1]}
        hiddenLabel={!!part.pairs[i][1].symbol && /^[\u{1F1E6}-\u{1F1FF}]{2}$/u.test(part.pairs[i][1].symbol!)} correct={linked.includes(i)} onPress={()=>match(i)} />)}</View>
    </View>
    <Result status={status} />
  </View>;
}

function SudokuBoard({ part, onCorrect, disabled, level }: { part: Sudoku; onCorrect: () => void; disabled?: boolean; level: PracticeLevel }) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet, tablet);
  const size = Math.sqrt(part.result.length);
  const showBoxes = part.boxes !== false;
  const [filled,setFilled]=useState<number[]>([]);
  const [selected,setSelected]=useState<number|null>(part.blanks[0]);
  const [status,setStatus]=useState<'correct'|'wrong'|null>(null);
  const isEmpty = (index: number) => part.blanks.includes(index) && !filled.includes(index);
  const namesIn = (indexes: number[]) => indexes.filter(i => !isEmpty(i)).map(i => part.symbols[part.result[i]].text).join(' · ') || '없어요';
  function put(value:number) {
    if (disabled || selected === null || filled.includes(selected)) return;
    if (part.result[selected]!==value) {reportMistake();setStatus('wrong');return;}
    const next=[...filled,selected];
    setFilled(next);
    setSelected(part.blanks.find(index => index > selected && !next.includes(index)) ?? part.blanks.find(index => !next.includes(index)) ?? null);
    setStatus('correct');
    if (next.length === part.blanks.length) onCorrect();
    else void playSound('correct');
  }
  return <View style={styles.stack}>
    <Text style={styles.label}>{filled.length} / {part.blanks.length}칸 완성</Text>
    <View style={styles.sudoku}>{part.result.map((value,i)=>{
      const empty=isEmpty(i);
      return <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${Math.floor(i/size)+1}줄 ${i%size+1}칸 ${empty ? '빈칸' : part.symbols[value].text}`}
        disabled={!empty || disabled} onPress={()=>{setSelected(i);setStatus(null);}} style={[styles.square,{width:`${100/size}%`},showBoxes&&i%size===1&&styles.dividerRight,showBoxes&&Math.floor(i/size)===1&&styles.dividerBottom,filled.includes(i) && styles.correct,selected===i&&styles.selected,selected===i && status==='wrong' && styles.badChoice]}>
        <Tokens tile={empty?{text:'빈칸',symbol:'□'}:part.symbols[value]} showText={false} handSize={42}/>
      </Pressable>;
    })}</View>
    <View style={styles.options}>{part.symbols.map((item,i)=><Choice key={i} tile={item} disabled={disabled || selected === null} onPress={()=>put(i)} />)}</View>
    <Result status={status}/>
  </View>;
}

const coordinates = (points: Point[], width: number, height: number) => points.map(([x,y])=>`${x*width},${y*height}`).join(' ');
function LineBoard({ part, onCorrect, disabled }: { part: Line; onCorrect: () => void; disabled?: boolean }) {
  const reportMistake = useQuestionMistake();
  const styles=useResponsiveTextStyles(sheet,tablet);
  const {contentWidth,tablet:large,fontScale}=useActivityLayout();
  const trace = part.kind === 'trace';
  const sideBySide = trace && contentWidth >= 660 && fontScale <= 1.3;
  const width = fitActivityBoard(sideBySide ? (contentWidth - 20) / 2 : contentWidth,
    trace ? 390 : part.kind === 'clock' ? 390 : large ? 610 : 450);
  const food = part.targets?.[0].some(isFoodTile);
  const height = part.kind === 'clock' ? width : part.targets ? Math.max(food ? (large ? 425 : 330) : (large ? 410 : 350), part.targets[0].length * (large ? 108 : 82))
    : Math.round(width * (trace && part.dotGrid?.rows === 6 ? 1.08 : .85));
  const targetSize = fitActivityBoard(width * .28, food ? (large ? 103 : 78) : (large ? 66 : 54), 8);
  const [status,setStatus]=useState<'correct'|'wrong'|'partial'|null>(null);
  const lock=disabled||status==='correct';
  const maze=part.kind==='maze', connect=part.kind==='connect';
  const targetRows = part.targets?.map((_, side) => part.paths.map(path => path[side][1]).sort((a, b) => a - b));
  const dots = part.dotGrid ? traceDots(part.dotGrid.columns, part.dotGrid.rows) : [];
  function acceptStroke(stroke: readonly { x: number; y: number }[], previous: readonly (readonly { x: number; y: number }[])[]) {
    const outcome = drawingFeedback(part, [...previous, stroke]);
    if (outcome === 'wrong') {
      reportMistake();
      setStatus('wrong');
      return false;
    }
    return outcome !== 'empty';
  }
  function strokeChange(strokes: readonly (readonly {x:number;y:number}[])[]) {
    if(lock) return;
    const outcome = drawingFeedback(part, strokes);
    setStatus(outcome==='empty'?null:outcome);
    if (outcome==='correct') onCorrect();
  }
  function guide(show:boolean, boardWidth = width, boardHeight = height) {
    if(part.kind==='clock') return <ClockFace size={width} paths={show?part.paths:[]} />;
    return <View pointerEvents="none" style={{ width: boardWidth, height: boardHeight }}>
    <Svg width={boardWidth} height={boardHeight} aria-hidden>
      {dots.map(([x, y], i) => <Circle key={i} cx={x * boardWidth} cy={y * boardHeight} r={boardWidth < 220 ? 3.5 : 5} fill="#596F62" />)}
      {part.dotGrid?.showEnds && [part.paths[0][0], part.paths[0].at(-1)!].map(([x, y], i) =>
        <Circle key={i} cx={x * boardWidth} cy={y * boardHeight} r={boardWidth < 220 ? 7 : 10}
          fill={i ? '#DD9D32' : '#4A8A67'} stroke="#23463C" strokeWidth={1.5} />)}
      {part.targets?.map((column, side) => column.map((_, row) => <Circle key={`${side}-${row}`}
        cx={width * (side ? .65 : .35)} cy={height * targetRows![side][row]} r={7}
        fill="#DDE9D3" stroke="#355D4A" strokeWidth={2} />))}
      {maze && part.paths.map((path,i)=><Polyline key={i} points={coordinates(path,width,height)} stroke="#D3E3CE" strokeWidth={width*.12} fill="none" strokeLinecap="round" strokeLinejoin="round"/>)}
      {maze && [part.paths[0][0],part.paths[0].at(-1)!].map(([x,y],i)=><Circle key={i} cx={x*width} cy={y*height} r={width*.025} fill={i?'#C46532':'#258352'} />)}
      {connect && !part.targets && part.paths[0].map(([x,y],i)=><G key={i}>
        <Circle cx={x*width} cy={y*height} r={16} fill="#FCF3D1" stroke="#35583F" strokeWidth={2} />
        <SvgText x={x*width} y={y*height+5} textAnchor="middle" fontSize={16} fill="#25543C">{i+1}</SvgText>
      </G>)}
      {show && part.paths.slice(0,maze?1:part.paths.length).map((path,i)=><Polyline key={i} points={coordinates(path,boardWidth,boardHeight)} stroke="#245B78" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round"/>)}
    </Svg>
    {part.targets?.map((column, side) => column.map((tile, index) => {
      const y = targetRows![side][index] * height;
      const cardHeight = food ? (large ? 104 : 88) : (large ? 76 : 64);
      return <View key={`${side}-${index}`} style={[styles.lineTarget, {
        left: width * (side ? .66 : .06), top: y - cardHeight / 2, width: width * .28, height: cardHeight,
      }]}>
        {tile.illustration || tile.symbol
          ? <Tokens tile={tile} showText={false} handSize={targetSize} fruitSize={targetSize} />
          : <Text style={[styles.targetLabel, koreanWordWrap]}>{tile.text}</Text>}
      </View>;
    }))}
    </View>;
  }
  const referenceWidth = sideBySide ? width : fitActivityBoard(width, 246);
  const drawing = <View style={styles.stack}>
    {trace && <Text style={styles.label}>따라 그리기</Text>}
    <WorksheetDrawingBoard width={width} height={height} guide={guide(status==='correct' && part.kind==='clock')}
      accessibilityLabel={part.prompt} disabled={lock} onStrokesChange={strokeChange}
      acceptStroke={trace || part.kind === 'clock' || !!part.targets ? acceptStroke : undefined} />
  </View>;
  return <View style={styles.stack}>
    {trace ? <View style={[styles.stack, sideBySide && styles.tracePair]}>
      <View style={styles.reference}><Text style={styles.label}>보기</Text>
        {guide(true, referenceWidth, Math.round(referenceWidth * height / width))}
      </View>
      {drawing}
    </View> : drawing}
    <Result status={status} draw />
  </View>;
}

function LanguageGroupBoard({ part, onCorrect, disabled, seed, source }: Omit<BoardProps, 'part'> & { part: LanguageGroup }) {
  const styles = useResponsiveTextStyles(sheet, tablet);
  const { contentWidth, fontScale } = useActivityLayout();
  const wide = contentWidth >= 730 && fontScale <= 1.3;
  const cardGap = 14;
  const cardWidth = (wide ? (contentWidth - cardGap) / 2 : contentWidth) - 26;
  const [solved, setSolved] = useState<number[]>([]);
  const markCorrect = useCallback((index: number) => {
    setSolved(current => current.includes(index) ? current : [...current, index]);
  }, []);
  useEffect(() => {
    if (solved.length === part.questions.length) onCorrect();
  }, [onCorrect, part.questions.length, solved.length]);

  return <QuestionDetailContext.Provider value={null}>
    <View style={styles.stack}>
      <Text style={styles.groupProgress} accessibilityLiveRegion="polite">
        두 문제 모두 풀어보세요. {solved.length}/{part.questions.length}
      </Text>
      <View style={{ gap: cardGap, flexDirection: wide ? 'row' : 'column' }}>
        {part.questions.map((question, index) => <LanguageGroupCard key={index} part={question} index={index} source={source}
          seed={seed + index} disabled={disabled} cardWidth={cardWidth} onSolve={markCorrect} />)}
      </View>
    </View>
  </QuestionDetailContext.Provider>;
}

function LanguageGroupCard({ part, index, onSolve, ...props }: Omit<BoardProps, 'onCorrect'> & {
  index: number; onSolve: (index: number) => void;
}) {
  const styles = useResponsiveTextStyles(sheet, tablet);
  const title = index === 0 ? '첫 번째 문제' : '두 번째 문제';
  const onCorrect = useCallback(() => onSolve(index), [index, onSolve]);
  return <View style={styles.languageCard}>
    <Text accessibilityRole="header" style={styles.groupProgress}>{title}</Text>
    <PracticeBoard {...props} part={part} onCorrect={onCorrect} inputLabel={`${title} 정답 입력`} />
  </View>;
}

export function PracticeBoard({ part, source, onCorrect, disabled, showAnswer, seed, cardWidth, inputLabel, level = 1 }: BoardProps) {
  const [passed,setPassed]=useState(false);
  useEffect(()=>{if(passed) {void playSound('correct');onCorrect();}},[passed,onCorrect]);
  const onPass=()=>setPassed(true);
  const handleResponse = useCallback((answer: string) => { if (answer) setPassed(true); }, []);
  const handleNativeResponse = useCallback((answer: string) => { if (answer) onCorrect(); }, [onCorrect]);
  if (part.kind === 'spatial-original') return <WorksheetActivity worksheet={worksheetFor(`worksheet-spatial-${part.source}`)!}
    disabled={disabled} onResponseChange={handleNativeResponse} />;
  if (part.kind === 'dot-tracing') return <Spatial33DotTracing routes={part.routes} disabled={disabled} onResponseChange={handleNativeResponse} />;
  if (part.kind === 'language-group') return <LanguageGroupBoard part={part} source={source} seed={seed} disabled={disabled} onCorrect={onCorrect} />;
  if (part.kind === 'wall-maze') return <Spatial18Maze puzzles={part.puzzles} disabled={disabled} onResponseChange={handleResponse} />;
  if (part.kind === 'numbered-dots') return <Spatial25Sequential puzzles={part.puzzles} disabled={disabled} onResponseChange={handleResponse} />;
  if (part.kind === 'ant-shadows') return <Spatial15Matching ants={part.ants} shadows={part.shadows} disabled={disabled} onResponseChange={handleResponse} />;
  if (part.kind === 'tree-shadows') return <Spatial27TreeShadow practiceRows={part.rows} disabled={disabled} onResponseChange={handleResponse} />;
  if (part.kind === 'word-maze') return <Language46Maze puzzle={part.puzzle} disabled={disabled} onResponseChange={handleResponse} />;
  if (part.kind === 'shape-differences') return <Attention78ShapeDifferences puzzles={part.puzzles} disabled={disabled} onResponseChange={handleResponse} />;
  if (part.kind === 'scene-differences') return <AttentionSceneDifferences variant={part.variant} detailIndices={part.detailIndices} disabled={disabled} onResponseChange={handleResponse} />;
  if (part.kind === 'clock-reading') return <Spatial32ClockReading clocks={part.clocks} disabled={disabled} onResponseChange={handleResponse} />;
  if (part.kind === 'number-worksheet') return <NumberWorksheetPractice round={part} seed={seed} disabled={disabled} onCorrect={onPass} />;
  if (part.kind === 'gostop-breakdown') return <GostopBreakdownBoard part={part} disabled={disabled} onCorrect={onPass} />;
  if (part.kind === 'color-wheel') return <ColorWheelPractice part={part} disabled={disabled} onCorrect={onPass} />;
  if (part.kind === 'yut-board') return <RecallYutBoard part={part} disabled={disabled} onCorrect={onPass} />;
  if (part.kind === 'recall-choice') return <RecallChoiceBoard part={part} disabled={disabled} onCorrect={onPass} />;
  if (part.kind==='fruit-equations') {
    if (part.equations.length === 1) return <ArithmeticChoiceBoard part={part} disabled={disabled} onCorrect={onPass} />;
    return part.variant === '24'
      ? <Attention24Matching round={part} disabled={disabled} onResponseChange={handleResponse} />
      : <AttentionAppleMatching round={part} variant={part.variant} disabled={disabled} onResponseChange={handleResponse} />;
  }
  if (part.kind==='fruit-count') return <Attention39FruitCount round={part} disabled={disabled}
    onResponseChange={answer => { if (answer) onPass(); }} />;
  if (part.kind==='number-color-grid') return <Attention49ColorGrid grids={part.grids} disabled={disabled}
    onResponseChange={answer => { if (answer) onPass(); }} />;
  if (part.kind==='color-word-grid') return <Attention74ColorWords rows={part.rows} targets={part.targets} disabled={disabled}
    onResponseChange={answer => { if (answer) onPass(); }} />;
  if (part.kind==='weather-table') return <WeatherPracticeBoard round={part} disabled={disabled} onCorrect={onPass} />;
  if (part.kind==='flower-shadow') return <FlowerShadowPracticeBoard round={part} disabled={disabled} onCorrect={onPass} />;
  if (part.kind==='shape-connect') return <ShapeConnectPracticeBoard round={part} disabled={disabled} onCorrect={onPass} />;
  if (part.kind === 'literature') return <SourceWorksheetActivity worksheet={worksheetFor('worksheet-language-26')!}
    taskOverride={part.task} disabled={!!disabled} onResponseChange={handleNativeResponse} />;
  if (part.kind === 'country') {
    const { flag, hints, task } = part.country;
    const flagHint = [flag, '국기'] as const;
    return <SourceWorksheetActivity worksheet={worksheetFor('worksheet-language-68')!}
      taskOverride={part.original ? undefined : task} galleryOverride={part.original ? undefined : {
        atlas: worksheetAtlases['country-hints'],
        pictures: [flagHint, ...hints].map(([symbol, label], position) => ({
          index: countryHintGlyphs[symbol], label, showCaption: position === 0 || level === 1 || level === 2 && position <= 2,
        })),
      }} disabled={!!disabled} onResponseChange={handleNativeResponse} />;
  }
  if (part.kind === 'ingredient-match') return <Language82Matching round={part.round} disabled={disabled} onResponseChange={handleNativeResponse} />;
  if (part.kind === 'word-choices') return <WordChoiceBoard round={part} disabled={disabled} cardWidth={cardWidth} onResponseChange={handleNativeResponse} />;
  if (part.kind === 'pick' && source === '92') return <InitialSoundWritingBoard part={part} disabled={disabled} onCorrect={onPass} />;
  if (part.kind==='pick' && source && writingSources.has(source)) return <WrittenAnswer part={part} disabled={disabled} onCorrect={onPass}
    fruitCard={source === '7'} initialSound={source === '92'} cardWidth={cardWidth} inputLabel={inputLabel} />;
  if (part.kind==='addition') return <AdditionWorksheet problems={part.problems} disabled={disabled} lockCompleted
    onResultChange={answers => { if (answers) onCorrect(); }} />;
  if (part.kind==='match') return <Matching part={part} onCorrect={onPass} disabled={disabled} seed={seed} />;
  if (part.kind==='sudoku') return <SudokuBoard part={part} onCorrect={onPass} disabled={disabled} level={level} />;
  if ('paths' in part) return <LineBoard part={part} onCorrect={onPass} disabled={disabled} />;
  return <Picking part={part} onCorrect={onPass} disabled={disabled} cardWidth={cardWidth} showAnswer={showAnswer} />;
}

const sheet=StyleSheet.create({
  stack:{gap:12},
  groupProgress: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#28583A' },
  languageCard: { flex: 1, minWidth: 0, gap: 10, padding: 12, borderWidth: 1, borderColor: '#D7E0CE',
    borderRadius: 19, backgroundColor: '#FFFFFF' },
  lineTarget: { position: 'absolute', borderRadius: 12, borderWidth: 1, borderColor: '#BFCDB9',
    backgroundColor: '#F8FBF4', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  targetLabel: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 20, textAlign: 'center', color: '#273B31' },
  tracePair: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'center', gap: 20 },
  writeInput:{minHeight:68,borderRadius:16,borderWidth:2,borderColor:'#B8CCB7',backgroundColor:'#FFFFFF',paddingHorizontal:18,fontFamily:fonts.bold,fontSize:25,color:'#273B31'},
  writeCorrect:{borderColor:'#4E8D5B',backgroundColor:'#EAF5E7'},
  panel:{backgroundColor:'#F4F7ED',borderColor:'#D7E0CE',borderWidth:1,borderRadius:19,padding:12,gap:8},
  fullGostopBoard:{backgroundColor:'#FFFFFF',alignItems:'center',padding:0,overflow:'hidden'},
  clueCard: { paddingHorizontal: 16, paddingVertical: 13 },
  clueQuestion: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 31, color: '#25442C' },
  clueReply: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 31, color: '#273B31' },
  syllableRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  syllableCard: { flexGrow: 1, flexBasis: '46%', minWidth: 125, minHeight: 96, padding: 12,
    alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: '#FFF3D1',
    borderWidth: 1, borderColor: '#E1CD93', borderRadius: 17 },
  syllableLabel: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 27, color: '#675526' },
  syllableLetters: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 43, color: '#273B31', textAlign: 'center' },
  tiles:{flexDirection:'row', flexWrap:'wrap',alignItems:'center',justifyContent:'center',gap:8},
  displayTile:{minWidth:43,minHeight:46,alignItems:'center',justifyContent:'center',padding:3},
  countTile:{flexShrink:1,maxWidth:'43%'},
  handPanel: { backgroundColor: '#FFF4D6', borderColor: '#E5D3A7', paddingVertical: 16 },
  hwatuHeading: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#273B31' },
  hwatuRows: { gap: 8 },
  hwatuRow: { flexDirection: 'row', gap: 8 },
  hwatuCard: { overflow: 'hidden', borderRadius: 4, backgroundColor: '#FFFFFF' },
  hwatuCredit: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 22, color: '#395D46', textDecorationLine: 'underline' },
  fruitPanel: { backgroundColor: '#FFFBEC', borderColor: '#E5D3A7' },
  fruitTile: { width: 57, height: 57, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderRadius: 11, borderColor: '#E7E3D7', backgroundColor: '#FFFFFF' },
  targetFruit: { backgroundColor: '#FFF0B2', borderColor: '#B48532' },
  countedFruit: { backgroundColor: '#E3F1DE', borderColor: '#458151' },
  fruitCheck: { position: 'absolute', right: 2, bottom: 1, color: '#216239', fontFamily: fonts.bold, fontSize: 17 },
  tokens:{alignItems:'center',justifyContent:'center',gap:1},
  symbols:{flexDirection:'row',flexWrap:'wrap',alignItems:'center',justifyContent:'center'},
  symbol:{fontSize:30,lineHeight:41,color:'#265B43'},
  smallSymbol:{fontSize:20,lineHeight:27},
  tileText:{fontFamily:fonts.bold,fontSize:22,lineHeight:32,color:'#273B31',textAlign:'center'},
  label:{fontFamily:fonts.bold,fontSize:21,lineHeight:30,color:'#2B4E39',textAlign:'center'},
  caption:{fontFamily:fonts.medium,fontSize:23,lineHeight:35,color:'#304D37',textAlign:'center'},
  initialSoundCaption: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 48, letterSpacing: 3,
    backgroundColor: '#FFF3D1', borderRadius: 14, paddingVertical: 6 },
  options:{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',gap:8},
  action:{flexGrow:1,minWidth:70,minHeight:57,justifyContent:'center',alignItems:'center',paddingVertical:7,paddingHorizontal:10,borderWidth:2,borderRadius:14,borderColor:'#B4CAB3',backgroundColor:'#FFFDF7'},
  answerCheck:{position:'absolute',top:4,right:4,width:27,height:27,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:'#2E7040'},
  answerCheckText:{fontFamily:fonts.bold,fontSize:19,lineHeight:25,color:'#FFFFFF'},
  pairedChoice: { flexBasis: '46%', minHeight: 66 },
  foodChoice: { flexBasis: '31%', minWidth: 142, minHeight: 146 },
  columns:{flexDirection:'row',gap:12},
  column:{flex:1,gap:7,minWidth:0},
  selected:{borderColor:'#9D6023',backgroundColor:'#FFF0C8'},
  correct:{borderColor:'#4E8D5B',backgroundColor:'#DCF0DB'},
   badChoice: { borderColor: '#CE3D36', borderWidth: 4, backgroundColor: '#FFF0ED' },
  pressed:{opacity:.72},
  notice:{color:'#206337',backgroundColor:'#EBF6E9',padding:12,borderRadius:13,fontFamily:fonts.bold,fontSize:20,lineHeight:29,textAlign:'center'},
  wrong:{color:'#9F392D',backgroundColor:'#FFF0E7'},
  paintCell:{width:58,height:58,borderRadius:29,borderWidth:3,borderColor:'#81947D',backgroundColor:'#FFF',alignItems:'center',justifyContent:'center'},
  badCell:{borderColor:'#BD3F30'},
  sudoku:{alignSelf:'center',width:'100%',maxWidth:420,flexDirection:'row',flexWrap:'wrap',borderWidth:2,borderColor:'#395D46'},
  sudokuHelp: { gap: 5, padding: 10, borderRadius: 12, backgroundColor: '#F4F7ED' },
  square:{width:'25%',minHeight:58,borderWidth:1,borderColor:'#9EAEA0',backgroundColor:'#FFFDF8',alignItems:'center',justifyContent:'center'},
  dividerRight:{borderRightWidth:3,borderRightColor:'#395D46'},
  dividerBottom:{borderBottomWidth:3,borderBottomColor:'#395D46'},
  reference:{alignSelf:'center',borderWidth:1,borderColor:'#C8D8C6',borderRadius:17,backgroundColor:'#F2F6EC',overflow:'hidden',paddingTop:8},
});
