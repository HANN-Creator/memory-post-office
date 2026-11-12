import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';

type Dot = { x: number; y: number; labelX: number; labelY: number };
type Point = { x: number; y: number };
type Stage = { first: number; last: number; x: number; y: number; width: number; height: number; name: string };

// The positions and order follow the 38th worksheet. Its printed number 15 has no dot,
// so the app adds a target beside that number to keep the sequence usable.
const dots: readonly Dot[] = [
  { x: 820, y: 554, labelX: 844, labelY: 555 },
  { x: 882, y: 679, labelX: 898, labelY: 669 },
  { x: 894, y: 820, labelX: 911, labelY: 821 },
  { x: 943, y: 950, labelX: 960, labelY: 940 },
  { x: 1054, y: 913, labelX: 1064, labelY: 891 },
  { x: 1114, y: 980, labelX: 1127, labelY: 976 },
  { x: 1018, y: 1081, labelX: 1034, labelY: 1091 },
  { x: 883, y: 1080, labelX: 900, labelY: 1127 },
  { x: 796, y: 970, labelX: 817, labelY: 1009 },
  { x: 715, y: 1024, labelX: 732, labelY: 1058 },
  { x: 755, y: 1110, labelX: 768, labelY: 1107 },
  { x: 780, y: 1201, labelX: 789, labelY: 1186 },
  { x: 867, y: 1267, labelX: 865, labelY: 1316 },
  { x: 1016, y: 1268, labelX: 1004, labelY: 1317 },
  { x: 1086, y: 1215, labelX: 1098, labelY: 1202 },
  { x: 1149, y: 1324, labelX: 1174, labelY: 1332 },
  { x: 1194, y: 1465, labelX: 1207, labelY: 1455 },
  { x: 752, y: 1618, labelX: 710, labelY: 1675 },
  { x: 653, y: 1618, labelX: 620, labelY: 1675 },
  { x: 555, y: 1618, labelX: 516, labelY: 1675 },
  { x: 175, y: 1470, labelX: 139, labelY: 1484 },
  { x: 189, y: 1380, labelX: 148, labelY: 1370 },
  { x: 243, y: 1301, labelX: 207, labelY: 1288 },
  { x: 331, y: 1268, labelX: 290, labelY: 1258 },
  { x: 466, y: 1267, labelX: 484, labelY: 1261 },
  { x: 491, y: 1149, labelX: 510, labelY: 1151 },
  { x: 534, y: 1037, labelX: 551, labelY: 1036 },
  { x: 417, y: 970, labelX: 418, labelY: 1016 },
  { x: 306, y: 1042, labelX: 322, labelY: 1083 },
  { x: 185, y: 1004, labelX: 204, labelY: 1045 },
  { x: 121, y: 887, labelX: 91, labelY: 926 },
  { x: 102, y: 755, labelX: 66, labelY: 794 },
  { x: 119, y: 623, labelX: 76, labelY: 615 },
  { x: 181, y: 506, labelX: 143, labelY: 500 },
  { x: 301, y: 463, labelX: 270, labelY: 447 },
  { x: 414, y: 532, labelX: 369, labelY: 528 },
  { x: 465, y: 493, labelX: 435, labelY: 480 },
];

const stages: readonly Stage[] = [
  { first: 1, last: 13, x: 648, y: 476, width: 565, height: 865, name: '코끼리 얼굴 오른쪽' },
  { first: 13, last: 20, x: 500, y: 1095, width: 752, height: 655, name: '자동차 오른쪽' },
  { first: 20, last: 30, x: 118, y: 925, width: 510, height: 835, name: '자동차 왼쪽' },
  { first: 30, last: 37, x: 54, y: 395, width: 510, height: 685, name: '코끼리 얼굴 왼쪽' },
];

