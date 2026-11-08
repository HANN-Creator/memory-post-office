import type { ImageSourcePropType } from 'react-native';

export type RpsHand = 'scissors' | 'paper' | 'rock';

export const rpsColoringExerciseId = 'rps-color-worksheet-5';

export const rpsChoices: readonly {
  id: RpsHand;
  label: string;
  outline: ImageSourcePropType;
  colored: ImageSourcePropType;
}[] = [
  { id: 'scissors', label: '가위', outline: require('../../assets/images/attention-rps/scissors-outline.png'), colored: require('../../assets/images/attention-rps/scissors-colored.png') },
  { id: 'paper', label: '보', outline: require('../../assets/images/attention-rps/paper-outline.png'), colored: require('../../assets/images/attention-rps/paper-colored.png') },
  { id: 'rock', label: '바위', outline: require('../../assets/images/attention-rps/rock-outline.png'), colored: require('../../assets/images/attention-rps/rock-colored.png') },
];

// Each colored hand on the worksheet points to the hand it beats.
export const rpsColoringRounds: readonly {
  reference: RpsHand;
  referenceLabel: string;
  colorName: string;
  color: string;
  sample: ImageSourcePropType;
  answer: RpsHand;
  answerLabel: string;
}[] = [
  { reference: 'paper', referenceLabel: '보', colorName: '초록색', color: '#62C330', sample: require('../../assets/images/attention-rps/paper-sample.png'), answer: 'rock', answerLabel: '바위' },
  { reference: 'scissors', referenceLabel: '가위', colorName: '노란색', color: '#EBEC0F', sample: require('../../assets/images/attention-rps/scissors-sample.png'), answer: 'paper', answerLabel: '보' },
  { reference: 'rock', referenceLabel: '바위', colorName: '빨간색', color: '#ED1C23', sample: require('../../assets/images/attention-rps/rock-sample.png'), answer: 'scissors', answerLabel: '가위' },
];

export const rpsColoringAnswer = rpsColoringRounds.map(round => round.answer).join(',');
