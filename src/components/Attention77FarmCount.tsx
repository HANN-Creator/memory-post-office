import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import { NumericAnswerChoices } from './NumericAnswerChoices';
import { playSound } from '../features/sound/sounds';

type Item = 'house' | 'apple' | 'turnip' | 'radish' | 'carrot' | 'rabbit';
const labels: Record<Item, string> = {
  house: '집', apple: '사과', turnip: '순무', radish: '무', carrot: '당근', rabbit: '토끼',
};
const order: Item[] = ['house', 'apple', 'turnip', 'radish', 'carrot', 'rabbit'];
const answers: Record<Item, number> = {
  house: 1, apple: 7, turnip: 8, radish: 16, carrot: 8, rabbit: 4,
};
const farmScene = require('../../assets/images/attention-farm/farm-scene.png');

export function Attention77FarmCount({ disabled = false, onResponseChange }: { disabled?: boolean; onResponseChange: (value: string) => void }) {
  const [counts, setCounts] = useState<Partial<Record<Item, string>>>({});
  const [activeItem, setActiveItem] = useState<Item | null>(null);
  const [sceneWidth, setSceneWidth] = useState(0);
  const answered = order.every(item => counts[item]?.trim());
  const correct = order.filter(item => Number(counts[item]) === answers[item]).length;

  useEffect(() => {
    onResponseChange(correct === order.length ? order.map(item => `${labels[item]}:${counts[item]}`).join(', ') : '');
  }, [correct, counts, onResponseChange]);

  return <View style={styles.container}>
    <Text style={styles.heading}>시골집 그림을 보고 세어 보세요</Text>
    <Text style={styles.help}>그림 속 물건과 동물을 세고 이름을 누른 뒤 보기에서 개수를 골라보세요.</Text>
    <View style={styles.scene} onLayout={event => {
      const measured = event.nativeEvent.layout.width;
      if (Math.abs(measured - sceneWidth) > 1) setSceneWidth(measured);
    }}>
      {sceneWidth > 0 && <Image source={farmScene} style={{ width: sceneWidth, height: sceneWidth * 535 / 730 }} resizeMode="contain"
        accessible accessibilityLabel="집, 사과, 순무, 무, 당근, 토끼가 있는 시골집 그림" />}
    </View>
    <View style={styles.answerGrid}>{order.map(item => <Pressable key={item} accessibilityRole="button"
      accessibilityLabel={`${labels[item]} 개수 ${counts[item] || '선택 전'}`} disabled={disabled}
      onPress={() => setActiveItem(item)} style={[styles.answerCard, activeItem === item && styles.activeCard]}>
      <Text style={styles.answerLabel}>{labels[item]}</Text>
      <Text style={styles.answerInput}>{counts[item] || '?'}</Text>
    </Pressable>)}</View>
    {activeItem && <View style={styles.choiceCard}>
      <Text style={styles.choiceTitle}>{labels[activeItem]}은 몇 개인가요?</Text>
      <NumericAnswerChoices answer={answers[activeItem]} seed={order.indexOf(activeItem)} selected={counts[activeItem]}
        disabled={disabled || Number(counts[activeItem]) === answers[activeItem]}
        onChoose={value => {
          setCounts(previous => ({ ...previous, [activeItem]: value }));
          if (Number(value) === answers[activeItem]) void playSound('correct');
        }} />
      {!!counts[activeItem] && <Text accessibilityLiveRegion="polite" style={[styles.choiceFeedback, Number(counts[activeItem]) !== answers[activeItem] && styles.wrong]}>
        {Number(counts[activeItem]) === answers[activeItem] ? '정답이에요!' : '다시 세고 보기에서 골라보세요.'}
      </Text>}
    </View>}
    {answered && <Text accessibilityLiveRegion="polite" style={styles.score}>6개 중 {correct}개를 맞혔어요. 틀린 칸은 다시 고쳐도 돼요.</Text>}
  </View>;
}

const styles = StyleSheet.create({
  container: { padding: 12, borderRadius: 23, borderWidth: 1, borderColor: '#E5D8B7', backgroundColor: '#FFF8E7' },
  heading: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 35, color: colors.ink, includeFontPadding: false },
  help: { marginTop: 4, fontFamily: fonts.regular, fontSize: 18, lineHeight: 28, color: colors.body, includeFontPadding: false },
  scene: { marginTop: 15, overflow: 'hidden', borderRadius: 17, backgroundColor: '#FFFFFF' },
  answerGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, marginTop: 17 },
  answerCard: { width: '48%', minHeight: 69, paddingHorizontal: 13, borderRadius: 16, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  activeCard: { borderWidth: 2, borderColor: '#E8AF31', backgroundColor: '#FFF2AD' },
  answerLabel: { fontFamily: fonts.bold, fontSize: 21, color: colors.ink, includeFontPadding: false },
  answerInput: { width: 65, minHeight: 54, lineHeight: 50, borderRadius: 12, borderWidth: 2, borderColor: '#E7A8AD', backgroundColor: '#FFF4F3', textAlign: 'center', fontFamily: fonts.bold, fontSize: 25, color: colors.ink },
  choiceCard: { marginTop: 16, padding: 13, borderRadius: 16, backgroundColor: '#FFFFFF', gap: 10 },
  choiceTitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: colors.ink },
  choiceFeedback: { fontFamily: fonts.bold, fontSize: 18, color: '#287543' },
  wrong: { color: '#A13E32' },
  score: { marginTop: 15, fontFamily: fonts.bold, fontSize: 17, lineHeight: 27, color: '#41734E', includeFontPadding: false },
});
