import wordBuckets from './koreanBasicWords.json';

// Headwords from the National Institute of Korean Language Korean Basic Dictionary.
// The extracted word list is CC BY-SA 2.0 KR; see licenses/korean-basic-dictionary.md.
const buckets: Record<string, string> = wordBuckets;
const loaded = new Map<string, Set<string>>();

export function isKnownKoreanWord(word: string): boolean {
  if (!/^[가-힣]{2,}$/.test(word)) return false;
  const first = word[0];
  const packed = buckets[first];
  if (!packed) return false;
  let words = loaded.get(first);
  if (!words) {
    words = new Set(packed.split(','));
    loaded.set(first, words);
  }
  return words.has(word);
}
