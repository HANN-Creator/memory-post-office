import { useQuestionMistake } from './QuestionOutcomeContext';
import { useRef, useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent, type ViewStyle } from 'react-native';
import Svg, { Circle, Path, Polyline, Rect } from 'react-native-svg';
import { cellCenter, cellsAlongMove, shapeColors, shapeNames, type Cell, type Point, type ShapeConnection, type ShapeKind, type ShapePuzzle } from '../data/shapeConnect';
import { DrawingGestureSurface, useDrawingScrollLock } from './DrawingScrollLock';

type Endpoint = { kind: ShapeKind; which: 0 | 1; cell: Cell };
type Draft = { start: Endpoint; cells: Cell[]; lastPoint: Point };
type Props = {
  puzzle: ShapePuzzle;
  connections: ShapeConnection[];
  size: number;
  disabled?: boolean;
  onConnect?: (connection: ShapeConnection) => void;
  onHint?: (message: string) => void;
};

function distance(a: Point, b: Point) { return Math.hypot(a.x - b.x, a.y - b.y); }

function ShapeSymbol({ kind, point }: { kind: ShapeKind; point: Point }) {
  const fill = shapeColors[kind];
  if (kind === 'circle') return <Circle cx={point.x} cy={point.y} r={23} fill={fill} />;
  if (kind === 'square') return <Rect x={point.x - 22} y={point.y - 22} width={44} height={44} rx={3} fill={fill} />;
  if (kind === 'triangle') return <Path d={`M ${point.x} ${point.y - 25} L ${point.x + 26} ${point.y + 22} L ${point.x - 26} ${point.y + 22} Z`} fill={fill} />;
  return <Path d={`M ${point.x} ${point.y - 27} L ${point.x + 27} ${point.y} L ${point.x} ${point.y + 27} L ${point.x - 27} ${point.y} Z`} fill={fill} />;
}