function ElephantCarArt() {
  return <G>
    <Path d="M 472 484 C 467 390 507 325 608 309 C 563 360 558 430 571 478 Z" fill="#27A98E" />
    <Path d="M 608 309 C 682 303 699 366 706 459 L 571 478 C 558 429 562 360 608 309 Z" fill="#70BC60" />
    <Ellipse cx={610} cy={302} rx={23} ry={10} fill="#338E8D" />
    <Path d="M 570 477 L 855 469 C 845 529 799 542 735 540 C 663 538 605 521 570 477 Z" fill="#388D8B" />
    <Path d="M 570 477 C 665 529 776 547 846 478" fill="none" stroke="#17333A" strokeWidth={2} />

    <Path d="M 413 532 C 437 555 452 579 465 602 M 589 593 C 615 555 654 539 707 547 M 418 970 C 448 928 469 884 481 868" fill="none" stroke="#182B32" strokeWidth={2} />
    <Ellipse cx={684} cy={731} rx={91} ry={108} fill="#FFFFFF" stroke="#172A31" strokeWidth={2} />
    <Path d="M 712 625 C 779 654 800 799 713 838 C 628 806 625 670 712 625 Z" fill="#172A31" />
    <Path d="M 737 902 C 777 891 791 850 800 862 C 826 905 789 935 749 946 C 738 926 738 912 737 902 Z" fill="#FFFFFF" stroke="#172A31" strokeWidth={2} />
    <Path d="M 685 950 C 689 976 711 982 724 957 M 595 1135 C 631 1224 687 1268 816 1268 M 685 1133 C 705 1191 755 1225 816 1234" fill="none" stroke="#172A31" strokeWidth={2} />

    <Path d="M 839 1091 L 904 1269 L 868 1269 L 829 1105 Q 825 1086 839 1091 Z" fill="#ED3154" />
    <Path d="M 465 1268 L 790 1268 L 790 1483 Q 636 1556 465 1424 Z" fill="#FFFFFF" stroke="#172A31" strokeWidth={2} />
    <Ellipse cx={511} cy={1324} rx={30} ry={16} fill="#FFFFFF" stroke="#172A31" strokeWidth={2} />
    <Path d="M 362 1268 L 362 1180 Q 362 1133 410 1133 Q 456 1133 456 1180 L 456 1268 Z M 816 1268 L 816 1223 Q 816 1200 829 1200 Q 840 1200 840 1223 L 840 1268 Z" fill="#172A31" />

    <Path d="M 269 1614 A 133 156 0 0 1 535 1614" fill="none" stroke="#9A303E" strokeWidth={14} />
    <Ellipse cx={402} cy={1618} rx={120} ry={145} fill="#172A31" />
    <Ellipse cx={402} cy={1618} rx={77} ry={96} fill="#BCE9F4" />
    <Ellipse cx={402} cy={1618} rx={34} ry={42} fill="#BCE9F4" stroke="#172A31" strokeWidth={2} />
    <Path d="M 772 1614 A 133 156 0 0 1 1038 1614" fill="none" stroke="#9A303E" strokeWidth={14} />
    <Ellipse cx={904} cy={1618} rx={120} ry={145} fill="#172A31" />
    <Ellipse cx={904} cy={1618} rx={77} ry={96} fill="#BCE9F4" />
    <Ellipse cx={904} cy={1618} rx={34} ry={42} fill="#BCE9F4" stroke="#172A31" strokeWidth={2} />
    <Path d="M 156 1523 L 206 1523 Q 255 1523 255 1583 Q 255 1643 206 1643 L 156 1643 Z M 1106 1523 L 1207 1523 L 1207 1643 L 1106 1643 Q 1054 1643 1054 1583 Q 1054 1523 1106 1523 Z" fill="#BCE9F4" />
    <Ellipse cx={1120} cy={1421} rx={40} ry={83} fill="#BCE9F4" />
    <Ellipse cx={1120} cy={1421} rx={25} ry={62} fill="#F9B13E" />
  </G>;
}

