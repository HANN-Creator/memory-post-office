import type { ImageSourcePropType } from 'react-native';

// Active drawing panels are drawn in WorksheetNativePanel.
export const worksheetPanels: Record<string, readonly ImageSourcePropType[]> = {};

// Width divided by height for each cropped panel. React Native Web does not
// expose Image.resolveAssetSource, so keep the dimensions with the assets.
export const worksheetPanelAspects: Record<string, readonly number[]> = {
  '15': [1400 / 400, 1400 / 400, 1400 / 400, 1400 / 486],
  '18': [655 / 765, 659 / 765, 655 / 765, 659 / 765],
  '64': [1314 / 305, 1314 / 305, 1314 / 305, 1314 / 305, 1314 / 304],
  '75': [1354 / 758, 1354 / 758],
  '79': [640 / 835, 641 / 835, 640 / 834, 641 / 834],
  '80': [1129 / 545, 1129 / 545, 1129 / 545],
  '89': [1220 / 830, 1220 / 835],
  '97': [1254 / 334, 1254 / 334, 1254 / 334, 1254 / 334, 1254 / 336],
  '98': [1220 / 795, 1220 / 795],
};
