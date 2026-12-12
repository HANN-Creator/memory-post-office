import { useQuestionMistake } from './QuestionOutcomeContext';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, G, Line, Marker, Path, Polygon, Polyline, Rect } from 'react-native-svg';
import { yutCells, yutNames, type RecallChoice, type YutRound } from '../data/recallPractice';
import { playSound } from '../features/sound/sounds';
import { fitActivityBoard, koreanWordWrap, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { useQuestionDetail } from './QuestionAudio';
import { RecallIllustration } from './RecallIllustrations';

type Feedback = { correct: boolean; message: string };
const right = (message: string): Feedback => ({ correct: true, message });
const wrong = (message: string): Feedback => ({ correct: false, message });

function AnswerButtons({ options, selected, correct, disabled, onPick, compact }: {
  options: readonly string[]; selected?: string | null; correct: boolean; disabled?: boolean;
  onPick: (value: string) => void; compact?: boolean;
}) {
  const styles = useResponsiveTextStyles(sheet);
  return <View style={styles.options} accessibilityLabel="정답 보기">
    {options.map(option => <Pressable key={option} accessibilityRole="button" accessibilityLabel={option}
      accessibilityState={{ selected: selected === option, disabled: !!disabled }} disabled={disabled}
      onPress={() => onPick(option)} style={({ pressed }) => [styles.option, compact && styles.compactOption,
        selected === option && (correct ? styles.correct : styles.wrong), pressed && styles.pressed]}>
      <Text style={[styles.optionText, koreanWordWrap]}>{option}</Text>
    </Pressable>)}
  </View>;
}

function Result({ feedback }: { feedback: Feedback | null }) {
  const styles = useResponsiveTextStyles(sheet);
  return feedback ? <Text accessibilityLiveRegion="polite" style={[styles.feedback, koreanWordWrap, !feedback.correct && styles.wrongText]}>
    {feedback.message}
  </Text> : null;
}

export function RecallChoiceBoard({ part, disabled, onCorrect }: { part: RecallChoice; disabled?: boolean; onCorrect: () => void }) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet);
  const { contentWidth, tablet } = useActivityLayout();
  const [selected, setSelected] = useState<string | null>(null);
  const solved = selected === part.answer;
  const wideArtwork = part.art?.kind === 'atlas' && part.art.source === '85';
  const size = fitActivityBoard(contentWidth, wideArtwork ? tablet ? 500 : 320 : tablet ? 320 : 230, part.art?.kind === 'scene' ? 74 : 52);
  const artSize = part.art?.kind === 'scene' ? Math.min(size, (contentWidth - 48) / 1.45) : size;
  return <View style={styles.card}>
    {part.heading && <Text style={styles.heading}>{part.heading}</Text>}
    {part.art && (part.secondArt ? <View style={styles.artPair}>
      <View style={styles.artItem}><Text style={styles.artLabel}>①</Text><RecallIllustration art={part.art} size={Math.min(artSize, (contentWidth - 56) / 2)} /></View>
      <View style={styles.artItem}><Text style={styles.artLabel}>②</Text><RecallIllustration art={part.secondArt} size={Math.min(artSize, (contentWidth - 56) / 2)} /></View>
    </View> : <RecallIllustration art={part.art} size={artSize} />)}
    {part.story && <Text style={[styles.story, koreanWordWrap]}>{part.story}</Text>}
    {part.initials && <View accessibilityLabel="가수 이름의 글자 힌트" style={styles.initials}>
      {part.initials.split(' ').map((letter, index) => <Text key={index} style={styles.letter}>{letter}</Text>)}
    </View>}
    {part.song && <Text style={[styles.song, koreanWordWrap]}>🎵  {part.song}</Text>}
    {part.places?.map(place => <Text key={place} style={[styles.place, koreanWordWrap]}>{place}</Text>)}
    <AnswerButtons options={part.options} selected={selected} correct={solved} disabled={disabled || solved}
      onPick={answer => {
        if (disabled || solved) return;
        setSelected(answer);
        if (answer === part.answer) onCorrect();
        else reportMistake();
      }} />
    <Result feedback={selected === null ? null : solved ? right(`정답이에요! ${part.answer}`) : wrong('오답이에요. 다시 살펴보세요.')} />
  </View>;
}

const intersectionCells = [0, 5, 11, 16, 24];
const arrows = ['255,141 261,151 249,151', '134,45 144,39 144,51', '45,159 39,149 51,149', '166,255 156,249 156,261'];