function DotScene({ count, stage, preview }: { count: number; stage?: Stage; preview?: Point | null }) {
  const last = dots[Math.max(0, count - 1)];
  const path = dots.slice(0, count).map((dot, index) => `${index ? 'L' : 'M'} ${dot.x} ${dot.y}`).join(' ');
  return <>
    <ElephantCarArt />
    {count > 1 && <Path d={path} fill="none" stroke="#D77759" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />}
    {preview && count > 0 && <Path d={`M ${last.x} ${last.y} L ${preview.x} ${preview.y}`} fill="none" stroke="#D77759" strokeWidth={7} strokeDasharray="15 10" strokeLinecap="round" />}
    {dots.map((dot, index) => {
      if (stage && (index + 1 < stage.first || index + 1 > stage.last)) return null;
      const next = index === count;
      return <G key={index}>
        {stage && next && <Circle cx={dot.x} cy={dot.y} r={25} fill="#FFE69A" opacity={0.9} />}
        <Circle cx={dot.x} cy={dot.y} r={11} fill={index < count ? '#D77759' : '#172A31'} />
        {stage && <SvgText x={dot.labelX} y={dot.labelY} fontSize={39} fontWeight="700" fill={next ? '#BF5B39' : '#172A31'}>{index + 1}</SvgText>}
      </G>;
    })}
  </>;
}

