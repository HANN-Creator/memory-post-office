import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const APP_MAX_WIDTH = 1024;
export const NAV_RAIL_WIDTH = 112;

export function useAppLayout(withTabs = false) {
  const { width, height, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const frameWidth = Math.min(Math.max(0, width - insets.left - insets.right), APP_MAX_WIDTH);
  const rail = frameWidth >= 900 && fontScale <= 1.4;
  return {
    width: frameWidth - (withTabs && rail ? NAV_RAIL_WIDTH : 0),
    height,
    fontScale,
    rail,
  };
}
