import type { ActivityId } from './activities';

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

/*
  The PDF render assets were used only to audit the original worksheets. They are
  intentionally not shipped or displayed: each activity below is rendered as a
  native, accessible app interaction.
const worksheetImages: Record<string, ImageSourcePropType> = {
  '1': require('../../assets/images/worksheets/1-주의집중력.jpg'),
  '2': require('../../assets/images/worksheets/2-주의집중력.jpg'),
  '3': require('../../assets/images/worksheets/3-시공간능력.jpg'),
  '4': require('../../assets/images/worksheets/4-시공간능력.jpg'),
  '5': require('../../assets/images/worksheets/5-주의집중력.jpg'),
  '6': require('../../assets/images/worksheets/6-주의집중력.jpg'),
  '7': require('../../assets/images/worksheets/7-언어능력.jpg'),
  '8': require('../../assets/images/worksheets/8-시공간능력.jpg'),
  '8-1': require('../../assets/images/worksheets/8-1.jpg'),
  '10': require('../../assets/images/worksheets/10-주의집중력.jpg'),
  '11': require('../../assets/images/worksheets/11-주의집중력.jpg'),
  '12': require('../../assets/images/worksheets/12-회상활동.jpg'),
  '13': require('../../assets/images/worksheets/13-언어능력.jpg'),
  '14': require('../../assets/images/worksheets/14-언어능력.jpg'),
  '15': require('../../assets/images/worksheets/15-시공간능력.jpg'),
  '16': require('../../assets/images/worksheets/16-주의집중력.jpg'),
  '17': require('../../assets/images/worksheets/17-주의집중력.jpg'),
  '18': require('../../assets/images/worksheets/18-시공간능력.jpg'),
  '19': require('../../assets/images/worksheets/19-시공간능력.jpg'),
  '20': require('../../assets/images/worksheets/20-언어능력.jpg'),
  '21': require('../../assets/images/worksheets/21-주의집중력.jpg'),
  '24': require('../../assets/images/worksheets/24-주의집중력.jpg'),
  '25': require('../../assets/images/worksheets/25-시공간능력.jpg'),
  '26': require('../../assets/images/worksheets/26-언어능력.jpg'),
  '27': require('../../assets/images/worksheets/27-시공간능력.jpg'),
  '28': require('../../assets/images/worksheets/28-실행기능.jpg'),
  '29': require('../../assets/images/worksheets/29-시공간능력.jpg'),
  '30': require('../../assets/images/worksheets/30-실행기능.jpg'),
  '31': require('../../assets/images/worksheets/31-언어능력.jpg'),
  '32': require('../../assets/images/worksheets/32-시공간능력.jpg'),
  '33': require('../../assets/images/worksheets/33-시공간능력.jpg'),
  '34': require('../../assets/images/worksheets/34-회상활동.jpg'),
  '35': require('../../assets/images/worksheets/35-언어능력.jpg'),
  '36': require('../../assets/images/worksheets/36-시공간능력.jpg'),
  '38': require('../../assets/images/worksheets/38-주의집중럭.jpg'),
  '39': require('../../assets/images/worksheets/39-주의집중력.jpg'),
  '40': require('../../assets/images/worksheets/40-주의집중력.jpg'),
  '41': require('../../assets/images/worksheets/41-언어능력.jpg'),
  '42': require('../../assets/images/worksheets/42-실행기능.jpg'),
  '43': require('../../assets/images/worksheets/43-회상활동.jpg'),
  '44': require('../../assets/images/worksheets/44-시공간능력.jpg'),
  '45': require('../../assets/images/worksheets/45-주의집중력.jpg'),
  '46': require('../../assets/images/worksheets/46-언어능력.jpg'),
  '47': require('../../assets/images/worksheets/47-시공간능력.jpg'),
  '48': require('../../assets/images/worksheets/48-실행기능.jpg'),
  '49': require('../../assets/images/worksheets/49-주의집중력.jpg'),
  '50': require('../../assets/images/worksheets/50-주의집중력.jpg'),
  '51': require('../../assets/images/worksheets/51-시공간능력.jpg'),
  '52': require('../../assets/images/worksheets/52-실행기능.jpg'),
  '56': require('../../assets/images/worksheets/56-회상활동.jpg'),
  '57': require('../../assets/images/worksheets/57-언어능력.jpg'),
  '58': require('../../assets/images/worksheets/58-주의집중력.jpg'),
  '59': require('../../assets/images/worksheets/59-회상활동.jpg'),
  '60': require('../../assets/images/worksheets/60-언어능력.jpg'),
  '61': require('../../assets/images/worksheets/61-언어능력.jpg'),
  '62': require('../../assets/images/worksheets/62-실행기능.jpg'),
  '63': require('../../assets/images/worksheets/63-실행기능.jpg'),
  '64': require('../../assets/images/worksheets/64-시공간능력.jpg'),
  '65': require('../../assets/images/worksheets/65-주의집중력.jpg'),
  '67': require('../../assets/images/worksheets/67-실행기능.jpg'),
  '67-1': require('../../assets/images/worksheets/67-1.jpg'),
  '68': require('../../assets/images/worksheets/68-언어능력.jpg'),
  '71': require('../../assets/images/worksheets/71-실행기능.jpg'),
  '72': require('../../assets/images/worksheets/72-언어능력.jpg'),
  '73': require('../../assets/images/worksheets/73-실행기능.jpg'),
  '74': require('../../assets/images/worksheets/74-주의집중력.jpg'),
  '75': require('../../assets/images/worksheets/75-시공간능력.jpg'),
  '76': require('../../assets/images/worksheets/76-시공간능력.jpg'),
  '77': require('../../assets/images/worksheets/77-주의집중력.jpg'),
  '78': require('../../assets/images/worksheets/78-주의집중력.jpg'),
  '79': require('../../assets/images/worksheets/79-시공간능력.jpg'),
  '80': require('../../assets/images/worksheets/80-시공간능력.jpg'),
  '81': require('../../assets/images/worksheets/81-실행기능.jpg'),
  '82': require('../../assets/images/worksheets/82-언어능력.jpg'),
  '83': require('../../assets/images/worksheets/83-실행기능.jpg'),
  '84': require('../../assets/images/worksheets/84-시공간능력.jpg'),
  '85': require('../../assets/images/worksheets/85-회상활동.jpg'),
  '86': require('../../assets/images/worksheets/86-기억력.jpg'),
  '87': require('../../assets/images/worksheets/87-시공간능력.jpg'),
  '88': require('../../assets/images/worksheets/88-주의집중력.jpg'),
  '89': require('../../assets/images/worksheets/89-시공간능력.jpg'),
  '90': require('../../assets/images/worksheets/90-언어능력.jpg'),
  '91': require('../../assets/images/worksheets/91-실행기능.jpg'),
  '92': require('../../assets/images/worksheets/92-언어능력.jpg'),
  '93': require('../../assets/images/worksheets/93-회상활동.jpg'),
  '94': require('../../assets/images/worksheets/94-실행기능.jpg'),
  '95': require('../../assets/images/worksheets/95-주의집중력.jpg'),
  '96': require('../../assets/images/worksheets/96-실행기능.jpg'),
  '97': require('../../assets/images/worksheets/97-시공간능력.jpg'),
  '98': require('../../assets/images/worksheets/98-시공간능력.jpg'),
  '99': require('../../assets/images/worksheets/99-실행기능.jpg'),
  '100': require('../../assets/images/worksheets/100-주의집증력.jpg'),
  '101': require('../../assets/images/worksheets/101-실행기능.jpg'),
};
*/

