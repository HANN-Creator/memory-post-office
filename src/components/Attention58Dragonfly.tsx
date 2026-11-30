import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions, type GestureResponderEvent, type LayoutChangeEvent, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';

type Point = { x: number; y: number };
type Stage = { first: number; last: number; x: number; y: number; width: number; height: number; name: string };
const dots: readonly Point[] = [
  { x: 279, y: 588 }, { x: 217, y: 553 }, { x: 147, y: 511 }, { x: 74, y: 497 },
  { x: 62, y: 552 }, { x: 105, y: 606 }, { x: 140, y: 638 }, { x: 236, y: 658 },
  { x: 316, y: 671 }, { x: 265, y: 671 }, { x: 174, y: 667 }, { x: 98, y: 667 },
  { x: 129, y: 714 }, { x: 217, y: 720 }, { x: 292, y: 710 }, { x: 350, y: 695 },
  { x: 380, y: 695 }, { x: 411, y: 771 }, { x: 437, y: 817 }, { x: 461, y: 881 },
  { x: 487, y: 911 }, { x: 483, y: 817 }, { x: 470, y: 769 }, { x: 445, y: 678 },
  { x: 525, y: 682 }, { x: 634, y: 663 }, { x: 680, y: 596 }, { x: 601, y: 603 },
  { x: 524, y: 640 }, { x: 461, y: 654 }, { x: 550, y: 614 }, { x: 635, y: 558 },
  { x: 687, y: 483 }, { x: 663, y: 425 }, { x: 598, y: 455 }, { x: 532, y: 521 },
  { x: 461, y: 587 },
];
const stages: readonly Stage[] = [
  { first: 1, last: 17, x: 28, y: 456, width: 438, height: 300, name: '왼쪽 날개' },
  { first: 17, last: 24, x: 326, y: 628, width: 194, height: 325, name: '몸통과 꼬리' },
  { first: 24, last: 37, x: 430, y: 385, width: 298, height: 345, name: '오른쪽 날개' },
];

function DragonflyArt() {
  return <G>
    <Path d="M 170 269 C 96 185 29 188 35 230 C 46 286 146 327 224 322 Z M 191 312 C 91 298 44 317 59 338 C 85 369 184 348 222 326 Z M 245 269 C 341 148 395 144 385 208 C 376 272 303 311 257 318 Z M 259 311 C 341 255 389 258 385 284 C 375 328 294 339 252 328 Z" fill="#939BD5" />
    <Path d="M 173 268 Q 113 233 51 221 M 243 271 Q 316 219 376 191 M 192 311 Q 123 331 68 330 M 258 311 Q 327 300 376 280" fill="none" stroke="#7D88C8" strokeWidth={3} />
    <Path d="M 218 302 C 218 374 250 418 271 459 C 292 484 270 389 261 335 Z" fill="#D99A35" />
    <Path d="M 251 370 L 273 368 M 260 402 L 278 403 M 265 429 L 277 431" stroke="#B9742D" strokeWidth={11} />
    <Ellipse cx={214} cy={286} rx={49} ry={46} fill="#D99A35" />
    <Circle cx={184} cy={268} r={15} fill="#FFFFFF" /><Circle cx={240} cy={263} r={15} fill="#FFFFFF" />
    <Circle cx={183} cy={268} r={11} fill="#172A31" /><Circle cx={240} cy={263} r={11} fill="#172A31" />
    <Circle cx={179} cy={293} r={11} fill="#E9775D" /><Circle cx={252} cy={290} r={11} fill="#E9775D" />
    <Path d="M 204 295 Q 215 307 226 294" fill="none" stroke="#5B3C27" strokeWidth={4} strokeLinecap="round" />

    <Path d="M 292 593 C 223 521 149 520 95 525 M 289 619 C 223 588 155 590 90 608 M 317 648 C 233 637 170 650 109 682 M 449 593 C 510 524 574 482 644 463 M 451 616 C 530 585 594 561 665 552 M 451 642 C 521 643 592 645 671 663" fill="none" stroke="#D8D8ED" strokeWidth={11} opacity={0.65} />
    <Path d="M 377 669 C 390 716 410 767 430 794 L 455 794 C 449 747 437 708 418 665 Z" fill="#E5B18B" opacity={0.45} />
    <Path d="M 445 792 L 470 792 L 483 848 L 457 850 Z M 466 862 L 492 862 L 501 920 L 480 923 Z" fill="#EBC5B2" opacity={0.55} />
    <Path d="M 311 599 C 285 638 314 695 379 703 C 432 707 469 667 454 607 Z" fill="#D7952E" />
    <Path d="M 312 657 Q 382 684 454 649" fill="none" stroke="#B87324" strokeWidth={8} />
    <Circle cx={322} cy={581} r={48} fill="#E6A440" /><Circle cx={413} cy={575} r={48} fill="#E6A440" />
    <Circle cx={317} cy={575} r={26} fill="#FFFFFF" /><Circle cx={414} cy={569} r={26} fill="#FFFFFF" />
    <Circle cx={319} cy={575} r={21} fill="#172A31" /><Circle cx={416} cy={568} r={21} fill="#172A31" />
    <Circle cx={318} cy={623} r={18} fill="#DF765D" /><Circle cx={424} cy={620} r={18} fill="#DF765D" />
    <Path d="M 355 622 Q 373 647 389 620" fill="none" stroke="#643F27" strokeWidth={5} strokeLinecap="round" />
  </G>;
}

