// Individual question panels, kept at the resolution of the original PDFs.
export const worksheetPanels = {
  '15': [require('../../assets/images/worksheet-panels/15-1.jpg'), require('../../assets/images/worksheet-panels/15-2.jpg'), require('../../assets/images/worksheet-panels/15-3.jpg'), require('../../assets/images/worksheet-panels/15-4.jpg')],
  '18': [require('../../assets/images/worksheet-panels/18-1.jpg'), require('../../assets/images/worksheet-panels/18-2.jpg'), require('../../assets/images/worksheet-panels/18-3.jpg'), require('../../assets/images/worksheet-panels/18-4.jpg')],
  '27': [require('../../assets/images/worksheet-panels/27-1.jpg'), require('../../assets/images/worksheet-panels/27-2.jpg'), require('../../assets/images/worksheet-panels/27-3.jpg'), require('../../assets/images/worksheet-panels/27-4.jpg'), require('../../assets/images/worksheet-panels/27-5.jpg'), require('../../assets/images/worksheet-panels/27-6.jpg')],
  '32': [require('../../assets/images/worksheet-panels/32-1.jpg'), require('../../assets/images/worksheet-panels/32-2.jpg'), require('../../assets/images/worksheet-panels/32-3.jpg'), require('../../assets/images/worksheet-panels/32-4.jpg')],
  '33': [require('../../assets/images/worksheet-panels/33-1.jpg'), require('../../assets/images/worksheet-panels/33-2.jpg'), require('../../assets/images/worksheet-panels/33-3.jpg')],
  '44': [require('../../assets/images/worksheet-panels/44-1.jpg'), require('../../assets/images/worksheet-panels/44-2.jpg'), require('../../assets/images/worksheet-panels/44-3.jpg'), require('../../assets/images/worksheet-panels/44-4.jpg'), require('../../assets/images/worksheet-panels/44-5.jpg'), require('../../assets/images/worksheet-panels/44-6.jpg')],
  '64': [require('../../assets/images/worksheet-panels/64-1.jpg'), require('../../assets/images/worksheet-panels/64-2.jpg'), require('../../assets/images/worksheet-panels/64-3.jpg'), require('../../assets/images/worksheet-panels/64-4.jpg'), require('../../assets/images/worksheet-panels/64-5.jpg')],
  '75': [require('../../assets/images/worksheet-panels/75-1.jpg'), require('../../assets/images/worksheet-panels/75-2.jpg')],
  '79': [require('../../assets/images/worksheet-panels/79-1.jpg'), require('../../assets/images/worksheet-panels/79-2.jpg'), require('../../assets/images/worksheet-panels/79-3.jpg'), require('../../assets/images/worksheet-panels/79-4.jpg')],
  '80': [require('../../assets/images/worksheet-panels/80-1.jpg'), require('../../assets/images/worksheet-panels/80-2.jpg'), require('../../assets/images/worksheet-panels/80-3.jpg')],
  '89': [require('../../assets/images/worksheet-panels/89-1.jpg'), require('../../assets/images/worksheet-panels/89-2.jpg')],
  '97': [require('../../assets/images/worksheet-panels/97-1.jpg'), require('../../assets/images/worksheet-panels/97-2.jpg'), require('../../assets/images/worksheet-panels/97-3.jpg'), require('../../assets/images/worksheet-panels/97-4.jpg'), require('../../assets/images/worksheet-panels/97-5.jpg')],
  '98': [require('../../assets/images/worksheet-panels/98-1.jpg'), require('../../assets/images/worksheet-panels/98-2.jpg')],
} as const;

// Width divided by height for each cropped panel. React Native Web does not
// expose Image.resolveAssetSource, so keep the dimensions with the assets.
export const worksheetPanelAspects: Record<string, readonly number[]> = {
  '15': [1400 / 400, 1400 / 400, 1400 / 400, 1400 / 486],
  '18': [655 / 765, 659 / 765, 655 / 765, 659 / 765],
  '27': [1400 / 260, 1400 / 260, 1400 / 260, 1400 / 260, 1400 / 260, 1400 / 263],
  '32': [640 / 835, 641 / 835, 640 / 834, 641 / 834],
  '33': [1129 / 545, 1129 / 545, 1129 / 545],
  '44': [1376 / 280, 1376 / 280, 1376 / 280, 1376 / 280, 1376 / 280, 1376 / 284],
  '64': [1314 / 305, 1314 / 305, 1314 / 305, 1314 / 305, 1314 / 304],
  '75': [1354 / 758, 1354 / 758],
  '79': [640 / 835, 641 / 835, 640 / 834, 641 / 834],
  '80': [1129 / 545, 1129 / 545, 1129 / 545],
  '89': [1220 / 830, 1220 / 835],
  '97': [1254 / 334, 1254 / 334, 1254 / 334, 1254 / 334, 1254 / 336],
  '98': [1220 / 795, 1220 / 795],
};