const definitions: readonly WorksheetDefinition[] = [
  { sourceNumber: '1', order: 1, activityId: 'attention', title: '손가락 운동하기 · 1단계', instruction: '주먹을 쥐고 손을 펴는 동작을 천천히 따라 해보세요.', mode: 'draw' },
  { sourceNumber: '2', order: 2, activityId: 'attention', title: '손가락 운동하기 · 2단계', instruction: '왼손과 오른손 모양을 번갈아 따라 해보세요.', mode: 'draw' },
  { sourceNumber: '3', order: 3, activityId: 'spatial', title: '같은 모양끼리 선으로 연결하기', instruction: '다른 도형을 피해 같은 모양끼리 손가락으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '4', order: 4, activityId: 'spatial', title: '같은 그림의 그림자 찾기', instruction: '그림과 같은 그림자를 찾아 동그라미로 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '5', order: 5, activityId: 'attention', title: '가위바위보 색칠하기', instruction: '지는 손 그림을 찾아 같은 색으로 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '6', order: 6, activityId: 'attention', title: '고스톱 점수 계산하기', instruction: '영희가 모은 패를 보고 점수를 계산해 보세요.', mode: 'number' },
  { sourceNumber: '7', order: 7, activityId: 'language', title: '과일 이름 · 한글 단어', instruction: '그림 이름을 보고 빈칸에 알맞은 글자를 적어보세요.', mode: 'write' },
  { sourceNumber: '8', order: 8, activityId: 'spatial', title: '그림 스도쿠', instruction: '가로줄과 세로줄에 같은 그림이 겹치지 않게 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '8-1', order: 8.1, activityId: 'spatial', title: '그림 스도쿠 카드', instruction: '그림 조각을 보고 알맞은 칸을 찾아 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '10', order: 10, activityId: 'attention', title: '손가락 운동하기 · 3단계', instruction: '엄지와 손가락 모양을 차례대로 따라 해보세요.', mode: 'draw' },
  { sourceNumber: '11', order: 11, activityId: 'attention', title: '손가락 운동하기 · 4단계', instruction: '손가락 모양을 바꾸며 천천히 따라 해보세요.', mode: 'draw' },
  { sourceNumber: '12', order: 12, activityId: 'reminiscence', title: '기상예보 회상', instruction: '날씨 표를 보고 질문에 알맞은 날짜를 적어보세요.', mode: 'write' },
  { sourceNumber: '13', order: 13, activityId: 'language', title: '끝말잇기 · 김치', instruction: '마지막 글자로 시작하는 낱말을 이어 적어보세요.', mode: 'write' },
  { sourceNumber: '14', order: 14, activityId: 'language', title: '낱말 맞추기', instruction: '흩어진 글자를 이용해 낱말을 만들어 보세요.', mode: 'write' },
  { sourceNumber: '15', order: 15, activityId: 'spatial', title: '개미 악단 · 그림자 맞추기', instruction: '각 개미와 같은 그림자를 찾아 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '16', order: 16, activityId: 'attention', title: '그림 그리기 · 부채', instruction: '부채 그림을 원하는 색으로 칠해 보세요.', mode: 'draw' },
  { sourceNumber: '17', order: 17, activityId: 'attention', title: '덧셈 · 수리 인지', instruction: '그림과 숫자를 보고 덧셈 답을 적어보세요.', mode: 'number' },
  { sourceNumber: '18', order: 18, activityId: 'spatial', title: '미로찾기', instruction: '시작점에서 도착점까지 길을 손가락으로 따라가 보세요.', mode: 'draw' },
  { sourceNumber: '19', order: 19, activityId: 'spatial', title: '색상 패턴 연결하기', instruction: '위 색상 순서를 보고 빈 동그라미를 알맞게 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '20', order: 20, activityId: 'language', title: '연상 퀴즈 · 주방 도구', instruction: '질문과 답을 보고 연상되는 물건 이름을 적어보세요.', mode: 'write' },
  { sourceNumber: '21', order: 21, activityId: 'attention', title: '점선따라그리기 · 선긋기', instruction: '점선을 따라 그리세요.', mode: 'draw' },
  { sourceNumber: '24', order: 24, activityId: 'attention', title: '덧셈 - 선긋기', instruction: '같은 수를 가진 것끼리 선을 이어주세요.', mode: 'draw' },
  { sourceNumber: '25', order: 25, activityId: 'spatial', title: '색 점 연결하기', instruction: '왼쪽 예시를 보고 오른쪽 점을 같은 순서로 이어보세요.', mode: 'draw' },
  { sourceNumber: '26', order: 26, activityId: 'language', title: '문학 작품 맞추기', instruction: '글을 읽고 빈칸에 들어갈 낱말을 적어보세요.', mode: 'write' },
  { sourceNumber: '27', order: 27, activityId: 'spatial', title: '같은 그림의 그림자 찾기', instruction: '나무와 같은 그림자를 찾아 동그라미로 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '28', order: 28, activityId: 'sequence', title: '보이스피싱 예방하기', instruction: '문자 내용을 읽고 의심스러운 점을 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '29', order: 29, activityId: 'spatial', title: '색깔놀이 · 색칠하기', instruction: '위 예시와 같은 색으로 도형을 칠해 보세요.', mode: 'draw' },
  { sourceNumber: '30', order: 30, activityId: 'sequence', title: '숫자 세기', instruction: '빈 칸에 들어갈 숫자를 적어보세요.', mode: 'number' },
  { sourceNumber: '31', order: 31, activityId: 'language', title: '속담 맞추기', instruction: '그림을 보고 알맞은 속담을 완성해 보세요.', mode: 'write' },
  { sourceNumber: '32', order: 32, activityId: 'spatial', title: '시계 시간 읽기', instruction: '시계 바늘을 보고 빈칸에 시간을 적어보세요.', mode: 'number' },
  { sourceNumber: '33', order: 33, activityId: 'spatial', title: '선 따라 그리기', instruction: '왼쪽 선을 보고 오른쪽 점을 따라 같은 모양을 그려보세요.', mode: 'draw' },
  { sourceNumber: '34', order: 34, activityId: 'reminiscence', title: '유명 트로트 가수', instruction: '초성과 힌트를 보고 가수 이름을 적어보세요.', mode: 'write' },
  { sourceNumber: '35', order: 35, activityId: 'language', title: '음식 · 한글 단어', instruction: '음식 그림의 이름을 보고 빈칸을 채워보세요.', mode: 'write' },
  { sourceNumber: '36', order: 36, activityId: 'spatial', title: '알록달록 아이스크림', instruction: '아이스크림의 빈 부분에 색종이 조각처럼 색을 더해보세요.', mode: 'draw' },
  { sourceNumber: '38', order: 38, activityId: 'attention', title: '코끼리 차 - 선긋기', instruction: '아래 점을 이어 그림을 완성하여 주세요.', mode: 'draw' },
  { sourceNumber: '39', order: 39, activityId: 'attention', title: '과일 개수 세기', instruction: '과일을 하나씩 세고 빈칸에 개수를 적어보세요.', mode: 'number' },
  { sourceNumber: '40', order: 40, activityId: 'attention', title: '점선 따라 그리기 (꽃)', instruction: '꽃과 잎의 점선을 따라 그려 보세요.', mode: 'draw' },
  { sourceNumber: '41', order: 41, activityId: 'language', title: '끝말잇기 · 비빔밥', instruction: '마지막 글자로 시작하는 낱말을 이어 적어보세요.', mode: 'write' },
  { sourceNumber: '42', order: 42, activityId: 'sequence', title: '다른 재료 음식 찾기', instruction: '음식을 보고 다른 재료가 들어간 것을 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '43', order: 43, activityId: 'reminiscence', title: '문학 작품 맞추기', instruction: '그림과 글을 보고 답을 적어보세요.', mode: 'write' },
  { sourceNumber: '44', order: 44, activityId: 'spatial', title: '다른 물고기 찾기', instruction: '줄마다 다른 물고기를 찾아 동그라미로 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '45', order: 45, activityId: 'attention', title: '덧셈 - 선긋기', instruction: '같은 수를 가진 것끼리 선을 이어주세요.', mode: 'draw' },
  { sourceNumber: '46', order: 46, activityId: 'language', title: '미로찾기 · 문장 만들기', instruction: '이어진 딸기를 눌러 문장을 만들고 분홍색으로 칠해보세요.', mode: 'draw' },
  { sourceNumber: '47', order: 47, activityId: 'spatial', title: '손바닥 그리기', instruction: '내 손바닥 모양을 빈 판에 직접 그리고 색칠해 보세요.', mode: 'draw' },
  { sourceNumber: '48', order: 48, activityId: 'sequence', title: '도형 계산', instruction: '색깔에 맞는 숫자를 찾아 계산 결과를 적어보세요.', mode: 'number' },
  { sourceNumber: '49', order: 49, activityId: 'attention', title: '숫자를 색으로! 색깔 매칭', instruction: '위 숫자별 색깔을 보고 같은 번호 칸을 알맞게 칠해 보세요.', mode: 'draw' },
  { sourceNumber: '50', order: 50, activityId: 'attention', title: '뺄셈 - 선긋기', instruction: '같은 수를 가진 것끼리 선을 이어주세요.', mode: 'draw' },
  { sourceNumber: '51', order: 51, activityId: 'spatial', title: '세계여행 · 같은 그림 찾기', instruction: '같은 국기끼리 선으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '52', order: 52, activityId: 'sequence', title: '수 알아맞추기 · 숫자세기', instruction: '두 수 사이에 들어갈 숫자를 적어보세요.', mode: 'number' },
  { sourceNumber: '56', order: 56, activityId: 'reminiscence', title: '문학 작품 맞추기', instruction: '이야기를 읽고 문제의 답을 적어보세요.', mode: 'write' },
  { sourceNumber: '57', order: 57, activityId: 'language', title: '단어 맞추기 · 음절 채우기', instruction: '음식 그림을 보고 빠진 음절을 적어보세요.', mode: 'write' },
  { sourceNumber: '58', order: 58, activityId: 'attention', title: '잠자리 - 선긋기', instruction: '아래 그림을 숫자에 맞춰 선을 이어 주세요.', mode: 'draw' },
  { sourceNumber: '59', order: 59, activityId: 'reminiscence', title: '연상 퀴즈', instruction: '그림을 보고 연상되는 낱말을 적어보세요.', mode: 'write' },
  { sourceNumber: '60', order: 60, activityId: 'language', title: '자음과 모음으로 단어 만들기', instruction: '자음과 모음을 조합해 낱말을 만들어 보세요.', mode: 'write' },
  { sourceNumber: '61', order: 61, activityId: 'language', title: '끝말잇기 · 거북이', instruction: '마지막 글자로 시작하는 낱말을 이어 적어보세요.', mode: 'write' },
  { sourceNumber: '62', order: 62, activityId: 'sequence', title: '숫자세기', instruction: '호박에 비어 있는 숫자를 적어보세요.', mode: 'number' },
  { sourceNumber: '63', order: 63, activityId: 'sequence', title: '덧셈 · 계산하기', instruction: '양쪽 계산식을 보고 빈칸의 수를 적어보세요.', mode: 'number' },
  { sourceNumber: '64', order: 64, activityId: 'spatial', title: '색 점 따라 그리기', instruction: '왼쪽 그림을 보고 빈 동그라미를 같은 색으로 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '65', order: 65, activityId: 'attention', title: '점선따라그리기 · 선긋기', instruction: '점선을 따라 그리세요.', mode: 'draw' },
  { sourceNumber: '67', order: 67, activityId: 'sequence', title: '스도쿠 · 4×4', instruction: '가로줄과 세로줄에 같은 그림이 겹치지 않게 채워보세요.', mode: 'draw' },
  { sourceNumber: '67-1', order: 67.1, activityId: 'sequence', title: '스도쿠 · 4×4 카드', instruction: '그림 조각을 보고 알맞은 칸을 찾아 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '68', order: 68, activityId: 'language', title: '연상 퀴즈 · 국가', instruction: '그림을 보고 연상되는 나라 이름을 적어보세요.', mode: 'write' },
  { sourceNumber: '71', order: 71, activityId: 'sequence', title: '수 알아맞추기 · 숫자세기', instruction: '두 수 사이에 들어갈 숫자를 적어보세요.', mode: 'number' },
  { sourceNumber: '72', order: 72, activityId: 'language', title: '단어 맞추기 · 음절 채우기', instruction: '그림을 보고 빠진 음절을 적어보세요.', mode: 'write' },
  { sourceNumber: '73', order: 73, activityId: 'sequence', title: '색깔 코드 찾기', instruction: '숫자와 색 규칙을 보고 빈칸을 채워보세요.', mode: 'number' },
  { sourceNumber: '74', order: 74, activityId: 'attention', title: '색깔과 다른 단어 찾기', instruction: '글자의 뜻과 실제 색깔이 다른 단어를 찾아보세요.', mode: 'draw' },
  { sourceNumber: '75', order: 75, activityId: 'spatial', title: '점선 따라 그리기', instruction: '왼쪽 예시를 보고 오른쪽 점을 따라 같은 선을 그려보세요.', mode: 'draw' },
  { sourceNumber: '76', order: 76, activityId: 'spatial', title: '주스 · 색깔 찾기', instruction: '그림의 색과 같은 색을 찾아 선으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '77', order: 77, activityId: 'attention', title: '시골집 - 숫자세기', instruction: '아래 그림을 보고 빈 칸의 개수를 넣어주세요.', mode: 'number' },
  { sourceNumber: '78', order: 78, activityId: 'attention', title: '틀린그림찾기', instruction: '두 쌍의 그림에서 각각 다른 곳 9개를 찾아보세요.', mode: 'draw' },
  { sourceNumber: '79', order: 79, activityId: 'spatial', title: '시계 바늘 그리기', instruction: '시간을 보고 시계 바늘을 직접 그려보세요.', mode: 'draw' },
  { sourceNumber: '80', order: 80, activityId: 'spatial', title: '선 따라 그리기', instruction: '왼쪽 예시를 보고 오른쪽 점을 따라 같은 모양을 그려보세요.', mode: 'draw' },
  { sourceNumber: '81', order: 81, activityId: 'sequence', title: '뺄셈 · 계산하기', instruction: '계산식의 빈칸을 채우고 알맞은 글자를 찾아보세요.', mode: 'number' },
  { sourceNumber: '82', order: 82, activityId: 'language', title: '음식 재료 맞추기', instruction: '음식 재료와 이름을 선으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '83', order: 83, activityId: 'sequence', title: '숫자 색깔놀이 · 수리인지', instruction: '색깔 전구를 보고 숫자 순서를 적어보세요.', mode: 'number' },
  { sourceNumber: '84', order: 84, activityId: 'spatial', title: '색깔놀이 · 색칠하기', instruction: '예시와 같은 색으로 오각형을 칠해 보세요.', mode: 'draw' },
  { sourceNumber: '85', order: 85, activityId: 'reminiscence', title: '회상하기 · 마을', instruction: '두 마을 이름에 공통으로 들어갈 말을 적어보세요.', mode: 'write' },
  { sourceNumber: '86', order: 86, activityId: 'memory', title: '혹부리 영감', instruction: '이야기를 읽고 도깨비의 생각을 떠올려 보세요.', mode: 'write' },
  { sourceNumber: '87', order: 87, activityId: 'spatial', title: '파이프 라인 · 게임', instruction: '빈 칸에 맞는 파이프 그림을 찾아 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '88', order: 88, activityId: 'attention', title: '틀린 그림 찾기 · 도서관', instruction: '아래 그림을 보고 틀린 그림 5개를 찾아 주세요.', mode: 'draw' },
  { sourceNumber: '89', order: 89, activityId: 'spatial', title: '테트리스 게임', instruction: '색깔이 없는 블록의 알맞은 조각을 찾아 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '90', order: 90, activityId: 'language', title: '행동 · 한글 단어', instruction: '그림의 행동을 보고 낱말을 적어보세요.', mode: 'write' },
  { sourceNumber: '91', order: 91, activityId: 'sequence', title: '음식 자판기 · 계산하기', instruction: '주문 금액을 계산하고 거스름돈을 적어보세요.', mode: 'number' },
  { sourceNumber: '92', order: 92, activityId: 'language', title: '첫소리 보고 낱말 쓰기', instruction: '그림과 첫소리를 보고 알맞은 낱말을 적어보세요.', mode: 'write' },
  { sourceNumber: '93', order: 93, activityId: 'reminiscence', title: '윷놀이', instruction: '윷의 이름을 적고 백돌과 검은돌을 움직여 보세요.', mode: 'draw' },
  { sourceNumber: '94', order: 94, activityId: 'sequence', title: '대중교통 · 연산학습', instruction: '택시 요금과 받은 돈을 보고 거스름돈을 계산해 보세요.', mode: 'number' },
  { sourceNumber: '95', order: 95, activityId: 'attention', title: '틀린 그림 찾기 · 숲속', instruction: '아래 그림을 보고 틀린 그림 5개를 찾아 주세요.', mode: 'draw' },
  { sourceNumber: '96', order: 96, activityId: 'sequence', title: '주사위 게임', instruction: '시작점부터 끝 지점까지 길을 따라가 보세요.', mode: 'draw' },
  { sourceNumber: '97', order: 97, activityId: 'spatial', title: '표지판 알아 맞추기', instruction: '표지판과 알맞은 뜻을 선으로 이어보세요.', mode: 'draw' },
  { sourceNumber: '98', order: 98, activityId: 'spatial', title: '테트리스 게임', instruction: '빈 블록에 들어갈 알맞은 조각을 찾아 표시해 보세요.', mode: 'draw' },
  { sourceNumber: '99', order: 99, activityId: 'sequence', title: '음료수 자판기 · 계산하기', instruction: '주문 금액을 계산하고 거스름돈을 적어보세요.', mode: 'number' },
  { sourceNumber: '100', order: 100, activityId: 'attention', title: '틀린 그림 찾기 · 이발소', instruction: '두 그림을 보고 틀린 그림 10개를 찾아주세요.', mode: 'draw' },
  { sourceNumber: '101', order: 101, activityId: 'sequence', title: '커피숍 · 계산하기', instruction: '주문 금액을 계산하고 거스름돈을 적어보세요.', mode: 'number' },
];

function worksheetId(activityId: ActivityId, sourceNumber: string) {
  return `worksheet-${activityId}-${sourceNumber.replace('-', '-part-')}`;
}

export const worksheets: readonly Worksheet[] = definitions.map(definition => ({
  ...definition,
  id: worksheetId(definition.activityId, definition.sourceNumber),
}));

export function worksheetInteraction(worksheet: Worksheet): WorksheetInteraction {
  const title = worksheet.title;
  if (title.includes('손가락 운동')) return 'finger';
  if (title.includes('스도쿠')) return 'sudoku';
  if (worksheet.mode === 'number') return 'number';
  if (worksheet.mode === 'write') return worksheet.activityId === 'memory' || worksheet.activityId === 'reminiscence' ? 'story' : 'word';
  if (title.includes('색칠') || title.includes('색 점') || title.includes('색상 패턴') || title.includes('색깔놀이') || title.includes('부채')) return 'color';
  if (title.includes('그림자') || title.includes('틀린') || title.includes('다른 ') || title.includes('테트리스') || title.includes('파이프') || title.includes('표지판') || title.includes('재료')) return 'pick';
  return 'draw';
}

export function worksheetInteractionLabel(worksheet: Worksheet) {
  if (worksheet.sourceNumber === '46') return '글자 길 찾기';
  if (worksheet.sourceNumber === '82') return '선으로 잇기';
  const labels: Record<WorksheetInteraction, string> = {
    finger: '손가락 운동하기', draw: '손으로 그리기', pick: '답 고르기', color: '색 고르기', sudoku: '칸 채우기', word: '낱말 만들기', story: '이야기 적기', number: '숫자 입력하기',
  };
  return labels[worksheetInteraction(worksheet)];
}

export function worksheetsFor(activityId: ActivityId) {
  return worksheets.filter(worksheet => worksheet.activityId === activityId);
}

export function worksheetFor(id: string | undefined) {
  return worksheets.find(worksheet => worksheet.id === id);
}
