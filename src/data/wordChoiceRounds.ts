import { foodWordEntries } from './foodWordEntries';
import { practiceLevel, type PracticeLevel } from './practiceSequence';

type SymbolPictures = { kind: 'symbols'; symbols: readonly string[] };
type AtlasPictures = { kind: 'atlas'; source: string; indices: readonly number[] };
type Blank = { answer: string; options: readonly string[] };
type Segment = string | Blank;

export type WordChoiceRound = {
  kind: 'word-choices';
  topic: 'proverb' | 'food';
  prompt: string;
  sentence: string;
  segments: readonly Segment[];
  pictures: SymbolPictures | AtlasPictures;
  hint?: string;
  alternateColor: boolean;
};

type ProverbEntry = readonly [
  before: string, first: string, middle: string, second: string, after: string,
  firstWrong: readonly [string, string], secondWrong: readonly [string, string], pictures: readonly [string, string],
];

export const proverbInstruction = '그림과 속담을 보고 빈칸에 들어갈 말을 보기에서 골라보세요.';
export const foodWordInstruction = '음식 그림을 보고 빈칸에 들어갈 글자를 보기에서 골라보세요.';

const proverbs: readonly ProverbEntry[] = [
  ['', '소', ' 잃고 ', '외양간', ' 고친다.', ['말', '닭'], ['창고', '대문'], ['🐂', '🛖']],
  ['', '가재', '는 ', '게', ' 편이라.', ['잔치', '달팽이'], ['새우', '조개'], ['🦞', '🦀']],
  ['낮말은 ', '새', '가 듣고 밤말은 ', '쥐', '가 듣는다.', ['개', '소'], ['새', '고양이'], ['🐦', '🐁']],
  ['', '티끌', ' 모아 ', '태산', '.', ['눈물', '한숨'], ['강물', '구름'], ['🪨', '⛰️']],
  ['', '등잔', ' 밑이 ', '어둡다', '.', ['우물', '마루'], ['밝다', '깊다'], ['🪔', '🌑']],
  ['', '돌다리', '도 ', '두들겨', ' 보고 건너라.', ['나무판', '울타리'], ['둘러', '올려'], ['🌉', '🪨']],
  ['', '원숭이', '도 나무에서 ', '떨어진다', '.', ['다람쥐', '고양이'], ['숨는다', '잠든다'], ['🐒', '🌳']],
  ['아니 땐 ', '굴뚝', '에 ', '연기', ' 나랴.', ['아궁이', '난로'], ['구름', '바람'], ['🏠', '💨']],
  ['', '꿩', ' 대신 ', '닭', '.', ['참새', '오리'], ['거위', '제비'], ['🐦', '🐔']],
  ['', '윗물', '이 맑아야 ', '아랫물', '이 맑다.', ['빗물', '수돗물'], ['바닷물', '눈물'], ['🏞️', '💧']],
  ['세 살 ', '버릇', ' ', '여든', '까지 간다.', ['걸음', '울음'], ['마흔', '쉰'], ['👶', '👵']],
  ['', '지렁이', '도 밟으면 ', '꿈틀', '한다.', ['개미', '나비'], ['깜짝', '활짝'], ['🪱', '👟']],
  ['', '시작', '이 ', '반', '이다.', ['계획', '연습'], ['전부', '끝'], ['🏁', '🌓']],
  ['가까운 ', '이웃', '이 먼 ', '친척', '보다 낫다.', ['친구', '손님'], ['동생', '어른'], ['🏘️', '👪']],
  ['가는 ', '말', '이 고와야 오는 말이 ', '곱다', '.', ['길', '글'], ['빠르다', '길다'], ['🗣️', '💬']],
  ['남의 ', '떡', '이 더 ', '커', ' 보인다.', ['밥', '빵'], ['작아', '길어'], ['🍡', '👀']],
  ['', '그림', '의 ', '떡', '.', ['종이', '사진'], ['밥', '죽'], ['🖼️', '🍡']],
  ['', '배', '보다 ', '배꼽', '이 더 크다.', ['손', '발'], ['손톱', '눈썹'], ['📦', '🎀']],
  ['빈 ', '수레', '가 ', '요란', '하다.', ['그릇', '자루'], ['조용', '단정'], ['🛒', '🔔']],
  ['말 한마디에 천 냥 ', '빚', '도 ', '갚는다', '.', ['돈', '값'], ['번다', '모은다'], ['🗣️', '🪙']],
  ['', '공든 탑', '이 ', '무너지랴', '.', ['빈집', '헌 다리'], ['높아지랴', '넓어지랴'], ['🧱', '🏯']],
  ['', '서당', ' 개 삼 년이면 ', '풍월', '을 읊는다.', ['마당', '장터'], ['노래', '이름'], ['🐕', '📜']],
  ['', '금강산', '도 ', '식후경', '.', ['한라산', '설악산'], ['일석이조', '유유자적'], ['⛰️', '🍚']],
  ['', '하늘', '의 ', '별', ' 따기.', ['땅', '숲'], ['꽃', '열매'], ['🌌', '⭐']],
  ['', '콩', ' 심은 데 콩 나고 ', '팥', ' 심은 데 팥 난다.', ['밤', '벼'], ['보리', '밀'], ['🌱', '🫘']],
  ['', '백지장', '도 ', '맞들면', ' 낫다.', ['이불', '책상'], ['접으면', '내리면'], ['📄', '🤝']],
  ['목마른 사람이 ', '우물', ' ', '판다', '.', ['강', '연못'], ['메운다', '옮긴다'], ['💧', '🪣']],
  ['뛰는 놈 위에 ', '나는', ' 놈 ', '있다', '.', ['걷는', '서는'], ['없다', '간다'], ['🏃', '🐦']],
  ['급할수록 ', '돌아', ' ', '가라', '.', ['빨리', '멀리'], ['서라', '쉬라'], ['↪️', '🚶']],
  ['', '우물', ' 안 ', '개구리', '.', ['동굴', '나무'], ['거북이', '메뚜기'], ['🪣', '🐸']],
  ['', '고래', ' 싸움에 ', '새우', ' 등 터진다.', ['상어', '문어'], ['오징어', '가재'], ['🐋', '🦐']],
  ['', '고양이', '에게 ', '생선', '을 맡긴다.', ['강아지', '토끼'], ['콩', '사과'], ['🐈', '🐟']],
  ['개천에서 ', '용', ' ', '난다', '.', ['학', '백조'], ['잔다', '운다'], ['🏞️', '🐉']],
  ['', '소 귀', '에 ', '경', ' 읽기.', ['말 귀', '개 귀'], ['편지', '책'], ['🐂', '📖']],
  ['', '개구리', ' 올챙이 적 생각 ', '못 한다', '.', ['거북이', '도마뱀'], ['잘 한다', '늘 한다'], ['🐸', '💭']],
  ['누워서 ', '떡', ' ', '먹기', '.', ['밥', '빵'], ['썰기', '굽기'], ['😴', '🍡']],
  ['울며 ', '겨자', ' ', '먹기', '.', ['고추', '생강'], ['갈기', '빻기'], ['😢', '🥄']],
  ['', '도토리', ' ', '키', ' 재기.', ['밤', '호두'], ['값', '수'], ['🌰', '📏']],
  ['', '산', ' 넘어 ', '산', '.', ['강', '들'], ['들', '골'], ['⛰️', '🏔️']],
  ['가는 ', '날', '이 ', '장날', '이다.', ['길', '차'], ['명절', '주말'], ['📅', '🛒']],
  ['', '우물을', ' 파도 ', '한 우물', '을 파라.', ['논두렁을', '구덩이를'], ['여러 곳', '두 곳'], ['🪣', '⛏️']],
  ['', '쇠뿔', '도 단김에 ', '빼라', '.', ['뿔피리', '말굽'], ['넣어라', '두어라'], ['🐂', '🔥']],
  ['', '낫', ' 놓고 ', '기역', ' 자도 모른다.', ['호미', '곡괭이'], ['니은', '디귿'], ['🌾', '🔤']],
  ['', '천 리 길', '도 ', '한 걸음', '부터.', ['큰 다리', '긴 강물'], ['한 노래', '한 차례'], ['🛤️', '👣']],
  ['', '핑계', ' 없는 ', '무덤', '이 없다.', ['약속', '농담'], ['담장', '잔치'], ['💬', '🪦']],
  ['', '원수', '는 ', '외나무다리', '에서 만난다.', ['벗', '이웃'], ['골목길', '장터'], ['🤝', '🌉']],
  ['', '까마귀', ' 날자 ', '배', ' 떨어진다.', ['까치', '참새'], ['사과', '감'], ['🐦‍⬛', '🍐']],
  ['귀에 걸면 ', '귀걸이', ' 코에 걸면 ', '코걸이', '.', ['목걸이', '팔찌'], ['허리띠', '단추'], ['👂', '👃']],
  ['', '바늘', ' 가는 데 ', '실', ' 간다.', ['가위', '골무'], ['끈', '천'], ['🪡', '🧵']],
  ['', '낙숫물', '이 ', '댓돌', '을 뚫는다.', ['눈송이', '먼지'], ['장작', '흙벽'], ['💧', '🪨']],
];

