export const activities = [
  { id: 'attention', title: '그림 찾기', domain: '주의집중력', description: '같은 그림과 다른 그림을 천천히 살펴봐요.', background: '#FFF5D9', border: '#ECDFBA' },
  { id: 'language', title: '낱말 놀이', domain: '언어능력', description: '익숙한 낱말을 떠올리고 이야기를 이어 봐요.', background: '#EFF3E7', border: '#DAE2CD' },
  { id: 'memory', title: '기억 놀이', domain: '기억력', description: '그림과 낱말을 보고 기억나는 것을 찾아봐요.', background: '#FFF0E6', border: '#EFDDCB' },
  { id: 'reminiscence', title: '추억 이야기', domain: '회상활동', description: '익숙한 풍경을 보며 떠오르는 추억을 나눠요.', background: '#F8F4E9', border: '#E6DFCC' },
  { id: 'spatial', title: '모양 맞추기', domain: '시공간능력', description: '모양과 위치를 살펴보고 알맞게 맞춰 봐요.', background: '#EEF3E6', border: '#DCE4CF' },
  { id: 'sequence', title: '순서 맞추기', domain: '실행기능', description: '차례와 방법을 생각하며 순서대로 놓아 봐요.', background: '#FAF4DE', border: '#E9E0BC' },
] as const;

export type ActivityId = typeof activities[number]['id'];
