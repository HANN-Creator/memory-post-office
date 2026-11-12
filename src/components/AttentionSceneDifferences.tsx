import { useState } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type GestureResponderEvent,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  type ViewStyle,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';

type Variant = '88' | '95' | '100';
type Point = { x: number; y: number };
type Puzzle = {
  name: string;
  width: number;
  height: number;
  top: ImageSourcePropType;
  bottom: ImageSourcePropType;
  targets: Point[];
};

// Each pair is cropped from the original worksheet PDF at 240 dpi.
// Target coordinates use the pixel space of the displayed image.
const puzzles: Record<Variant, Puzzle> = {
  '88': {
    name: '도서관', width: 688, height: 414,
    top: require('../../assets/images/attention-library/top.png'),
    bottom: require('../../assets/images/attention-library/bottom.png'),
    targets: [{ x: 94, y: 145 }, { x: 405, y: 89 }, { x: 632, y: 127 }, { x: 382, y: 235 }, { x: 384, y: 366 }],
  },
  '95': {
    name: '숲속', width: 1796, height: 1080,
    top: require('../../assets/images/attention-scenes/95-top.png'),
    bottom: require('../../assets/images/attention-scenes/95-bottom.png'),
    targets: [
      { x: 80, y: 282 },   // 나무 문의 손잡이
      { x: 1010, y: 65 },  // 위 그림에만 있는 주황색 잎
      { x: 745, y: 630 },  // 기타 색
      { x: 1500, y: 745 }, // 나비 날개 색
      { x: 155, y: 965 },  // 무당벌레 색
    ],
  },
  '100': {
    name: '이발소', width: 1794, height: 996,
    top: require('../../assets/images/attention-scenes/100-top.png'),
    bottom: require('../../assets/images/attention-scenes/100-bottom.png'),
    targets: [
      { x: 865, y: 70 },   // 천장 조명 위치
      { x: 1067, y: 180 }, // 시계 바늘
      { x: 265, y: 470 },  // 선반의 빨간 물건
      { x: 435, y: 470 },  // 선반의 노란 물건 색
      { x: 530, y: 505 },  // 선반의 작은 통
      { x: 885, y: 405 },  // 손님의 머리 색
      { x: 415, y: 830 },  // 손님의 신발 색
      { x: 1265, y: 330 }, // 이발사의 수염
      { x: 1540, y: 355 }, // 빗 색
      { x: 1170, y: 550 }, // 수건 색
    ],
  },
};

export function AttentionSceneDifferences({ variant, disabled = false, onResponseChange }: { variant: Variant; disabled?: boolean; onResponseChange: (value: string) => void }) {
  const { width } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(0);
  const [found, setFound] = useState<number[]>([]);
  const [feedback, setFeedback] = useState('위 그림과 아래 그림을 보고 달라진 곳을 아래 그림에서 눌러 보세요.');
  const puzzle = puzzles[variant];
  const boardWidth = Math.max(220, Math.min((availableWidth || width - 48) - 24, 520));
  const boardHeight = boardWidth * puzzle.height / puzzle.width;
  const complete = found.length === puzzle.targets.length;

  function onLayout(event: LayoutChangeEvent) {
    const measured = event.nativeEvent.layout.width;
    if (Math.abs(measured - availableWidth) > 1) setAvailableWidth(measured);
  }

  function choose(event: GestureResponderEvent) {
    const x = event.nativeEvent.locationX / boardWidth * puzzle.width;
    const y = event.nativeEvent.locationY / boardHeight * puzzle.height;
    const closest = puzzle.targets
      .map((target, index) => ({ index, distance: Math.hypot(target.x - x, target.y - y) }))
      .filter(candidate => !found.includes(candidate.index))
      .sort((a, b) => a.distance - b.distance)[0];
    const hitRadius = variant === '88' ? 59 : puzzle.width * 0.055;
    if (!closest || closest.distance > hitRadius) {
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

  return <View style={styles.container} onLayout={onLayout}>
    <Text style={styles.heading}>{puzzle.name} · 틀린 그림 찾기</Text>
    <Text style={styles.help}>위 그림을 살펴본 뒤 아래 그림에서 다른 곳을 눌러 주세요.</Text>
    <Text style={styles.progress}>{found.length} / {puzzle.targets.length}개 찾았어요</Text>
    <Text style={styles.sceneLabel}>위 그림</Text>
    <View style={[styles.sceneBox, { width: boardWidth, height: boardHeight }]}>
      <Image source={puzzle.top} style={{ width: boardWidth, height: boardHeight }} resizeMode="stretch" accessible accessibilityLabel={`${puzzle.name} 위 그림`} />
    </View>
    <Text style={styles.sceneLabel}>아래 그림 · 다른 곳을 눌러요</Text>
    <View
      style={[styles.sceneBox, { width: boardWidth, height: boardHeight, touchAction: disabled || complete ? 'auto' : 'none', userSelect: 'none' } as ViewStyle]}
      accessible accessibilityLabel={`${puzzle.name} 그림에서 다른 곳 ${puzzle.targets.length}개를 찾는 칸`}
      onStartShouldSetResponder={() => !disabled && !complete}
      onResponderRelease={choose}
    >
      <Image source={puzzle.bottom} style={{ width: boardWidth, height: boardHeight }} resizeMode="stretch" accessible={false} />
      <Svg width={boardWidth} height={boardHeight} viewBox={`0 0 ${puzzle.width} ${puzzle.height}`} style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}>
        {found.map(index => <Circle key={index} cx={puzzle.targets[index].x} cy={puzzle.targets[index].y} r={variant === '88' ? 47 : puzzle.width * 0.038} fill="none" stroke="#E6565B" strokeWidth={variant === '88' ? 10 : puzzle.width * 0.009} />)}
      </Svg>
    </View>
    <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>
  </View>;
}

const styles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 5, fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  progress: { marginTop: 10, fontFamily: fonts.bold, fontSize: 18, color: '#5C7D56', includeFontPadding: false },
  sceneLabel: { marginTop: 14, marginBottom: 7, fontFamily: fonts.bold, fontSize: 17, color: colors.ink, includeFontPadding: false },
  sceneBox: { alignSelf: 'center', overflow: 'hidden', backgroundColor: '#FFFFFF' },
  feedback: { minHeight: 52, marginTop: 14, fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
});