export const proverbSentences = proverbs.map(([before, first, middle, second, after]) => before + first + middle + second + after);

function blank(answer: string, distractors: readonly string[], order: number): Blank {
  const options = [...distractors];
  options.splice(order % (options.length + 1), 0, answer);
  return { answer, options };
}

export function proverbRound(number: number, level: PracticeLevel = practiceLevel(number)): WordChoiceRound {
  const index = Math.floor((number - 1) / 2) % proverbs.length;
  const [before, first, middle, second, after, firstWrong, secondWrong, pictures] = proverbs[index];
  const firstBlank = number % 2 === 1;
  const secondBlank = !firstBlank;
  return {
    kind: 'word-choices',
    topic: 'proverb',
    prompt: proverbInstruction,
    sentence: before + first + middle + second + after,
    segments: [before, firstBlank ? blank(first, firstWrong, number) : first, middle,
      secondBlank ? blank(second, secondWrong, number + 1) : second, after],
    pictures: index < 2 ? { kind: 'atlas', source: '31', indices: [index * 2, index * 2 + 1] } : { kind: 'symbols', symbols: pictures },
    alternateColor: index % 2 === 1,
  };
}

export function foodWordRound(number: number, level: PracticeLevel = practiceLevel(number)): WordChoiceRound {
  const index = (number - 1) % foodWordEntries.length;
  const [word, missing, distractors, pictures, hint] = foodWordEntries[index];
  return {
    kind: 'word-choices',
    topic: 'food',
    prompt: foodWordInstruction,
    sentence: word,
    segments: [word.slice(0, missing), blank(word[missing], distractors, number), word.slice(missing + 1)],
    pictures: typeof pictures === 'number' ? { kind: 'atlas', source: '35', indices: [pictures] } : { kind: 'symbols', symbols: pictures },
    hint: level === 3 ? undefined : level === 2 ? hint?.split(/[.!?]/u)[0] : hint,
    alternateColor: false,
  };
}