export function Attention38DotToDot({ disabled = false, onResponseChange }: { disabled?: boolean; onResponseChange: (value: string) => void }) {
  const { width } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(0);
  const boardWidth = Math.max(220, Math.min((availableWidth || width - 48) - 24, 520));
  const [count, setCount] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [preview, setPreview] = useState<Point | null>(null);
  const [feedback, setFeedback] = useState('1번 점부터 순서대로 이어 보세요.');
  const start = useRef<Point | null>(null);
  const stage = stages[stageIndex];
  const complete = count === dots.length;
  const drawingTouch = useDrawingScrollLock(!disabled && !complete && count < stage.last);
  const displayArea = complete ? { x: 65, y: 285, width: 1190, height: 1545 } : stage;
  const boardHeight = boardWidth * displayArea.height / displayArea.width;

  useEffect(() => {
    if (stageIndex === stages.length - 1 || count !== stage.last) return;
    const timer = setTimeout(() => {
      setStageIndex(stageIndex + 1);
      setFeedback(`${stage.last + 1}번 점부터 이어 보세요.`);
    }, 750);
    return () => clearTimeout(timer);
  }, [count, stage, stageIndex]);

  function onLayout(event: LayoutChangeEvent) {
    const measured = event.nativeEvent.layout.width;
    if (Math.abs(measured - availableWidth) > 1) setAvailableWidth(measured);
  }

  function sourcePoint(event: GestureResponderEvent): Point {
    return {
      x: stage.x + event.nativeEvent.locationX / boardWidth * stage.width,
      y: stage.y + event.nativeEvent.locationY / boardHeight * stage.height,
    };
  }

  function near(point: Point, dot: Dot) {
    return Math.hypot(point.x - dot.x, point.y - dot.y) <= Math.max(35, stage.width / boardWidth * 25);
  }

  function begin(event: GestureResponderEvent) {
    start.current = sourcePoint(event);
    setPreview(null);
  }

  function move(event: GestureResponderEvent) {
    if (!start.current || count === 0 || !near(start.current, dots[count - 1])) return;
    setPreview(sourcePoint(event));
  }

  function end(event: GestureResponderEvent) {
    if (!start.current) return;
    const endpoint = sourcePoint(event);
    const target = dots[count];
    const fromPrevious = count > 0 && near(start.current, dots[count - 1]);
    const tappedTarget = near(start.current, target) && near(endpoint, target);
    start.current = null;
    setPreview(null);
    if (!near(endpoint, target) || (!fromPrevious && !tappedTarget)) {
      setFeedback(`다음은 ${count + 1}번 점이에요. 번호를 찾아 눌러 보세요.`);
      return;
    }
    const nextCount = count + 1;
    setCount(nextCount);
    if (nextCount === dots.length) {
      setFeedback('37번까지 모두 이어 코끼리 차를 완성했어요!');
      onResponseChange('38번 코끼리 차: 1~37번 점을 순서대로 연결함');
      void playSound('complete');
    } else if (nextCount === stage.last) {
      setFeedback(`${stageIndex + 1}단계를 마쳤어요! 다음 구간으로 넘어갈게요.`);
      void playSound('correct');
    } else {
      setFeedback(`${nextCount}번을 이었어요. 다음은 ${nextCount + 1}번이에요.`);
    }
  }

  function reset() {
    start.current = null;
    setPreview(null);
    setCount(0);
    setStageIndex(0);
    setFeedback('1번 점부터 다시 이어 보세요.');
    onResponseChange('');
  }

  return <View style={styles.container} onLayout={onLayout}>
    {complete ? <View style={styles.completedHeader}>
      <Text style={styles.heading}>코끼리 차를 완성했어요!</Text>
      <Text style={styles.help}>이은 선과 그림 전체를 살펴보세요.</Text>
    </View> : <View style={styles.overviewRow}>
      <Svg width={110} height={143} viewBox="65 285 1190 1545" accessible={false}>
        <DotScene count={count} />
      </Svg>
      <View style={styles.overviewText}>
        <Text style={styles.heading}>코끼리 차 완성하기</Text>
        <Text style={styles.help}>점을 순서대로 누르거나, 앞 점에서 다음 점까지 손가락으로 이으세요.</Text>
        <Text style={styles.progress}>{count} / 37개 연결</Text>
      </View>
    </View>}
    <Text style={styles.stageLabel}>{complete ? '완성한 전체 그림' : `${stageIndex + 1} / ${stages.length}단계 · ${stage.name}`}</Text>
    <DrawingGestureSurface enabled={!disabled && !complete && count < stage.last}>
    <View style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled || complete ? 'auto' : 'none', userSelect: 'none' } as ViewStyle]}
      {...drawingTouch}
      accessible accessibilityLabel={complete ? '완성된 코끼리 차 전체 그림' : `코끼리 차 ${stageIndex + 1}단계, ${stage.first}번부터 ${stage.last}번까지 점을 순서대로 잇는 활동판`}
      onStartShouldSetResponder={() => !disabled && !complete && count < stage.last}
      onMoveShouldSetResponder={() => !disabled && !complete && count < stage.last}
      onResponderTerminationRequest={() => false}
      onResponderGrant={begin} onResponderMove={move} onResponderRelease={end}
      onResponderTerminate={() => { start.current = null; setPreview(null); drawingTouch.onTouchCancel(); }}>
      <Svg width={boardWidth} height={boardHeight} viewBox={`${displayArea.x} ${displayArea.y} ${displayArea.width} ${displayArea.height}`} preserveAspectRatio="none" pointerEvents="none" accessible={false}>
        <Rect x={displayArea.x} y={displayArea.y} width={displayArea.width} height={displayArea.height} fill="#FFFFFF" />
        <DotScene count={count} stage={complete ? undefined : stage} preview={preview} />
      </Svg>
    </View>
    </DrawingGestureSurface>
    <Text accessibilityLiveRegion="polite" style={[styles.feedback, complete && styles.success]}>{feedback}</Text>
    {!disabled && count > 0 && <Pressable accessibilityRole="button" onPress={reset} style={({ pressed }) => [styles.reset, pressed && styles.pressed]}><Text style={styles.resetText}>처음부터 다시 잇기</Text></Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  overviewRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, backgroundColor: '#FFFFFF', padding: 8 },
  completedHeader: { borderRadius: 18, backgroundColor: '#FFFFFF', padding: 16 },
  overviewText: { flex: 1 },
  heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 4, fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.body, includeFontPadding: false },
  progress: { marginTop: 9, fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#56805A', includeFontPadding: false },
  stageLabel: { marginTop: 15, marginBottom: 9, fontFamily: fonts.bold, fontSize: 19, lineHeight: 29, color: colors.ink, includeFontPadding: false },
  board: { alignSelf: 'center', overflow: 'hidden', borderRadius: 20, borderWidth: 2, borderColor: '#E2D6B8', backgroundColor: '#FFFFFF' },
  feedback: { minHeight: 50, marginTop: 12, fontFamily: fonts.medium, fontSize: 16, lineHeight: 25, color: colors.body, includeFontPadding: false },
  success: { color: '#397254' },
  reset: { minHeight: 54, borderRadius: 16, backgroundColor: '#EDEFE8', alignItems: 'center', justifyContent: 'center' },
  resetText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: '#61705C', includeFontPadding: false },
  pressed: { opacity: 0.76 },
});
