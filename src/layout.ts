import { createContext, useContext, useMemo } from 'react';
import { Platform, useWindowDimensions, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const APP_MAX_WIDTH = 1440;
export const NAV_RAIL_WIDTH = 128;
export const koreanWordWrap = Platform.OS === 'web'
  ? { wordBreak: 'keep-all', overflowWrap: 'anywhere' } as TextStyle
  : undefined;
export const detailFrame = {
  compact: { maxWidth: 760, paddingHorizontal: 24 },
  tablet: { maxWidth: 1160, paddingHorizontal: 32 },
};
export const ActivityBoardWidth = createContext<number | undefined>(undefined);

export function useAppLayout(withTabs = false) {
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const frameWidth = Math.min(Math.max(0, width - insets.left - insets.right), APP_MAX_WIDTH);
  const rail = frameWidth >= 900 && fontScale <= 1.4;
  const tablet = frameWidth >= 640;
  const textScale = tablet ? Math.min(125, 114 + Math.floor((frameWidth - 640) / 40)) / 100 : 1;
  return {
    width: frameWidth - (withTabs && rail ? NAV_RAIL_WIDTH : 0),
    height,
    fontScale,
    rail,
    tablet,
    textScale,
  };
}

export function useActivityLayout() {
  const layout = useAppLayout(true);
  const boardWidth = useContext(ActivityBoardWidth);
  const frame = layout.tablet ? detailFrame.tablet : detailFrame.compact;
  const contentWidth = Math.max(1, Math.min(layout.width, frame.maxWidth) - frame.paddingHorizontal * 2);
  return {
    ...layout,
    tablet: layout.tablet && (boardWidth === undefined || boardWidth >= 640),
    contentWidth: Math.min(contentWidth, boardWidth ?? contentWidth),
    drawingHeight: layout.width > layout.height ? Math.max(320, layout.height - (layout.rail ? 155 : 205)) : Infinity,
  };
}

export function fitActivityBoard(available: number, limit: number, inset = 0) {
  return Math.max(1, Math.floor(Math.min(available - inset, limit)));
}

type AppStyle = ViewStyle | TextStyle | ImageStyle;

export function useResponsiveTextStyles<T extends Record<string, AppStyle>>(
  baseStyles: T,
  tabletStyles?: Partial<Record<keyof T, AppStyle>>,
): T {
  const { tablet, textScale } = useAppLayout();
  return useMemo(() => {
    if (!tablet) return baseStyles;
    const entries = Object.entries(baseStyles).map(([key, base]) => {
      const style = { ...base, ...tabletStyles?.[key] };
      if ('fontSize' in style && typeof style.fontSize === 'number') {
        style.fontSize = Math.round(style.fontSize * textScale);
      }
      if ('lineHeight' in style && typeof style.lineHeight === 'number') {
        style.lineHeight = Math.round(style.lineHeight * textScale);
      }
      return [key, style];
    });
    return Object.fromEntries(entries) as T;
  }, [baseStyles, tabletStyles, tablet, textScale]);
}
