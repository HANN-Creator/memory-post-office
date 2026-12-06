import { useMemo, useState, type Ref } from 'react';
import { StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { worksheetLevel, type ActivityShareQuestion } from '../data/practiceSequence';
import { singlePracticeQuestion } from '../data/singlePracticeQuestion';
import { ActivityBoardWidth } from '../layout';
import { colors, fonts } from '../theme';
import { PracticeBoard } from './PracticeBoard';

export function ActivityQuestionPicture({ title, question, pictureRef, onLayout }: {
  title: string;
  question: ActivityShareQuestion;
  pictureRef: Ref<View>;
  onLayout: (event: LayoutChangeEvent) => void;
}) {
  const { source, number } = question;
  const part = useMemo(() => singlePracticeQuestion(source, number), [source, number]);
  const [width, setWidth] = useState(0);

  return <View ref={pictureRef} collapsable={false} onLayout={onLayout} pointerEvents="none" style={styles.picture}>
    <Text style={styles.brand}>뇌춘시대 활동 기록</Text>
    <Text accessibilityRole="header" style={styles.title}>{title} · {number}번</Text>
    <Text style={styles.prompt}>{part.prompt}</Text>
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)}>
      {width > 0 && <ActivityBoardWidth.Provider value={width}>
        <PracticeBoard part={part} source={source} seed={source === 'memory' ? number : number - 1} cardWidth={width}
          level={worksheetLevel(source, number)} disabled onCorrect={ignoreAnswer} />
      </ActivityBoardWidth.Provider>}
    </View>
  </View>;
}

function ignoreAnswer() {}

const styles = StyleSheet.create({
  picture: { padding: 12, gap: 10, backgroundColor: '#FFFDF7', borderWidth: 1, borderColor: '#D7E0CE', borderRadius: 15 },
  brand: { fontFamily: fonts.bold, fontSize: 15, color: '#24643A' },
  title: { fontFamily: fonts.bold, fontSize: 21, color: colors.ink },
  prompt: { fontFamily: fonts.medium, fontSize: 17, color: colors.ink },
});
