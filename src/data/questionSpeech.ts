const digits = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
const letterNames: Record<string, string> = {
  ㄱ: '기역', ㄲ: '쌍기역', ㄴ: '니은', ㄷ: '디귿', ㄸ: '쌍디귿', ㄹ: '리을', ㅁ: '미음',
  ㅂ: '비읍', ㅃ: '쌍비읍', ㅅ: '시옷', ㅆ: '쌍시옷', ㅇ: '이응', ㅈ: '지읒', ㅉ: '쌍지읒',
  ㅊ: '치읓', ㅋ: '키읔', ㅌ: '티읕', ㅍ: '피읖', ㅎ: '히읗',
  ㅏ: '아', ㅐ: '애', ㅑ: '야', ㅒ: '얘', ㅓ: '어', ㅔ: '에', ㅕ: '여', ㅖ: '예', ㅗ: '오',
  ㅘ: '와', ㅙ: '왜', ㅚ: '외', ㅛ: '요', ㅜ: '우', ㅝ: '워', ㅞ: '웨', ㅟ: '위', ㅠ: '유', ㅡ: '으', ㅢ: '의', ㅣ: '이',
};

function speakNumber(number: string) {
  const value = Number(number);
  if (value === 0) return '영';
  if (value > 999) return number;
  const hundreds = Math.floor(value / 100);
  const tens = Math.floor(value / 10) % 10;
  return `${hundreds ? `${hundreds > 1 ? digits[hundreds] : ''}백` : ''}${tens ? `${tens > 1 ? digits[tens] : ''}십` : ''}${digits[value % 10]}`;
}

export function questionSpeech(...parts: (string | undefined)[]) {
  const sentences = parts.map(part => part?.trim()).filter((part): part is string => !!part);
  return [...new Set(sentences)].map(sentence => /[.!?]$/.test(sentence) ? sentence : `${sentence}.`).join(' ');
}

export function normalizeQuestionSpeech(text: string) {
  return text
    .replace(/(\d+)(?:-(\d+))?\s*번(?!째)/g, (_, main: string, part?: string) =>
      part ? `${speakNumber(main)} 다시 ${speakNumber(part)} 번` : `${speakNumber(main)} 번`)
    .replace(/[①-⑳](?:번)?/g, symbol => `${speakNumber(String(symbol.charCodeAt(0) - 0x245f))} 번`)
    .replace(/[□○]{1,}/g, ' 빈칸 ')
    .replace(/[ㄱ-ㅎㅏ-ㅣ]/g, letter => ` ${letterNames[letter] ?? letter} `)
    .replace(/\+/g, ' 더하기 ')
    .replace(/−|\s-\s/g, ' 빼기 ')
    .replace(/=/g, ' 는 ')
    .replace(/×/g, ' 곱하기 ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.?!,])/g, '$1')
    .trim();
}