export function RecallYutBoard({ part, disabled, onCorrect }: { part: YutRound; disabled?: boolean; onCorrect: () => void }) {
  const reportMistake = useQuestionMistake();
  const styles = useResponsiveTextStyles(sheet);
  const { contentWidth, tablet } = useActivityLayout();
  const size = fitActivityBoard(contentWidth, tablet ? 500 : 390, 34);
  const cellSize = size * .118;
  const [stage, setStage] = useState(0);
  const [guess, setGuess] = useState<string | null>(null);
  const [target, setTarget] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const active = stage === 1 || stage === 2;
  const moving = stage === 1 ? 0 : 1;
  const stepNames = ['윷 이름 고르기', '흰 말 옮기기', '검은 말 옮기기'];
  const stagePrompt = stage === 0 ? '윷 네 개를 보고 알맞은 이름을 골라보세요.'
    : stage === 3 ? '' : `${moving === 0 ? '흰 말' : '검은 말'}을 화살표 방향으로 ${part.spaces}칸 옮겨보세요.`;
  useQuestionDetail(stagePrompt, stage);

  const horses = part.moves.map((path, index) => stage > index + 1 ? path.at(-1)! : path[0]);
  const lane = active ? part.lanes[moving].map(cell => yutCells[cell].join(',')).join(' ') : '';

  function move(cell: number) {
    if (disabled || !active) return;
    if (cell !== part.moves[moving].at(-1)) {
      setTarget(cell);
      reportMistake();
      setFeedback(wrong('오답이에요. 말에서 시작해 이동할 칸 수를 다시 세어보세요.'));
      return;
    }
    setTarget(null);
    setStage(stage + 1);
    if (stage === 1) {
      setFeedback(right('정답이에요! 흰 말을 옮겼어요.'));
      void playSound('correct');
    } else {
      setFeedback(right('정답이에요! 두 말을 모두 옮겼어요.'));
      onCorrect();
    }
  }

  return <View style={styles.card}>
    <View style={styles.stages} accessibilityLiveRegion="polite">
      {stepNames.map((name, index) => <Text key={name} style={[styles.stage, index === stage && styles.currentStage,
        index < stage && styles.passedStage]}>{index < stage ? '✓ ' : ''}{name}</Text>)}
    </View>
    <Svg width={Math.min(size, 290)} height={84} viewBox="0 0 252 88" accessible accessibilityLabel={`윷 네 개 중 표시가 있는 윷 ${part.sticks.filter(Boolean).length}개`}>
      {part.sticks.map((flat, index) => <G key={index} x={25 + index * 54} y={5}>
        <Rect width={39} height={76} rx={flat ? 3 : 11} fill={flat ? '#F1C57C' : '#AD7141'} stroke="#754C2D" strokeWidth={2} />
        {flat ? <Path d="M9 13L30 33M30 13L9 33M9 43L30 63M30 43L9 63" stroke="#74402C" strokeWidth={2.6} strokeLinecap="round" />
          : <Path d="M10 10Q7 36 11 66M24 14Q27 39 22 61M31 16Q33 36 30 51" stroke="#E0A864" fill="none" strokeWidth={2} strokeLinecap="round" />}
      </G>)}
    </Svg>
    {stage < 3 && <Text style={[styles.heading, koreanWordWrap]}>{stagePrompt}</Text>}
    {stage === 0 ? <AnswerButtons options={yutNames} selected={guess} correct={false} disabled={disabled} compact onPick={word => {
      setGuess(word);
      if (word !== part.result) {
        reportMistake();
        setFeedback(wrong('오답이에요. 표시가 있는 윷의 수를 다시 세어보세요.'));
        return;
      }
      setFeedback(right(`정답이에요! ${word}, ${part.spaces}칸을 움직여요.`));
      setStage(1);
      void playSound('correct');
    }} /> : <Text style={styles.song}>{part.result} · {part.spaces}칸 이동</Text>}
    <View style={[styles.yutBoard, { width: size, height: size }]}>
      <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size} viewBox="0 0 300 300">
          <Defs><Marker id="yut-arrow" markerHeight="5" markerWidth="5" refX="2.5" refY="2.5" orient="auto-start-reverse">
            <Path d="M0 0L5 2.5L0 5Z" fill="#437C53" />
          </Marker></Defs>
          <Rect x={30} y={30} width={240} height={240} fill="none" stroke="#C3AD84" strokeWidth={3} />
          <Path d="M30 30L270 270 M270 30L30 270" fill="none" stroke="#C3AD84" strokeWidth={3} />
          {arrows.map((points, index) => <Polygon key={index} points={points} fill="#896940" />)}
          {active && <>
            <Polyline points={lane} fill="none" stroke="#4A8A5C" strokeWidth={4} strokeDasharray="5 4" />
            {part.lanes[moving].slice(1).map((cell, index) => {
              const [fromX, fromY] = yutCells[part.lanes[moving][index]];
              const [toX, toY] = yutCells[cell];
              return <Line key={index} x1={fromX + (toX - fromX) * .4} y1={fromY + (toY - fromY) * .4}
                x2={fromX + (toX - fromX) * .53} y2={fromY + (toY - fromY) * .53}
                stroke="#437C53" strokeWidth={2.7} markerEnd="url(#yut-arrow)" />;
            })}
          </>}
        </Svg>
      </View>
      {yutCells.map(([x, y], cell) => {
        const white = horses[0] === cell;
        const black = horses[1] === cell;
        const movingHere = active && horses[moving] === cell;
        const cellLabel = `${cell + 1}번 칸${white ? ', 흰 말' : ''}${black ? ', 검은 말' : ''}`;
        return <Pressable key={cell} accessibilityRole="button" accessibilityLabel={cellLabel}
          disabled={disabled || !active} onPress={() => move(cell)}
          style={[styles.yutCell, { width: cellSize, height: cellSize, left: size * x / 300 - cellSize / 2, top: size * y / 300 - cellSize / 2 },
            intersectionCells.includes(cell) && styles.intersection, active && part.lanes[moving].includes(cell) && styles.lane,
            movingHere && styles.moving, target === cell && styles.wrong]}>
          {(white || black) && <View style={styles.horses}>
            {white && <View style={[styles.horse, styles.whiteHorse]} />}
            {black && <View style={[styles.horse, styles.blackHorse]} />}
          </View>}
        </Pressable>;
      })}
    </View>
    <View style={styles.legend}>
      <View style={styles.legendItem}><View style={[styles.horse, styles.whiteHorse]} /><Text style={styles.legendLabel}>흰 말</Text></View>
      <View style={styles.legendItem}><View style={[styles.horse, styles.blackHorse]} /><Text style={styles.legendLabel}>검은 말</Text></View>
      <Text style={styles.legendLabel}>오른쪽 아래가 출발이에요.</Text>
    </View>
    <Result feedback={feedback} />
  </View>;
}

