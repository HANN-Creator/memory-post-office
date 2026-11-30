export type RpsHand = 'scissors' | 'paper' | 'rock';

export const rpsColoringExerciseId = 'rps-color-worksheet-5';

export const rpsHandLabels: Record<RpsHand, string> = {
  scissors: '가위',
  paper: '보자기',
  rock: '바위',
};

export const rpsChoices: readonly { id: RpsHand; label: string }[] = [
  { id: 'scissors', label: rpsHandLabels.scissors },
  { id: 'paper', label: rpsHandLabels.paper },
  { id: 'rock', label: rpsHandLabels.rock },
];

export const rpsColoringRounds: readonly {
  reference: RpsHand;
  referenceLabel: string;
  colorName: string;
  color: string;
  answer: RpsHand;
  answerLabel: string;
}[] = [
  { reference: 'paper', referenceLabel: rpsHandLabels.paper, colorName: '초록색', color: '#62C330', answer: 'rock', answerLabel: rpsHandLabels.rock },
  { reference: 'scissors', referenceLabel: rpsHandLabels.scissors, colorName: '노란색', color: '#EBCE36', answer: 'paper', answerLabel: rpsHandLabels.paper },
  { reference: 'rock', referenceLabel: rpsHandLabels.rock, colorName: '빨간색', color: '#ED4F50', answer: 'scissors', answerLabel: rpsHandLabels.scissors },
];

export const rpsColoringAnswer = rpsColoringRounds.map(round => round.answer).join(',');