function Scene({ count, stage, preview }: { count: number; stage?: Stage; preview?: Point | null }) {
  const path = dots.slice(0, count).map((dot, index) => `${index ? 'L' : 'M'} ${dot.x} ${dot.y}`).join(' ');
  return <>
    <DragonflyArt />
    {count > 1 && <Path d={path} fill="none" stroke="#D9775C" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />}
    {preview && count > 0 && <Path d={`M ${dots[count - 1].x} ${dots[count - 1].y} L ${preview.x} ${preview.y}`} fill="none" stroke="#D9775C" strokeWidth={5} strokeDasharray="12 8" />}
    {dots.map((dot, index) => {
      if (stage && (index + 1 < stage.first || index + 1 > stage.last)) return null;
      return <G key={index}>
        {stage && index === count && <Circle cx={dot.x} cy={dot.y} r={17} fill="#FFE4A0" />}
        <Circle cx={dot.x} cy={dot.y} r={5.5} fill={index < count ? '#D9775C' : '#1F2429'} />
        {stage && <SvgText x={dot.x + (index % 3 === 0 ? -22 : 8)} y={dot.y - 9} fill={index === count ? '#BC563C' : '#25292D'} fontSize={22} fontWeight="700">{index + 1}</SvgText>}
      </G>;
    })}
  </>;
}

