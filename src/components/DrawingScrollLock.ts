import { cloneElement, createContext, createElement, useCallback, useContext, useEffect, useMemo, useRef, type ReactElement } from 'react';
import { Platform, type GestureResponderEvent, type ViewProps } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

export type DrawingScrollController = (token: symbol, active: boolean) => void;

export const DrawingScrollContext = createContext<DrawingScrollController | null>(null);
export const DrawingNativeScrollContext = createContext<ReturnType<typeof Gesture.Native> | null>(null);

type GesturePoint = { x: number; y: number; absoluteX: number; absoluteY: number };

function responderEvent(point: GesturePoint): GestureResponderEvent {
  return { nativeEvent: {
    locationX: point.x, locationY: point.y,
    pageX: point.absoluteX, pageY: point.absoluteY,
  } } as GestureResponderEvent;
}

export function DrawingGestureSurface({ enabled, children }: { enabled: boolean; children: ReactElement }) {
  const scrollGesture = useContext(DrawingNativeScrollContext);
  const board = children as ReactElement<ViewProps>;
  const handlers = useRef(board.props);
  handlers.current = board.props;
  const pan = useMemo(() => {
    const gesture = Gesture.Pan().minDistance(0).enabled(enabled).runOnJS(true)
      .onBegin(event => handlers.current.onResponderGrant?.(responderEvent(event)))
      .onUpdate(event => handlers.current.onResponderMove?.(responderEvent(event)))
      .onFinalize((event, success) => {
        if (success) handlers.current.onResponderRelease?.(responderEvent(event));
        else handlers.current.onResponderTerminate?.(responderEvent(event));
      });
    if (scrollGesture) gesture.blocksExternalGesture(scrollGesture);
    return gesture;
  }, [scrollGesture, enabled]);
  if (Platform.OS === 'web') return children;
  const nativeBoard = cloneElement(board, {
    // The native pan arbitration owns this touch stream. Raw React touch events can be cancelled
    // independently of the pan and must never toggle the scroll view on this path.
    onTouchStart: undefined,
    onTouchEnd: undefined,
    onTouchCancel: undefined,
    onStartShouldSetResponder: undefined,
    onMoveShouldSetResponder: undefined,
    onMoveShouldSetResponderCapture: undefined,
    onResponderGrant: undefined,
    onResponderMove: undefined,
    onResponderRelease: undefined,
    onResponderTerminate: undefined,
  });
  return createElement(GestureDetector, { gesture: pan }, nativeBoard);
}

// A drawing surface holds the page still only while a finger is on that surface.
export function useDrawingScrollLock(enabled = true) {
  const control = useContext(DrawingScrollContext);
  const token = useRef(Symbol('drawing-surface'));
  const unlock = useCallback(() => control?.(token.current, false), [control]);
  const lock = useCallback(() => {
    if (enabled) control?.(token.current, true);
  }, [control, enabled]);

  useEffect(() => {
    if (!enabled) unlock();
    return unlock;
  }, [enabled, unlock]);

  return { onTouchStart: lock, onTouchEnd: unlock, onTouchCancel: unlock };
}