const sheet = StyleSheet.create({
  card: { gap: 16, padding: 15, borderRadius: 20, borderWidth: 1, borderColor: '#E0D6BF', backgroundColor: '#FFF9EA' },
  artPair: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  artItem: { flex: 1, alignItems: 'center', gap: 4 },
  artLabel: { color: colors.ink, fontFamily: fonts.bold, fontSize: 19 },
  heading: { color: colors.ink, fontFamily: fonts.bold, fontSize: 24, lineHeight: 34, textAlign: 'center' },
  story: { maxWidth: 740, alignSelf: 'center', color: colors.ink, fontFamily: fonts.medium, fontSize: 23, lineHeight: 35 },
  initials: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10 },
  letter: { minWidth: 60, paddingHorizontal: 10, paddingVertical: 8, textAlign: 'center', borderRadius: 13, borderWidth: 1,
    borderColor: '#E3C885', backgroundColor: '#FFF0BC', color: colors.ink, fontFamily: fonts.bold, fontSize: 32, lineHeight: 47 },
  song: { textAlign: 'center', color: '#5C4B32', fontFamily: fonts.bold, fontSize: 23, lineHeight: 34 },
  place: { padding: 12, borderRadius: 13, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DEDCBD', color: colors.ink,
    textAlign: 'center', fontFamily: fonts.bold, fontSize: 23, lineHeight: 33 },
  options: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 9 },
  option: { minWidth: '46%', maxWidth: '100%', flexGrow: 1, justifyContent: 'center', alignItems: 'center', minHeight: 64, padding: 10,
    borderRadius: 15, borderWidth: 2, borderColor: '#A6B79E', backgroundColor: '#FFFFFF' },
  compactOption: { minWidth: 48, minHeight: 53 },
  pressed: { opacity: .72 },
  optionText: { textAlign: 'center', color: colors.ink, fontFamily: fonts.bold, fontSize: 24, lineHeight: 33 },
  correct: { borderColor: '#428452', backgroundColor: '#E7F4E8' },
  wrong: { borderColor: '#BC3F35', backgroundColor: '#FFF0EE' },
  feedback: { color: '#28643C', fontFamily: fonts.bold, fontSize: 21, lineHeight: 31, textAlign: 'center' },
  wrongText: { color: '#A6332B' },
  stages: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 7 },
  stage: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 10, backgroundColor: '#F1EDE3', color: '#584B3E',
    fontFamily: fonts.bold, fontSize: 16, lineHeight: 23 },
  currentStage: { backgroundColor: '#FFE4A0', color: '#68421C' },
  passedStage: { backgroundColor: '#E1F0DE', color: '#245F38' },
  yutBoard: { alignSelf: 'center', borderRadius: 15, backgroundColor: '#F9EED6' },
  yutCell: { position: 'absolute', borderRadius: 999, borderWidth: 2, alignItems: 'center', justifyContent: 'center',
    borderColor: '#82916A', backgroundColor: '#E6EBCB' },
  intersection: { borderColor: '#BC714D', backgroundColor: '#FFE2BD' },
  lane: { borderColor: '#58865A', backgroundColor: '#E0F0DA' },
  moving: { borderWidth: 3, borderColor: '#458057', backgroundColor: '#BEE4BA' },
  horses: { flexDirection: 'row', justifyContent: 'center' },
  horse: { width: 16, height: 16, borderWidth: 2, borderRadius: 999, borderColor: '#303B32' },
  whiteHorse: { backgroundColor: '#FFFFFF' },
  blackHorse: { backgroundColor: '#303B32' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 11 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendLabel: { color: colors.ink, fontFamily: fonts.medium, fontSize: 16, lineHeight: 24 },
});