export function Attention58Dragonfly({ disabled = false, onResponseChange }: { disabled?: boolean; onResponseChange: (value: string) => void }) {
  const { width } = useWindowDimensions();
  const [availableWidth, setAvailableWidth] = useState(0);
  const boardWidth = Math.max(220, Math.min((availableWidth || width - 48) - 24, 520));
  const [count, setCount] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [preview, setPreview] = useState<Point | null>(null);
  const [feedback, setFeedback] = useState('1번 점부터 숫자 순서대로 이어 보세요.');
  const start = useRef<Point | null>(null);
  const stage = stages[stageIndex];
  const complete = count === dots.length;
  const drawingTouch = useDrawingScrollLock(!disabled && !complete && count < stage.last);
  const displayArea = complete ? { x: 20, y: 165, width: 715, height: 785 } : stage;
  const boardHeight = boardWidth * displayArea.height / displayArea.width;

  useEffect(() => {
    if (stageIndex === stages.length - 1 || count !== stage.last) return;
    const timer = setTimeout(() => { setStageIndex(stageIndex + 1); setFeedback(`${stage.last + 1}번 점부터 이어 보세요.`); }, 750);
    return () => clearTimeout(timer);
  }, [count, stage, stageIndex]);

  function onLayout(event: LayoutChangeEvent) {
    const measured = event.nativeEvent.layout.width;
    if (Math.abs(measured - availableWidth) > 1) setAvailableWidth(measured);
  }
  function sourcePoint(event: GestureResponderEvent): Point {
    return { x: stage.x + event.nativeEvent.locationX / boardWidth * stage.width, y: stage.y + event.nativeEvent.locationY / boardHeight * stage.height };
  }
  function near(point: Point, dot: Point) {
    return Math.hypot(point.x - dot.x, point.y - dot.y) <= Math.max(16, stage.width / boardWidth * 24);
  }
  function begin(event: GestureResponderEvent) { start.current = sourcePoint(event); setPreview(null); }
  function move(event: GestureResponderEvent) {
    if (start.current && count > 0 && near(start.current, dots[count - 1])) setPreview(sourcePoint(event));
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
      setFeedback(`다음은 ${count + 1}번 점이에요.`);
      return;
    }
    const next = count + 1;
    setCount(next);
    if (next === dots.length) {
      setFeedback('37번까지 이어 잠자리를 완성했어요!');
      onResponseChange('58번 잠자리: 1~37번 점을 순서대로 연결함');
      void playSound('complete');
    } else if (next === stage.last) {
      setFeedback('이 구간을 마쳤어요! 다음 구간으로 넘어갈게요.');
      void playSound('correct');
    } else setFeedback(`${next}번을 이었어요. 다음은 ${next + 1}번이에요.`);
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
      <Text style={styles.heading}>잠자리를 완성했어요!</Text>
      <Text style={styles.help}>이은 선과 그림 전체를 살펴보세요.</Text>
    </View> : <View style={styles.overviewRow}>
      <Svg width={110} height={121} viewBox="20 165 715 785" accessible={false}><Scene count={count} /></Svg>
      <View style={styles.overviewText}><Text style={styles.heading}>잠자리 완성하기</Text><Text style={styles.help}>앞 점에서 다음 점까지 끌거나, 번호를 차례로 눌러 주세요.</Text><Text style={styles.progress}>{count} / 37개 연결</Text></View>
    </View>}
    <Text style={styles.stageLabel}>{complete ? '완성한 전체 그림' : `${stageIndex + 1} / 3단계 · ${stage.name}`}</Text>
    <DrawingGestureSurface enabled={!disabled && !complete && count < stage.last}>
    <View style={[styles.board, { width: boardWidth, height: boardHeight, touchAction: disabled || complete ? 'auto' : 'none', userSelect: 'none' } as ViewStyle]}
      {...drawingTouch}
      accessible accessibilityLabel={complete ? '완성된 잠자리 전체 그림' : `잠자리 ${stageIndex + 1}단계, ${stage.first}번부터 ${stage.last}번까지 점을 잇는 칸`}
      onStartShouldSetResponder={() => !disabled && !complete && count < stage.last}
      onMoveShouldSetResponder={() => !disabled && !complete && count < stage.last}
      onResponderTerminationRequest={() => false} onResponderGrant={begin} onResponderMove={move} onResponderRelease={end}
      onResponderTerminate={() => { start.current = null; setPreview(null); drawingTouch.onTouchCancel(); }}>
      <Svg width={boardWidth} height={boardHeight} viewBox={`${displayArea.x} ${displayArea.y} ${displayArea.width} ${displayArea.height}`} preserveAspectRatio="none" pointerEvents="none" accessible={false}>
        <Rect x={displayArea.x} y={displayArea.y} width={displayArea.width} height={displayArea.height} fill="#FFFFFF" />
        <Scene count={count} stage={complete ? undefined : stage} preview={preview} />
      </Svg>
    </View>
    </DrawingGestureSurface>
    <Text accessibilityLiveRegion="polite" style={styles.feedback}>{feedback}</Text>
    {!disabled && count > 0 && <Pressable accessibilityRole="button" onPress={reset} style={styles.reset}><Text style={styles.resetText}>처음부터 다시 잇기</Text></Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  overviewRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, backgroundColor: '#FFFFFF', padding: 8 },
  completedHeader: { borderRadius: 18, backgroundColor: '#FFFFFF', padding: 16 },
  overviewText: { flex: 1 },
  heading: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 4, fontFamily: fonts.regular, fontSize: 17, lineHeight: 26, color: colors.body, includeFontPadding: false },
  progress: { marginTop: 9, fontFamily: fonts.bold, fontSize: 20, color: '#56805A', includeFontPadding: false },
  stageLabel: { marginTop: 15, marginBottom: 9, fontFamily: fonts.bold, fontSize: 19, color: colors.ink, includeFontPadding: false },
  board: { alignSelf: 'center', overflow: 'hidden', borderRadius: 20, borderWidth: 2, borderColor: '#E2D6B8', backgroundColor: '#FFFFFF' },
  feedback: { minHeight: 50, marginTop: 12, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.body, includeFontPadding: false },
  reset: { minHeight: 54, borderRadius: 16, backgroundColor: '#EDEFE8', alignItems: 'center', justifyContent: 'center' },
  resetText: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 25, color: '#61705C', includeFontPadding: false },
});
