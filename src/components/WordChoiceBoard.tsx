import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useActivityLayout, useResponsiveTextStyles, koreanWordWrap } from '../layout';
import { worksheetAtlases } from '../data/worksheetAtlases';
import type { WordChoiceRound } from '../data/wordChoiceRounds';
import iconData from '../data/wordChoiceIcons.json';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import { useQuestionDetail } from './QuestionAudio';
import { WorksheetAtlasPiece } from './WorksheetAtlasPiece';

const icons = {
  source: require('../../assets/images/worksheet-redesign/word-choice-icons.png'),
  columns: iconData.columns,
  rows: iconData.rows,
};
const glyphIndices: Record<string, number> = iconData.glyphs;

export function WordChoiceBoard({ round, disabled, onResponseChange }: {
  round: WordChoiceRound;
  disabled?: boolean;
  onResponseChange: (answer: string) => void;
}) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const { contentWidth, tablet } = useActivityLayout();
  const [active, setActive] = useState(round.segments.findIndex(segment => typeof segment !== 'string'));
  const [solved, setSolved] = useState<Record<number, string>>({});
  const [wrong, setWrong] = useState('');
  const part = round.segments[active];
  const pictures = round.pictures;
  const pictureCount = pictures.kind === 'atlas' ? pictures.indices.length : pictures.symbols.length;
  const pictureSize = Math.floor(Math.min((contentWidth - 56) / pictureCount, pictureCount === 1 ? (tablet ? 230 : 174) : (tablet ? 180 : 124)));
  const finished = active === -1;
  const proverb = round.topic === 'proverb';
  const spoken = round.segments.map(segment => typeof segment === 'string' ? segment : ' 빈칸 ').join('').trim();
  useQuestionDetail(`${round.prompt} ${spoken}`);

  function choose(option: string) {
    if (disabled || !part || typeof part === 'string') return;
    if (option !== part.answer) {
      setWrong(option);
      return;
    }

    const answered = { ...solved, [active]: option };
    const next = round.segments.findIndex((segment, index) => typeof segment !== 'string' && !answered[index]);
    setSolved(answered);
    setWrong('');
    setActive(next);
    void playSound('correct');
    if (next === -1) {
      const answers = round.segments.flatMap((segment, index) => typeof segment === 'string' ? [] : [answered[index]]);
      onResponseChange(JSON.stringify({ answers, picks: [], drawn: false }));
    }
  }

  return <View style={[styles.card, proverb && (round.alternateColor ? styles.warmCard : styles.greenCard)]}>
    <View style={styles.pictures}>
      {pictures.kind === 'atlas' ? pictures.indices.map((index, order) =>
        <WorksheetAtlasPiece key={index} atlas={worksheetAtlases[pictures.source]} index={index} size={pictureSize}
          label={proverb ? `그림 힌트 ${order + 1}` : '음식 그림'} />)
        : pictures.symbols.map((symbol, index) => <View key={`${symbol}-${index}`} style={styles.icon}>
          <WorksheetAtlasPiece atlas={icons} index={glyphIndices[symbol]} label={`${symbol} 그림 힌트`} size={pictureSize} />
        </View>)}
    </View>
    {round.hint && <Text style={[styles.hint, koreanWordWrap]}>{round.hint}</Text>}
    <View style={[styles.sentence, !proverb && styles.foodSentence]}>
      {round.segments.map((segment, index) => typeof segment === 'string'
        ? (segment.trim() ? <Text key={index} style={[styles.word, koreanWordWrap]}>{segment.trim()}</Text> : null)
        : <Pressable key={index} accessibilityRole="button" disabled={disabled || !!solved[index]}
          accessibilityLabel={solved[index] ? `완성한 낱말 ${solved[index]}` : `빈칸 ${round.segments.slice(0, index + 1).filter(item => typeof item !== 'string').length}`}
          accessibilityState={{ selected: index === active, disabled: !!disabled || !!solved[index] }}
          onPress={() => { setActive(index); setWrong(''); }}
          style={[styles.blank, index === active && styles.activeBlank, index === active && !!wrong && styles.wrongChoice, !!solved[index] && styles.correctBlank]}>
          <Text style={styles.word}>{solved[index] || '?'}</Text>
        </Pressable>)}
    </View>
    {part && typeof part !== 'string' && <>
      <Text style={styles.optionsTitle}>보기</Text>
      <View style={styles.options}>
        {part.options.map(option => <Pressable key={option} accessibilityRole="button" disabled={disabled}
          onPress={() => choose(option)} style={({ pressed }) => [styles.option, option === wrong && styles.wrongChoice, pressed && styles.pressed]}>
          <Text style={[styles.optionText, koreanWordWrap]}>{option}</Text>
        </Pressable>)}
      </View>
    </>}
    {!!wrong && <Text accessibilityLiveRegion="polite" style={[styles.feedback, styles.wrongText]}>오답이에요. 다른 보기를 골라보세요.</Text>}
    {!wrong && (finished || Object.keys(solved).length > 0) &&
      <Text accessibilityLiveRegion="polite" style={styles.feedback}>{finished ? '정답이에요!' : '정답이에요! 다음 빈칸도 골라보세요.'}</Text>}
  </View>;
}

const baseStyles = StyleSheet.create({
  card: { padding: 14, borderRadius: 20, backgroundColor: '#FFF5DA', borderWidth: 1, borderColor: '#DCCEA3', gap: 10 },
  greenCard: { backgroundColor: '#D8EDB7', borderColor: '#B2CF93' },
  warmCard: { backgroundColor: '#F1DEB8', borderColor: '#DBC39C' },
  pictures: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  icon: { paddingTop: 6, borderRadius: 15, backgroundColor: '#FFFCF1' },
  hint: { fontFamily: fonts.medium, fontSize: 20, lineHeight: 31, color: colors.ink, textAlign: 'center' },
  sentence: { minHeight: 76, paddingHorizontal: 10, paddingVertical: 9, borderRadius: 16, backgroundColor: '#FFFFFF',
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 7 },
  foodSentence: { gap: 3 },
  word: { fontFamily: fonts.bold, fontSize: 25, lineHeight: 37, color: colors.ink, includeFontPadding: false },
  blank: { minWidth: 58, minHeight: 58, maxWidth: '100%', paddingHorizontal: 10, justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: '#93AD74', borderRadius: 12, backgroundColor: '#F0F7E3' },
  activeBlank: { borderColor: '#725A23', backgroundColor: '#FFE8A1' },
  correctBlank: { borderColor: '#4E8554', backgroundColor: '#DDF2DB' },
  optionsTitle: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 28, color: colors.ink, marginTop: 2 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { flexBasis: '30%', flexGrow: 1, minWidth: 80, minHeight: 61, paddingHorizontal: 7, paddingVertical: 7,
    alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#FFFCF2', borderWidth: 2, borderColor: '#A69467' },
  optionText: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  pressed: { backgroundColor: '#FFE8A1' },
  wrongChoice: { borderColor: '#B43433', backgroundColor: '#FDE7E3' },
  feedback: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#235B32' },
  wrongText: { color: '#9B2924' },
});

const tabletStyles = {
  card: { padding: 20, gap: 12 },
  blank: { minHeight: 66, minWidth: 76 },
  option: { minHeight: 68 },
};
