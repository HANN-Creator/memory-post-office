import { useQuestionMistake } from './QuestionOutcomeContext';
import { useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type ImageSourcePropType,
} from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { fitActivityBoard, useActivityLayout, useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import type { SceneVariant } from '../data/illustratedPractice';

type Point = { x: number; y: number };
type Puzzle = {
  name: string;
  width: number;
  height: number;
  top: ImageSourcePropType;
  targets: Point[];
};

// Original scenes are newly illustrated. The lower scene gets native SVG
// changes so every marked difference has a precise, stable hit target.
const puzzles: Record<SceneVariant, Puzzle> = {
  '88': {
    name: '도서관', width: 1536, height: 1024,
    top: require('../../assets/images/worksheet-redesign/88-library.png'),
    targets: [{ x: 342, y: 590 }, { x: 1085, y: 145 }, { x: 731, y: 495 }, { x: 1139, y: 815 }, { x: 593, y: 653 }],
  },
  '95': {
    name: '숲속', width: 1672, height: 941,
    top: require('../../assets/images/worksheet-redesign/95-forest.png'),
    targets: [
      { x: 757, y: 155 }, { x: 1262, y: 235 }, { x: 715, y: 621 },
      { x: 1480, y: 769 }, { x: 191, y: 799 },
    ],
  },
  '100': {
    name: '이발소', width: 1536, height: 1024,
    top: require('../../assets/images/worksheet-redesign/100-salon.png'),
    targets: [
      { x: 593, y: 73 }, { x: 1381, y: 112 }, { x: 1327, y: 425 },
      { x: 1390, y: 430 }, { x: 1455, y: 420 }, { x: 776, y: 420 },
      { x: 783, y: 947 }, { x: 475, y: 269 }, { x: 1178, y: 577 },
      { x: 354, y: 584 },
    ],
  },
};

const extraDetails: Record<SceneVariant, { points: Point[]; artwork: React.ReactNode[] }> = {
  '88': {
    points: [{ x: 215, y: 120 }, { x: 1380, y: 618 }, { x: 817, y: 110 }, { x: 263, y: 740 }],
    artwork: [
      <Rect x={203} y={88} width={28} height={94} rx={3} fill="#478B8A" stroke="#604032" strokeWidth={6} />,
      <Rect x={1368} y={567} width={31} height={98} rx={4} fill="#E2A64B" stroke="#633F2D" strokeWidth={7} />,
      <Path d="M774 110 q13 -26 39 -6 q23 -19 43 1" stroke="#3F6982" fill="none" strokeWidth={10} strokeLinecap="round" />,
      <Path d="M252 704 q26 16 64 9 l-11 48 q-21 9 -42 0Z" fill="#9EC4BE" stroke="#7F673F" strokeWidth={6} />,
    ],
  },
  '95': {
    points: [{ x: 1022, y: 143 }, { x: 350, y: 250 }, { x: 1314, y: 826 }, { x: 879, y: 739 }],
    artwork: [
      <Path d="M977 150 q23 -36 46 -7 q22 -35 49 -9" fill="none" stroke="#A17555" strokeWidth={9} strokeLinecap="round" />,
      <Path d="M316 252 q32 -51 44 -12 q36 -6 24 27 q-16 19 -31 -2 q-31 16 -37 -13Z" fill="#EAB45C" stroke="#9B7047" strokeWidth={7} />,
      <Path d="M1292 846 v-27 h42 v27Z M1281 822 Q1313 767 1345 822Z" fill="#D68171" stroke="#8D5A41" strokeWidth={7} />,
      <Path d="M842 739 q28 -38 38 1 q17 -30 44 -11 q-22 42 -43 17 q-17 24 -39 -7Z" fill="#C88BC0" stroke="#8A5B82" strokeWidth={7} />,
    ],
  },
  '100': {
    points: [{ x: 153, y: 692 }, { x: 970, y: 116 }, { x: 1399, y: 771 }],
    artwork: [
      <Path d="M93 651 l107 -18 28 112 -123 12Z" fill="#A8C98B" stroke="#58715C" strokeWidth={8} />,
      <Path d="M881 118 q89 -33 181 0 l-23 18 H904Z" fill="#B58CC1" stroke="#675367" strokeWidth={7} />,
      <Rect x={1360} y={710} width={65} height={116} rx={11} fill="#BD936E" stroke="#664632" strokeWidth={8} />,
    ],
  },
};

function changedArtwork(variant: SceneVariant): React.ReactNode[] {
  if (variant === '88') return [
    <Circle cx={342} cy={590} r={49} fill="#E8BA5F" stroke="#6B713D" strokeWidth={9} />,
    <><Circle cx={1085} cy={145} r={50} fill="#FFF5DA" stroke="#8A4F30" strokeWidth={9} />
      <Path d="M1085 145 l0 -30 M1085 145 l29 0" stroke="#543923" strokeWidth={11} strokeLinecap="round" /></>,
    <Rect x={695} y={465} width={72} height={57} rx={8} fill="#C94D48" stroke="#684527" strokeWidth={7} />,
    <Rect x={1088} y={773} width={100} height={78} rx={15} fill="#6EAF9B" stroke="#70432A" strokeWidth={7} />,
    <Rect x={522} y={630} width={142} height={46} rx={11} fill="#BB72AE" stroke="#70432A" strokeWidth={7} />,
  ];
  if (variant === '95') return [
    <Circle cx={757} cy={155} r={49} fill="#F6C951" stroke="#E29336" strokeWidth={9} />,
    <><Circle cx={1262} cy={235} r={42} fill="#E9524E" stroke="#8E5C31" strokeWidth={8} />
      <Path d="M1262 198 q16 -29 30 -9" fill="none" stroke="#3E803F" strokeWidth={11} /></>,
    <Circle cx={715} cy={621} r={35} fill="#537FBD" stroke="#68432E" strokeWidth={8} />,
    <Path d="M1450 766 q30 -60 58 0 q-30 60 -58 0" fill="#BC80CA" stroke="#784574" strokeWidth={8} />,
    <Circle cx={191} cy={799} r={40} fill="#537DB7" stroke="#68432E" strokeWidth={8} />,
  ];
  return [
    <Path d="M545 80 q48 -67 96 0" fill="#B66BA5" stroke="#392A28" strokeWidth={10} />,
    <><Circle cx={1381} cy={112} r={41} fill="#FFF8E5" stroke="#7B492B" strokeWidth={8} />
      <Path d="M1381 112 l0 -24 M1381 112 l-23 14" stroke="#423126" strokeWidth={8} strokeLinecap="round" /></>,
    <Rect x={1309} y={391} width={36} height={75} rx={7} fill="#78B76D" stroke="#47352A" strokeWidth={6} />,
    <Rect x={1373} y={391} width={36} height={75} rx={7} fill="#C979B5" stroke="#47352A" strokeWidth={6} />,
    <Rect x={1437} y={386} width={36} height={80} rx={7} fill="#EF9B4D" stroke="#47352A" strokeWidth={6} />,
    <Path d="M704 418 q74 -92 144 0 q-65 -19 -144 0" fill="#E4A85F" stroke="#54423A" strokeWidth={8} />,
    <Rect x={736} y={915} width={95} height={52} rx={20} fill="#4A8E69" stroke="#49352B" strokeWidth={8} />,
    <Circle cx={475} cy={269} r={32} fill="#EAB66D" stroke="#70452F" strokeWidth={7} />,
    <Rect x={1135} y={544} width={87} height={65} rx={13} fill="#F2B765" stroke="#6E482E" strokeWidth={8} />,
    <Circle cx={354} cy={584} r={33} fill="#F3C157" stroke="#83552A" strokeWidth={8} />,
  ];
}

export function AttentionSceneDifferences({ variant, detailIndices, disabled = false, onResponseChange }: {
  variant: SceneVariant; detailIndices?: readonly number[]; disabled?: boolean; onResponseChange: (value: string) => void;
}) {
  const reportMistake = useQuestionMistake();
  const { contentWidth, fontScale, tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles);
  const sideBySide = contentWidth >= 660 && fontScale <= 1.25;
  const available = contentWidth - 26;
  const [found, setFound] = useState<number[]>([]);
  const [feedback, setFeedback] = useState('');
  const original = puzzles[variant];
  const indices = detailIndices ?? original.targets.map((_, index) => index);
  const locations = [...original.targets, ...extraDetails[variant].points];
  const artwork = [...changedArtwork(variant), ...extraDetails[variant].artwork];
  const puzzle = { ...original, targets: indices.map(index => locations[index]) };
  const boardWidth = fitActivityBoard(sideBySide ? (available - 16) / 2 : available, tablet ? 660 : 520);
  const boardHeight = boardWidth * puzzle.height / puzzle.width;
  const complete = found.length === puzzle.targets.length;

  function choose(event: GestureResponderEvent) {
    const x = event.nativeEvent.locationX / boardWidth * puzzle.width;
    const y = event.nativeEvent.locationY / boardHeight * puzzle.height;
    const closest = puzzle.targets
      .map((target, index) => ({ index, distance: Math.hypot(target.x - x, target.y - y) }))
      .filter(candidate => !found.includes(candidate.index))
      .sort((a, b) => a.distance - b.distance)[0];
    const hitRadius = puzzle.width * 0.055;
    if (!closest || closest.distance > hitRadius) {
      reportMistake();
      setFeedback(`다른 곳 ${puzzle.targets.length - found.length}개가 남았어요. 그림을 천천히 비교해 보세요.`);
      return;
    }
    const next = [...found, closest.index];
    setFound(next);
    setFeedback(next.length === puzzle.targets.length
      ? `${puzzle.name}에서 다른 곳 ${puzzle.targets.length}개를 모두 찾았어요!`
      : `${next.length} / ${puzzle.targets.length}개를 찾았어요.`);
    if (next.length === puzzle.targets.length) onResponseChange(`${variant}번 ${puzzle.name} 틀린 그림 ${puzzle.targets.length}개 찾음`);
    void playSound('correct');
  }

  return <View style={styles.container}>
    <Text style={styles.heading}>{puzzle.name} · 틀린 그림 찾기</Text>
    <Text style={styles.help}>기준 그림을 살펴본 뒤 비교 그림에서 다른 곳을 눌러 주세요.</Text>
    <Text style={styles.progress}>{found.length} / {puzzle.targets.length}개 찾았어요</Text>
    <View style={sideBySide && styles.pair}>
      <View style={sideBySide && styles.panel}>
        <Text style={styles.sceneLabel}>기준 그림</Text>
        <View style={[styles.sceneBox, { width: boardWidth, height: boardHeight }]}>
          <Image source={puzzle.top} style={{ width: boardWidth, height: boardHeight }} resizeMode="stretch" accessible accessibilityLabel={`${puzzle.name} 기준 그림`} />
        </View>
      </View>
      <View style={sideBySide && styles.panel}>
        <Text style={styles.sceneLabel}>비교 그림 · 다른 곳을 눌러요</Text>
        <Pressable style={[styles.sceneBox, { width: boardWidth, height: boardHeight }]}
          accessibilityLabel={`${puzzle.name} 그림에서 다른 곳 ${puzzle.targets.length}개를 찾는 칸`}
          disabled={disabled || complete} onPress={choose}>
          <View pointerEvents="none" style={StyleSheet.absoluteFill}>
            <Image source={puzzle.top} style={{ width: boardWidth, height: boardHeight }} resizeMode="stretch" accessible={false} />
            <Svg width={boardWidth} height={boardHeight} viewBox={`0 0 ${puzzle.width} ${puzzle.height}`} style={StyleSheet.absoluteFill} accessible={false}>
              {indices.map(index => <G key={index}>{artwork[index]}</G>)}
              {found.map(index => <Circle key={index} cx={puzzle.targets[index].x} cy={puzzle.targets[index].y} r={puzzle.width * 0.043} fill="none" stroke="#E6565B" strokeWidth={puzzle.width * 0.009} />)}
            </Svg>
          </View>
        </Pressable>
      </View>
    </View>
    <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>
  </View>;
}

const baseStyles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { fontFamily: fonts.bold, fontSize: 26, lineHeight: 39, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 21, lineHeight: 33, color: colors.body, includeFontPadding: false },
  progress: { marginTop: 10, fontFamily: fonts.bold, fontSize: 20, color: '#5C7D56', includeFontPadding: false },
  pair: { flexDirection: 'row', gap: 16 },
  panel: { flex: 1, minWidth: 0 },
  sceneLabel: { marginTop: 14, marginBottom: 7, fontFamily: fonts.bold, fontSize: 17, color: colors.ink, includeFontPadding: false },
  sceneBox: { alignSelf: 'center', overflow: 'hidden', backgroundColor: '#FFFFFF' },
  feedback: { minHeight: 52, marginTop: 14, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.body, includeFontPadding: false },
});
