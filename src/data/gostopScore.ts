import type { ImageSourcePropType } from 'react-native';

export const gostopScoreExerciseId = 'gostop-score-worksheet-6';
export const gostopScoreAnswer = 10;
export const gostopFullBoardImage = require('../../assets/images/attention-gostop/full-board.png');

export type GostopCardGroup = {
  id: 'bright' | 'birds' | 'pi';
  label: string;
  countLabel: string;
  scoreLabel: string;
  image: ImageSourcePropType;
  imageHeight: number;
};

export const gostopTableImage = require('../../assets/images/attention-gostop/table.png');

export const gostopCardGroups: readonly GostopCardGroup[] = [
  { id: 'bright', label: '광 패', countLabel: '4장', scoreLabel: '4점', image: require('../../assets/images/attention-gostop/bright.png'), imageHeight: 154 },
  { id: 'birds', label: '새가 있는 패', countLabel: '3장', scoreLabel: '5점', image: require('../../assets/images/attention-gostop/birds.png'), imageHeight: 162 },
  { id: 'pi', label: '피 패', countLabel: '10장', scoreLabel: '1점', image: require('../../assets/images/attention-gostop/pi.png'), imageHeight: 232 },
];

export const gostopScoreChoices = [8, 9, 10, 11] as const;
