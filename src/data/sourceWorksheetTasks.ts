import { literatureQuestion } from './literatureClues';

export type WorksheetField = {
  prompt: string;
  answer?: string;
  alternatives?: readonly string[];
  numeric?: boolean;
};

export type SourceWorksheetTask = {
  intro?: string;
  story?: string;
  fields?: readonly WorksheetField[];
  picks?: readonly { prompt: string; options: readonly string[]; answer?: string }[];
  drawing?: boolean;
  colors?: boolean;
  showArt?: boolean;
  panelOffset?: number;
  bank?: readonly string[];
  sudoku?: 'sea' | 'garden';
  gallery?: boolean;
  bulbRows?: readonly (readonly string[])[];
};

const between = (pairs: readonly [number, number][]): WorksheetField[] =>
  pairs.map(([left, right]) => ({ prompt: `${left}와 ${right} 사이의 수`, answer: String(left + 1), numeric: true }));

const wordChain = (start: string): SourceWorksheetTask => ({
  intro: `${start}의 마지막 글자로 시작하는 낱말을 차례대로 다섯 개 이어 적어보세요.`,
  fields: Array.from({ length: 5 }, (_, index) => ({ prompt: `${index + 1}번째 낱말` })),
  showArt: false,
});

export const sourceWorksheetTasks: Record<string, SourceWorksheetTask> = {
  // 언어능력 — 원본의 그림, 보기, 빈칸 수를 그대로 문제 구조로 옮겼다.
  '13': wordChain('김치'),
  '14': { intro: '아래 글자들만 이용해 두 글자 낱말을 다섯 개 만들어 보세요.', bank: ['실', '과', '의', '룰', '회', '무', '사', '장'], fields: Array.from({ length: 5 }, (_, index) => ({ prompt: `${index + 1}번째 낱말` })), showArt: false },
  '26': literatureQuestion(1),
  '41': wordChain('비빔밥'),
  '46': { intro: '시작점의 ‘보’에서 출발해 문장이 되는 글자를 차례대로 선으로 이으세요.', drawing: true },
  '57': { intro: '음식 그림을 보고 빠진 한 글자를 채워보세요.', fields: [
    { prompt: '보 □', answer: '쌈' }, { prompt: '□ 두', answer: '만' },
    { prompt: '짜 장 □', answer: '면' },
  ] },
  '60': { intro: '자음과 모음을 합쳐 글자를 만든 뒤 두 글자 낱말을 써보세요.', fields: [
    { prompt: 'ㄱ + ㅡ, ㄴ + ㅔ', answer: '그네' }, { prompt: 'ㅈ + ㅏ, ㄷ + ㅜ', answer: '자두' },
    { prompt: 'ㅇ + ㅜ, ㅈ + ㅜ', answer: '우주' }, { prompt: 'ㅈ + ㅗ, ㄱ + ㅐ', answer: '조개' },
    { prompt: 'ㄹ + ㅗ, ㅂ + ㅗ + ㅅ', answer: '로봇' }, { prompt: 'ㄸ + ㅏ + ㄹ, ㄱ + ㅣ', answer: '딸기' },
  ], showArt: false },
  '61': wordChain('거북이'),
  '68': { intro: '그림 네 가지가 가리키는 나라를 적어보세요.', fields: [{ prompt: '연상되는 나라', answer: '한국', alternatives: ['대한민국', '남한'] }], gallery: true },
  '72': { intro: '그림의 음식 이름에서 빠진 한 글자를 채워보세요.', fields: [
    { prompt: '소 □', answer: '주' }, { prompt: '□ 밥', answer: '김' },
    { prompt: '김 □', answer: '치' },
  ] },
  '82': { intro: '그림에서 알맞은 이름까지 선으로 이어보세요.', showArt: false },
  '90': { intro: '그림의 행동에 맞는 말을 보기에서 골라 적어보세요.', bank: ['색칠하기', '물레질', '뜨개질', '구슬꿰기', '붙이기'], fields: [
    { prompt: '1. 물레로 그릇을 만드는 행동', answer: '물레질' },
    { prompt: '2. 실에 구슬을 끼우는 행동', answer: '구슬꿰기' },
  ] },
  '92': { intro: '아홉 그림의 첫소리를 보고 그림 이름을 적어보세요.', fields: [
    { prompt: '1. ㄱㅂㅇ', answer: '거북이' }, { prompt: '2. ㅇㄷ', answer: '앵두' },
    { prompt: '3. ㅊㅇ', answer: '참외' }, { prompt: '4. ㄱㅅㄷㅊ', answer: '고슴도치' },
    { prompt: '5. ㅇㅅㅇ', answer: '원숭이' }, { prompt: '6. ㅅㅇ', answer: '상어' },
    { prompt: '7. ㅇㅁㅅ', answer: '앵무새' }, { prompt: '8. ㅂㅈ', answer: '박쥐' },
    { prompt: '9. ㄱㄱㅇㅇ', answer: '고양이' },
  ] },

  // 회상활동과 기억력
  '12': { fields: [
    { prompt: '구름이 낀 날은 며칠일까요?', answer: '5', numeric: true },
    { prompt: '비가 예보된 날은 며칠일까요?', answer: '7', numeric: true },
    { prompt: '구름이 없는 맑은 날은 며칠일까요?', answer: '6, 8', numeric: true },
  ], showArt: false },
  '34': { intro: '초성과 힌트를 보고 트로트 가수 다섯 명의 이름을 적어보세요.', fields: [
    { prompt: 'ㄴ ㅎ ㅇ · 테스 형', answer: '나훈아' },
    { prompt: '이 ㅁ 자 · 동백아가씨, 아씨', answer: '이미자' },
    { prompt: 'ㄴ 진 · 님과 함께, 둥지', answer: '남진' },
    { prompt: 'ㅅ 운 ㄷ · 쌈바의 여인', answer: '설운도' },
    { prompt: '태 ㅈ 아 · 옥경이', answer: '태진아' },
  ], showArt: false },
  '43': { story: '흥부전은 우리나라의 고전 소설로서 조선 시대에 지어진 한글 소설이며 판소리계 소설이에요.', intro: '흥부가 부러진 다리를 보살펴 주어 보은에 답하는 박을 물고 돌아오는 동물은 무엇일까요?', fields: [{ prompt: '흥부전에 등장하는 동물', answer: '제비' }] },
  '59': { fields: [
    { prompt: '첫 번째 그림', answer: '연' }, { prompt: '두 번째 그림', answer: '제기' },
  ] },
  '85': { intro: '서울 북촌과 전주에 모두 있는 ○○ 마을의 이름을 채워보세요.', fields: [{ prompt: '북촌 ○○ 마을 / 전주 ○○ 마을', answer: '한옥' }] },
  '93': { intro: '윷 그림의 이름을 빈칸에 적고, 백돌과 검은돌을 윷의 결과에 맞게 움직여 보세요.', fields: [{ prompt: '위에 놓인 윷의 이름', answer: '도' }], drawing: true },

  // 실행기능
  '30': { intro: '전구가 이어진 길을 따라 1부터 10씩 커지는 숫자를 보기에서 골라보세요.', story: '1 → □ → 21 → 31 → □ → □ → 61 → □ → 81 → □', showArt: false, fields: [
    { prompt: '1 다음 전구', answer: '11', numeric: true }, { prompt: '31 다음 전구', answer: '41', numeric: true },
    { prompt: '41 다음 전구', answer: '51', numeric: true }, { prompt: '61 다음 전구', answer: '71', numeric: true },
    { prompt: '81 다음 전구', answer: '91', numeric: true },
  ] },
  '42': { intro: '음식 사진과 이름을 맞춰보고, 주재료가 다른 음식을 고르세요.', picks: [
    { prompt: '맨 위 음식', options: ['청국장', '된장찌개', '소고기무국'] },
    { prompt: '가운데 음식', options: ['청국장', '된장찌개', '소고기무국'] },
    { prompt: '맨 아래 음식', options: ['청국장', '된장찌개', '소고기무국'] },
    { prompt: '주재료가 다른 음식', options: ['청국장', '된장찌개', '소고기무국'] },
  ] },
  '48': { story: '색깔 숫자표: 하늘색 1 · 연두색 2 · 빨강 3 · 회색 4 · 주황 5 · 노랑 6 · 진분홍 7 · 파랑 8 · 초록 9', fields: [
    { prompt: '파랑 + 초록 + 노랑', answer: '23', numeric: true },
    { prompt: '파랑 + 주황 + 연두', answer: '15', numeric: true },
    { prompt: '파랑 − 하늘색 + 진분홍', answer: '14', numeric: true },
    { prompt: '하늘색 + 진분홍 + 노랑', answer: '14', numeric: true },
    { prompt: '하늘색 + 파랑 + 파랑', answer: '17', numeric: true },
    { prompt: '회색 + 진분홍 + 파랑', answer: '19', numeric: true },
  ], showArt: false },
  '52': { intro: '두 수 사이에 있는 숫자를 보기에서 하나씩 골라보세요.', fields: between([[15, 17], [23, 25], [27, 29], [32, 34], [46, 48], [59, 61], [65, 67], [71, 73]]), showArt: false },
  '62': { story: '첫째 줄: 22 · □ · 24 · □ · 26\n둘째 줄: □ · 31 · 32 · □ · 34\n셋째 줄: 44 · □ · 46 · 47 · □', intro: '호박의 숫자가 하나씩 커지도록 빈칸의 수를 보기에서 골라보세요.', fields: [
    { prompt: '첫째 줄 · 두 번째 호박', answer: '23', numeric: true },
    { prompt: '첫째 줄 · 네 번째 호박', answer: '25', numeric: true },
    { prompt: '둘째 줄 · 첫 번째 호박', answer: '30', numeric: true },
    { prompt: '둘째 줄 · 네 번째 호박', answer: '33', numeric: true },
    { prompt: '셋째 줄 · 두 번째 호박', answer: '45', numeric: true },
    { prompt: '셋째 줄 · 다섯 번째 호박', answer: '48', numeric: true },
  ], showArt: false },
  '63': { intro: '양쪽 식의 값이 같도록 보기에서 빈칸의 수를 고르고, 10·20·30·40에 해당하는 글자를 이어보세요.', fields: [
    { prompt: '10 + 30 = □ + 20', answer: '20', numeric: true },
    { prompt: '20 + 30 = □ + 40', answer: '10', numeric: true },
    { prompt: '50 + 20 = □ + 30', answer: '40', numeric: true },
    { prompt: '10 + 40 = □ + 20', answer: '30', numeric: true },
    { prompt: '10·20·30·40 순서의 글자로 만든 낱말', answer: '채소가게' },
  ], showArt: false },
  '67': { sudoku: 'garden', intro: '가로줄과 세로줄에 꽃·벌·애벌레·나비가 하나씩 들어가게 채워보세요.', showArt: false },
  '71': { intro: '두 수 사이에 있는 숫자를 보기에서 하나씩 골라보세요.', fields: between([[87, 89], [93, 95], [97, 99], [102, 104], [106, 108], [119, 121], [125, 127], [131, 133]]), showArt: false },
  '73': { story: '색깔 코드: 빨강 1 · 보라 2 · 파랑 3 · 분홍 4 · 주황 5 · 갈색 6 · 초록 7', intro: '색 순서에 맞는 숫자 코드를 보기에서 골라보세요. 첫째 줄은 예시입니다.', showArt: false, fields: [
    { prompt: '주황 · 파랑 · 초록 · 분홍', answer: '5374', numeric: true },
    { prompt: '초록 · 갈색 · 주황 · 파랑', answer: '7653', numeric: true },
    { prompt: '파랑 · 주황 · 갈색 · 분홍', answer: '3564', numeric: true },
    { prompt: '분홍 · 갈색 · 파랑 · 빨강', answer: '4631', numeric: true },
    { prompt: '빨강 · 파랑 · 갈색 · 보라', answer: '1362', numeric: true },
    { prompt: '파랑 · 주황 · 분홍 · 초록', answer: '3547', numeric: true },
    { prompt: '주황 · 빨강 · 파랑 · 초록', answer: '5137', numeric: true },
    { prompt: '빨강 · 분홍 · 파랑 · 초록', answer: '1437', numeric: true },
  ] },
  '81': { intro: '뺄셈 결과와 오른쪽 식이 같아지도록 채우고, 80·70·60·50의 글자를 이어보세요.', fields: [
    { prompt: '97 − 7 = □ + 10', answer: '80', numeric: true },
    { prompt: '82 − 2 = □ + 20', answer: '60', numeric: true },
    { prompt: '93 − 3 = □ + 20', answer: '70', numeric: true },
    { prompt: '78 − 8 = □ + 20', answer: '50', numeric: true },
    { prompt: '80·70·60·50 순서의 글자로 만든 낱말', answer: '초코파이' },
  ], showArt: false },
  '83': { story: '보기: 빨강 1 · 하늘색 2 · 초록 3 · 주황 4 · 노랑 5', intro: '전구를 왼쪽부터 보고 알맞은 숫자 순서를 보기에서 골라보세요.', showArt: false, bulbRows: [
    ['주황', '하늘색', '빨강', '초록', '노랑', '주황', '하늘색', '빨강', '초록', '노랑'],
    ['빨강', '하늘색', '초록', '주황', '빨강', '하늘색', '빨강', '하늘색', '초록', '주황', '빨강', '하늘색'],
  ], fields: [
    { prompt: '윗줄 전구 10개', answer: '4213542135', numeric: true },
    { prompt: '아랫줄 전구 12개', answer: '123412123412', numeric: true },
  ] },

  // 시공간능력 — 손으로 직접 표시할 수 있는 원본 그림판.
  '3': { drawing: true }, '4': { drawing: true },
  '8': { sudoku: 'sea', intro: '빈칸을 눌러 바닷속 그림 스도쿠를 완성해 보세요.', showArt: false },
  '44': { intro: '첫 줄은 예시입니다. 나머지 다섯 줄에서 다른 방향으로 헤엄치는 물고기를 골라보세요.', showArt: false,
    picks: ['1번', '4번', '1번', '2번', '3번'].map((answer, index) => ({ prompt: `${index + 2}번째 줄`, options: ['1번', '2번', '3번', '4번'], answer })) },
  '51': { drawing: true }, '64': { drawing: true, colors: true }, '75': { drawing: true },
  '76': { intro: '주스 색과 과일을 차례대로 연결해 보세요.', drawing: true },
  '79': { intro: '1시 35분, 12시 15분, 7시 55분, 10시 00분의 바늘을 시계에 직접 그려보세요.', drawing: true },
  '80': { drawing: true },
  '87': { intro: '빈 파이프 두 곳에 맞는 조각 번호를 골라보세요.', picks: [
    { prompt: '위쪽 빈 파이프', options: ['①번', '②번', '③번'] },
    { prompt: '아래쪽 빈 파이프', options: ['①번', '②번', '③번'] },
  ] },
  '89': { intro: '색이 없는 두 블록에 들어갈 조각을 골라보세요.', picks: [
    { prompt: '첫 번째 블록의 빈자리', options: ['파랑', '빨강', '주황', '초록', '노랑'], answer: '주황' },
    { prompt: '두 번째 블록의 빈자리', options: ['파랑', '빨강', '주황', '초록', '노랑'], answer: '초록' },
  ] },
  '97': { intro: '각 표지판의 뜻을 골라보세요.', picks: [
    { prompt: '1. 수영하는 사람', options: ['촬영금지', '흡연금지', '자전거 출입금지', '수영금지', '주차금지'], answer: '수영금지' },
    { prompt: '2. 사진기', options: ['촬영금지', '흡연금지', '자전거 출입금지', '수영금지', '주차금지'], answer: '촬영금지' },
    { prompt: '3. 담배', options: ['촬영금지', '흡연금지', '자전거 출입금지', '수영금지', '주차금지'], answer: '흡연금지' },
    { prompt: '4. P', options: ['촬영금지', '흡연금지', '자전거 출입금지', '수영금지', '주차금지'], answer: '주차금지' },
    { prompt: '5. 자전거', options: ['촬영금지', '흡연금지', '자전거 출입금지', '수영금지', '주차금지'], answer: '자전거 출입금지' },
  ] },
  '98': { intro: '두 장면의 흰색 빈자리에 알맞은 블록을 골라보세요.', picks: [
    { prompt: '위쪽 빈자리', options: ['파랑', '빨강', '주황', '초록', '노랑'], answer: '빨강' },
    { prompt: '아래쪽 빈자리', options: ['파랑', '빨강', '주황', '초록', '노랑'], answer: '파랑' },
  ] },
};
