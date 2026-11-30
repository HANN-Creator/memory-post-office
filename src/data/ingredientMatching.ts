type IngredientPicture = { name: string; symbol?: string };
export type IngredientMatch = { pictures: readonly IngredientPicture[]; names: readonly string[] };

export const ingredientMatchInstruction = '왼쪽 그림을 보고 오른쪽의 이름까지 선을 그어 보세요.';

export const originalIngredientMatch: IngredientMatch = {
  pictures: ['오이', '완두콩', '양파', '당근'].map(name => ({ name })),
  names: ['완두콩', '오이', '당근', '양파'],
};

const ingredients = [
  ['오이', '🥒'], ['완두콩', '🫛'], ['양파', '🧅'], ['당근', '🥕'],
  ['감자', '🥔'], ['고구마', '🍠'], ['옥수수', '🌽'], ['가지', '🍆'], ['토마토', '🍅'], ['고추', '🌶️'],
  ['파프리카', '🫑'], ['배추', '🥬'], ['브로콜리', '🥦'], ['마늘', '🧄'], ['버섯', '🍄'], ['호박', '🎃'],
  ['사과', '🍎'], ['배', '🍐'], ['감귤', '🍊'], ['딸기', '🍓'], ['포도', '🍇'], ['수박', '🍉'],
  ['바나나', '🍌'], ['복숭아', '🍑'], ['레몬', '🍋'], ['키위', '🥝'], ['파인애플', '🍍'],
  ['망고', '🥭'], ['체리', '🍒'], ['멜론', '🍈'], ['블루베리', '🫐'], ['아보카도', '🥑'],
  ['달걀', '🥚'], ['새우', '🦐'], ['오징어', '🦑'], ['문어', '🐙'], ['생선', '🐟'], ['소고기', '🥩'], ['닭고기', '🍗'],
  ['치즈', '🧀'], ['버터', '🧈'], ['꿀', '🍯'], ['소금', '🧂'], ['땅콩', '🥜'], ['밤', '🌰'],
  ['쌀', '🍚'], ['콩', '🫘'], ['우유', '🥛'],
] as const;

export const ingredientPictures: readonly IngredientPicture[] = ingredients.map(([name, symbol]) => ({ name, symbol }));
