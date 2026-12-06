import type { ActivityId } from './activities';
import { literatureInstruction } from './literatureClues';
import { foodWordInstruction, proverbInstruction } from './wordChoiceRounds';
import { syllableWordInstruction } from './syllableWords';
import { actionInstruction } from './actionScenes';
import { initialSoundInstruction } from './initialSoundWords';

export type WorksheetMode = 'draw' | 'write' | 'number';
export type WorksheetInteraction = 'finger' | 'draw' | 'pick' | 'color' | 'sudoku' | 'word' | 'story' | 'number';
export type Worksheet = {
  id: string;
  sourceNumber: string;
  order: number;
  activityId: ActivityId;
  title: string;
  instruction: string;
  mode: WorksheetMode;
};

type WorksheetDefinition = Omit<Worksheet, 'id'>;

const definitions: readonly WorksheetDefinition[] = [
  { sourceNumber: '3', order: 3, activityId: 'spatial', title: '같은 모양끼리 선으로 연결하기', instruction: '다른 도형을 피해 같은 모양끼리 손가락으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '4', order: 4, activityId: 'spatial', title: '같은 그림의 그림자 찾기', instruction: '그림과 같은 그림자를 보기에서 골라보세요.', mode: 'draw' },
  { sourceNumber: '5', order: 5, activityId: 'attention', title: '가위바위보 색칠하기', instruction: '지는 손 그림을 찾아 같은 색으로 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '6', order: 6, activityId: 'attention', title: '고스톱 점수 계산하기', instruction: '영희가 모은 패를 보고 점수를 계산해 보세요.', mode: 'number' },
  { sourceNumber: '7', order: 7, activityId: 'language', title: '과일 이름 · 한글 단어', instruction: '그림 이름을 보고 빈칸에 알맞은 글자를 적어보세요.', mode: 'write' },
  { sourceNumber: '8', order: 8, activityId: 'spatial', title: '그림 스도쿠', instruction: '빈칸에 들어갈 그림을 보기에서 골라보세요. 가로줄, 세로줄, 작은 네모 안에 같은 그림이 겹치면 안 돼요.', mode: 'draw' },
  { sourceNumber: '12', order: 12, activityId: 'reminiscence', title: '기상예보 회상', instruction: '날씨 표를 보고 질문에 알맞은 날짜를 보기에서 골라보세요.', mode: 'write' },
  { sourceNumber: '13', order: 13, activityId: 'language', title: '끝말잇기', instruction: '마지막 글자로 시작하는 낱말을 보기에서 골라 이어보세요.', mode: 'write' },
  { sourceNumber: '14', order: 14, activityId: 'language', title: '낱말 맞추기', instruction: '그림을 보고 글자판에서 두 글자를 골라 이름을 만들어 보세요.', mode: 'write' },
  { sourceNumber: '15', order: 15, activityId: 'spatial', title: '그림자 맞추기', instruction: '그림과 알맞은 그림자를 찾아 이어보세요.', mode: 'draw' },
  { sourceNumber: '17', order: 17, activityId: 'attention', title: '덧셈 · 수리 인지', instruction: '그림과 숫자를 보고 보기에서 답을 골라보세요.', mode: 'number' },
  { sourceNumber: '18', order: 18, activityId: 'spatial', title: '미로찾기', instruction: '네 미로를 출발점부터 도착점까지 벽을 피하며 손가락으로 그려보세요.', mode: 'draw' },
  { sourceNumber: '20', order: 20, activityId: 'language', title: '연상 퀴즈 · 주방 도구', instruction: '질문과 답을 보고 알맞은 물건 이름을 보기에서 골라보세요.', mode: 'write' },
  { sourceNumber: '24', order: 24, activityId: 'attention', title: '덧셈식과 답 연결하기', instruction: '같은 수를 가진 것끼리 선을 이어주세요.', mode: 'draw' },
  { sourceNumber: '25', order: 25, activityId: 'spatial', title: '색 점 연결하기', instruction: '세 그림을 한 장씩 보며 1번부터 7번까지 순서대로 손가락으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '26', order: 26, activityId: 'language', title: '문학 작품 맞추기', instruction: literatureInstruction, mode: 'write' },
  { sourceNumber: '27', order: 27, activityId: 'spatial', title: '나무 그림자 찾기', instruction: '나무와 같은 그림자를 찾아 눌러보세요.', mode: 'draw' },
  { sourceNumber: '30', order: 30, activityId: 'sequence', title: '숫자 세기', instruction: '빈 칸에 들어갈 숫자를 보기에서 골라보세요.', mode: 'number' },
  { sourceNumber: '31', order: 31, activityId: 'language', title: '속담 맞추기', instruction: proverbInstruction, mode: 'write' },
  { sourceNumber: '32', order: 32, activityId: 'spatial', title: '시계 시간 읽기', instruction: '시계 바늘을 보고 시와 분을 보기에서 골라보세요.', mode: 'number' },
  { sourceNumber: '33', order: 33, activityId: 'spatial', title: '선 따라 그리기', instruction: '위 예시를 보고 아래 점판에 같은 모양을 그려보세요.', mode: 'draw' },
  { sourceNumber: '34', order: 34, activityId: 'reminiscence', title: '유명 트로트 가수', instruction: '글자와 노래 제목을 보고 가수 이름을 골라보세요.', mode: 'write' },
  { sourceNumber: '35', order: 35, activityId: 'language', title: '음식 · 한글 단어', instruction: foodWordInstruction, mode: 'write' },
  { sourceNumber: '39', order: 39, activityId: 'attention', title: '개수 세기', instruction: '그림을 하나씩 세고 보기에서 개수를 골라보세요.', mode: 'number' },
  { sourceNumber: '42', order: 42, activityId: 'sequence', title: '다른 재료 음식 찾기', instruction: '음식과 이름을 선으로 잇고, 주재료가 다른 음식을 보기에서 골라보세요.', mode: 'draw' },
  { sourceNumber: '43', order: 43, activityId: 'reminiscence', title: '문학 작품 맞추기', instruction: '그림과 짧은 글을 보고 알맞은 답을 골라보세요.', mode: 'write' },
  { sourceNumber: '44', order: 44, activityId: 'spatial', title: '다른 물고기 찾기', instruction: '줄마다 다른 방향으로 헤엄치는 물고기를 보기에서 골라보세요.', mode: 'draw' },
  { sourceNumber: '45', order: 45, activityId: 'attention', title: '합이 같은 덧셈식 연결하기', instruction: '같은 수를 가진 것끼리 선을 이어주세요.', mode: 'draw' },
  { sourceNumber: '46', order: 46, activityId: 'language', title: '속담 만들기', instruction: '이어진 글자들을 차례로 눌러 속담을 만들어보세요.', mode: 'draw' },
  { sourceNumber: '48', order: 48, activityId: 'sequence', title: '도형 계산', instruction: '색깔에 맞는 숫자를 찾아 계산 결과를 보기에서 골라보세요.', mode: 'number' },
  { sourceNumber: '49', order: 49, activityId: 'attention', title: '숫자를 색으로! 색깔 매칭', instruction: '위 숫자별 색깔을 보고 같은 번호 칸을 알맞게 칠해 보세요.', mode: 'draw' },
  { sourceNumber: '50', order: 50, activityId: 'attention', title: '뺄셈 - 선긋기', instruction: '같은 수를 가진 것끼리 선을 이어주세요.', mode: 'draw' },
  { sourceNumber: '51', order: 51, activityId: 'spatial', title: '세계여행 · 같은 그림 찾기', instruction: '같은 국기끼리 선으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '52', order: 52, activityId: 'sequence', title: '수 알아맞추기 · 숫자세기', instruction: '두 수 사이에 들어갈 숫자를 보기에서 골라보세요.', mode: 'number' },
  { sourceNumber: '57', order: 57, activityId: 'language', title: '단어 맞추기 · 음절 채우기', instruction: '음식 그림을 보고 빠진 글자를 보기에서 골라보세요.', mode: 'write' },
  { sourceNumber: '59', order: 59, activityId: 'reminiscence', title: '연상 퀴즈', instruction: '그림을 보고 옛 물건 이름을 골라보세요.', mode: 'write' },
  { sourceNumber: '60', order: 60, activityId: 'language', title: '자음과 모음으로 단어 만들기', instruction: syllableWordInstruction, mode: 'write' },
  { sourceNumber: '62', order: 62, activityId: 'sequence', title: '숫자세기', instruction: '호박에 비어 있는 숫자를 보기에서 골라보세요.', mode: 'number' },
  { sourceNumber: '63', order: 63, activityId: 'sequence', title: '덧셈 · 계산하기', instruction: '양쪽 계산식을 보고 빈칸의 수를 보기에서 골라보세요.', mode: 'number' },
  { sourceNumber: '64', order: 64, activityId: 'spatial', title: '색 점 따라 그리기', instruction: '왼쪽 그림을 보고 빈 동그라미를 같은 색으로 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '67', order: 67, activityId: 'sequence', title: '스도쿠 · 4×4', instruction: '가로줄과 세로줄에 같은 그림이 겹치지 않게 보기에서 골라보세요.', mode: 'draw' },
  { sourceNumber: '68', order: 68, activityId: 'language', title: '연상 퀴즈 · 국가', instruction: '그림을 보고 연상되는 나라 이름을 적어보세요.', mode: 'write' },
  { sourceNumber: '71', order: 71, activityId: 'sequence', title: '일정한 간격으로 수 세기', instruction: '두 수 사이에 들어갈 숫자를 보기에서 골라보세요.', mode: 'number' },
  { sourceNumber: '73', order: 73, activityId: 'sequence', title: '색깔 코드 찾기', instruction: '숫자와 색 규칙을 보고 보기에서 코드를 골라보세요.', mode: 'number' },
  { sourceNumber: '74', order: 74, activityId: 'attention', title: '색깔과 다른 단어 찾기', instruction: '글자의 뜻과 실제 색깔이 다른 단어를 찾아보세요.', mode: 'draw' },
  { sourceNumber: '75', order: 75, activityId: 'spatial', title: '점선 따라 그리기', instruction: '왼쪽 예시를 보고 오른쪽 점을 따라 같은 선을 그려보세요.', mode: 'draw' },
  { sourceNumber: '76', order: 76, activityId: 'spatial', title: '주스 · 색깔 찾기', instruction: '그림의 색과 같은 색을 찾아 선으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '78', order: 78, activityId: 'attention', title: '틀린그림찾기', instruction: '두 쌍의 그림에서 각각 다른 곳 9개를 찾아보세요.', mode: 'draw' },
  { sourceNumber: '79', order: 79, activityId: 'spatial', title: '시계 바늘 그리기', instruction: '시간을 보고 시계 바늘을 직접 그려보세요.', mode: 'draw' },
  { sourceNumber: '80', order: 80, activityId: 'spatial', title: '점과 점을 이어 모양 그리기', instruction: '왼쪽 예시를 보고 오른쪽 점을 따라 같은 모양을 그려보세요.', mode: 'draw' },
  { sourceNumber: '81', order: 81, activityId: 'sequence', title: '뺄셈 · 계산하기', instruction: '계산식의 답을 보기에서 고르고 알맞은 글자를 찾아보세요.', mode: 'number' },
  { sourceNumber: '82', order: 82, activityId: 'language', title: '음식 재료 맞추기', instruction: '음식 재료와 이름을 선으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '83', order: 83, activityId: 'sequence', title: '숫자 색깔놀이 · 수리인지', instruction: '전구를 왼쪽부터 보고 각 색에 맞는 숫자를 보기에서 골라보세요.', mode: 'number' },
  { sourceNumber: '85', order: 85, activityId: 'reminiscence', title: '회상하기 · 마을', instruction: '두 장소 이름에 공통으로 들어갈 말을 골라보세요.', mode: 'write' },
  { sourceNumber: '87', order: 87, activityId: 'spatial', title: '파이프 라인 · 게임', instruction: '빈칸에 들어갈 파이프 조각을 보기에서 골라보세요.', mode: 'draw' },
  { sourceNumber: '88', order: 88, activityId: 'attention', title: '틀린 그림 찾기 · 도서관', instruction: '두 그림을 비교하고 다른 곳 5개를 찾아 주세요.', mode: 'draw' },
  { sourceNumber: '89', order: 89, activityId: 'spatial', title: '테트리스', instruction: '빈자리에 모양이 맞는 조각을 보기에서 골라보세요.', mode: 'draw' },
  { sourceNumber: '90', order: 90, activityId: 'language', title: '행동 · 한글 단어', instruction: actionInstruction, mode: 'write' },
  { sourceNumber: '92', order: 92, activityId: 'language', title: '첫소리 보고 낱말 쓰기', instruction: initialSoundInstruction, mode: 'write' },
  { sourceNumber: '93', order: 93, activityId: 'reminiscence', title: '윷놀이', instruction: '윷 이름을 고른 뒤 흰 말과 검은 말을 옮겨보세요.', mode: 'draw' },
  { sourceNumber: '95', order: 95, activityId: 'attention', title: '틀린 그림 찾기 · 숲속', instruction: '두 그림을 비교하고 다른 곳 5개를 찾아 주세요.', mode: 'draw' },
  { sourceNumber: '97', order: 97, activityId: 'spatial', title: '표지판 알아 맞추기', instruction: '표지판과 알맞은 뜻을 선으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '98', order: 98, activityId: 'spatial', title: '테트리스 · 돌린 블록 찾기', instruction: '빈자리에 맞게 돌린 블록의 모양을 보기에서 골라보세요.', mode: 'draw' },
  { sourceNumber: '100', order: 100, activityId: 'attention', title: '틀린 그림 찾기 · 이발소', instruction: '두 그림을 보고 틀린 그림 10개를 찾아주세요.', mode: 'draw' },
];

function worksheetId(activityId: ActivityId, sourceNumber: string) {
  return `worksheet-${activityId}-${sourceNumber.replace('-', '-part-')}`;
}

const retiredSources = new Set([
  'sequence:42', 'sequence:62',
  'spatial:27', 'spatial:44', 'spatial:51', 'spatial:75', 'spatial:76', 'spatial:80', 'spatial:97', 'spatial:98',
  'language:7', 'language:14', 'language:20', 'language:26', 'language:35', 'language:57', 'language:60',
  'language:68', 'language:82', 'language:90',
  'attention:24', 'attention:45', 'attention:50', 'attention:88', 'attention:95', 'attention:100',
  'reminiscence:85',
]);

export const worksheets: readonly Worksheet[] = definitions.filter(definition =>
  !retiredSources.has(`${definition.activityId}:${definition.sourceNumber}`)).map(definition => ({
  ...definition,
  id: worksheetId(definition.activityId, definition.sourceNumber),
}));

export function worksheetInteraction(worksheet: Worksheet): WorksheetInteraction {
  const title = worksheet.title;
  if (worksheet.activityId === 'reminiscence') return 'pick';
  if (['31', '35', '57', '60', '90'].includes(worksheet.sourceNumber)) return 'pick';
  if (worksheet.activityId === 'spatial' && ['3', '15', '25', '51', '76', '97'].includes(worksheet.sourceNumber)) return 'draw';
  if (title.includes('손가락 운동')) return 'finger';
  if (title.includes('스도쿠')) return 'sudoku';
  if (worksheet.mode === 'number') return 'number';
  if (worksheet.mode === 'write') return worksheet.activityId === 'memory' ? 'story' : 'word';
  if (title.includes('색칠') || title.includes('색 점') || title.includes('색상 패턴') || title.includes('색깔놀이') || title.includes('부채')) return 'color';
  if (title.includes('그림자') || title.includes('틀린') || title.includes('다른 ') || title.includes('테트리스') || title.includes('파이프') || title.includes('표지판') || title.includes('재료')) return 'pick';
  return 'draw';
}

export function worksheetInteractionLabel(worksheet: Worksheet) {
  if (worksheet.sourceNumber === '93') return '윷 고르고 말 옮기기';
  if (worksheet.activityId === 'reminiscence') return '보기에서 고르기';
  if (['13', '20', '26', '31', '35', '57', '60', '90'].includes(worksheet.sourceNumber)) return '보기에서 고르기';
  if (worksheet.sourceNumber === '46') return '글자 길 찾기';
  if (worksheet.sourceNumber === '82') return '선으로 잇기';
  if (worksheet.activityId === 'spatial' && ['3', '15', '25', '51', '76', '97'].includes(worksheet.sourceNumber)) return '선으로 잇기';
  const labels: Record<WorksheetInteraction, string> = {
    finger: '손가락 운동하기', draw: '손으로 그리기', pick: '답 고르기', color: '색 고르기', sudoku: '칸 채우기', word: '낱말 만들기', story: '이야기 적기', number: '보기에서 고르기',
  };
  return labels[worksheetInteraction(worksheet)];
}

export function worksheetsFor(activityId: ActivityId) {
  return worksheets.filter(worksheet => worksheet.activityId === activityId);
}

export function worksheetFor(id: string | undefined) {
  return worksheets.find(worksheet => worksheet.id === id);
}
