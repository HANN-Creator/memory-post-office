// Design-preview fixtures only. Replace with user/weather/pedometer data when those services are connected.
export const homePreview = {
  temperature: 24,
  weather: '맑음',
  stamps: 12,
  steps: 1250,
} as const;

export const previewPostcards = [
  { id: 'post-office', title: '처음 만난 추억우체국', caption: '작은 골목에서 반가운 우체국을 만났어요.', image: require('../../assets/images/story-post-office.png') },
  { id: 'flower-walk', title: '꽃을 만난 산책길', caption: '천천히 걸으며 길가의 꽃을 바라봤어요.', image: require('../../assets/images/story-walk.png') },
  { id: 'activity-table', title: '이야기가 피어나는 시간', caption: '그림과 낱말을 보며 떠오른 이야기를 나눴어요.', image: require('../../assets/images/story-activities.png') },
] as const;

