import type { ImageSourcePropType } from 'react-native';

export type WorksheetAtlas = { source: ImageSourcePropType; columns: number; rows: number };

// Each atlas is newly illustrated; text and answer controls stay native in the activity screen.
export const worksheetAtlases: Record<string, WorksheetAtlas> = {
  '7': { source: require('../../assets/images/worksheet-redesign/7-fruits.png'), columns: 2, rows: 2 },
  '7-extra': { source: require('../../assets/images/worksheet-redesign/7-fruits-extra.png'), columns: 7, rows: 4 },
  '20': { source: require('../../assets/images/worksheet-redesign/20-kettle.png'), columns: 1, rows: 1 },
  '31': { source: require('../../assets/images/worksheet-redesign/31-proverbs.png'), columns: 2, rows: 2 },
  '35': { source: require('../../assets/images/worksheet-redesign/35-foods.png'), columns: 2, rows: 2 },
  '42': { source: require('../../assets/images/worksheet-redesign/42-soups.png'), columns: 3, rows: 1 },
  '43': { source: require('../../assets/images/worksheet-redesign/43-heungbu.png'), columns: 1, rows: 1 },
  '57': { source: require('../../assets/images/worksheet-redesign/57-foods.png'), columns: 3, rows: 1 },
  '59': { source: require('../../assets/images/worksheet-redesign/59-toys.png'), columns: 2, rows: 1 },
  '68': { source: require('../../assets/images/worksheet-redesign/68-korea.png'), columns: 2, rows: 2 },
  '72': { source: require('../../assets/images/worksheet-redesign/72-foods.png'), columns: 3, rows: 1 },
  '82': { source: require('../../assets/images/worksheet-redesign/82-vegetables.png'), columns: 2, rows: 2 },
  '85': { source: require('../../assets/images/worksheet-redesign/85-hanok.png'), columns: 1, rows: 1 },
  '90': { source: require('../../assets/images/worksheet-redesign/90-actions.png'), columns: 2, rows: 1 },
  '92': { source: require('../../assets/images/worksheet-redesign/92-animals.png'), columns: 3, rows: 3 },
};