export function ShapeConnectBoard({ puzzle, connections, size, disabled = false, onConnect, onHint }: Props) {
  const reportMistake = useQuestionMistake();
  const drawingTouch = useDrawingScrollLock(!disabled);
  const [visibleDraft, setVisibleDraft] = useState<ShapeConnection | null>(null);
  const draftRef = useRef<Draft | null>(null);

  function boardPoint(event: GestureResponderEvent): Point {
    return {
      x: Math.max(0, Math.min(499.999, event.nativeEvent.locationX / size * 500)),
      y: Math.max(0, Math.min(499.999, event.nativeEvent.locationY / size * 500)),
    };
  }

  function endpointNear(point: Point): Endpoint | null {
    let nearest: Endpoint | null = null;
    let nearestDistance = 54;
    for (const pair of puzzle.pairs) {
      if (connections.some(connection => connection.kind === pair.kind)) continue;
      for (const which of [0, 1] as const) {
        const endpoint = { kind: pair.kind, which, cell: which === 0 ? pair.first : pair.second };
        const gap = distance(point, cellCenter(endpoint.cell));
        if (gap < nearestDistance) { nearest = endpoint; nearestDistance = gap; }
      }
    }
    return nearest;
  }

  function isOtherShape(cell: Cell, kind: ShapeKind): boolean {
    return puzzle.pairs.some(pair => pair.kind !== kind &&
      [pair.first, pair.second].some(shapeCell => shapeCell.row === cell.row && shapeCell.col === cell.col));
  }

  function finish(connection: ShapeConnection) {
    draftRef.current = null;
    setVisibleDraft(null);
    onConnect?.(connection);
    onHint?.(`${shapeNames[connection.kind]}를 연결했어요.`);
  }

  function begin(event: GestureResponderEvent) {
    const start = endpointNear(boardPoint(event));
    if (!start) {
      draftRef.current = null;
      setVisibleDraft(null);
      onHint?.('색 모양 위에서 선을 시작해 주세요.');
      return;
    }
    draftRef.current = { start, cells: [start.cell], lastPoint: cellCenter(start.cell) };
    setVisibleDraft({ kind: start.kind, points: [cellCenter(start.cell)] });
  }

  function advance(event: GestureResponderEvent) {
    const draft = draftRef.current;
    if (!draft) return;
    const point = boardPoint(event);
    const crossed = cellsAlongMove(draft.lastPoint, point);
    draft.lastPoint = point;
    if (!crossed.length) return;
    for (const cell of crossed) {
      if (isOtherShape(cell, draft.start.kind)) {
        draftRef.current = null;
        setVisibleDraft(null);
        reportMistake();
        onHint?.('다른 도형에 닿았어요. 빈 칸을 따라 다시 그려 주세요.');
        return;
      }
      const previous = draft.cells[draft.cells.length - 2];
      if (previous?.row === cell.row && previous.col === cell.col) draft.cells.pop();
      else draft.cells.push(cell);
    }
    setVisibleDraft({ kind: draft.start.kind, points: draft.cells.map(cellCenter) });
  }

  function release(event: GestureResponderEvent) {
    advance(event);
    const draft = draftRef.current;
    draftRef.current = null;
    setVisibleDraft(null);
    if (!draft) return;
    const end = endpointNear(boardPoint(event));
    const lastCell = draft.cells[draft.cells.length - 1];
    if (end?.kind === draft.start.kind && end.which !== draft.start.which &&
      lastCell.row === end.cell.row && lastCell.col === end.cell.col && draft.cells.length > 1) {
      finish({ kind: draft.start.kind, points: draft.cells.map(cellCenter) });
      return;
    }
    if (end && end.kind !== draft.start.kind) reportMistake();
    onHint?.('선을 끝까지 그린 뒤 같은 모양 위에서 손을 떼어 주세요.');
  }

  return <DrawingGestureSurface enabled={!disabled}><View
    {...drawingTouch}
    accessible
    accessibilityLabel={disabled ? '같은 모양끼리 연결한 예시 그림' : '같은 모양에서 시작해 손가락으로 칸을 따라 선을 그리는 그림판'}
    style={[styles.board, { width: size, height: size, touchAction: disabled ? 'auto' : 'none' } as ViewStyle]}
    onStartShouldSetResponder={() => !disabled}
    onMoveShouldSetResponder={() => !disabled}
    onResponderTerminationRequest={() => false}
    onResponderGrant={begin}
    onResponderMove={advance}
    onResponderRelease={release}
    onResponderTerminate={() => { draftRef.current = null; setVisibleDraft(null); drawingTouch.onTouchCancel(); }}>
    <Svg width={size} height={size} viewBox="0 0 500 500" pointerEvents="none" accessible={false}>
      <Rect x={0} y={0} width={500} height={500} rx={20} fill="#D7DDD2" />
      {Array.from({ length: 25 }, (_, index) => <Rect key={index} x={(index % 5) * 100 + 4} y={Math.floor(index / 5) * 100 + 4} width={92} height={92} rx={12} fill="#FFFDF8" />)}
      {connections.map(connection => <Polyline key={connection.kind} points={connection.points.map(point => `${point.x},${point.y}`).join(' ')} fill="none" stroke={shapeColors[connection.kind]} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" opacity={0.8} />)}
      {visibleDraft && <Polyline points={visibleDraft.points.map(point => `${point.x},${point.y}`).join(' ')} fill="none" stroke={shapeColors[visibleDraft.kind]} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={0.7} />}
      {puzzle.pairs.flatMap(pair => [<ShapeSymbol key={`${pair.kind}-1`} kind={pair.kind} point={cellCenter(pair.first)} />, <ShapeSymbol key={`${pair.kind}-2`} kind={pair.kind} point={cellCenter(pair.second)} />])}
    </Svg>
  </View></DrawingGestureSurface>;
}

const styles = StyleSheet.create({ board: { borderRadius: 20, overflow: 'hidden', alignSelf: 'center' } });
