import { useEffect, useMemo, useState, type Ref } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { worksheetLevel, type ActivityShareQuestion } from '../data/practiceSequence';
import { singlePracticeQuestion } from '../data/singlePracticeQuestion';
import { ActivityBoardWidth } from '../layout';
import { fonts } from '../theme';
import { PracticeBoard } from './PracticeBoard';

export function ActivityQuestionPicture({ question, pictureRef, onReady }: {
  question: ActivityShareQuestion;
  pictureRef: Ref<View>;
  onReady: (size: { width: number; height: number }) => void;
}) {
  const { source, number } = question;
  const part = useMemo(() => singlePracticeQuestion(source, number), [source, number]);
  const [width, setWidth] = useState(0);
  const [boardHeight, setBoardHeight] = useState(0);
  const [pictureSize, setPictureSize] = useState({ width: 0, height: 0 });
  const hasChoiceAnswer = ['pick', 'memory', 'difference', 'colors'].includes(part.kind)
    && !['7', '14', '92'].includes(source);

  useEffect(() => {
    if (width > 0 && boardHeight > 0 && pictureSize.height >= boardHeight + 16) onReady(pictureSize);
  }, [width, boardHeight, pictureSize, onReady]);

  return <View ref={pictureRef} collapsable={false} onLayout={event => {
    const { width: nextWidth, height } = event.nativeEvent.layout;
    setPictureSize(previous => previous.width === nextWidth && previous.height === height ? previous : { width: nextWidth, height });
  }} pointerEvents="none" style={styles.picture}>
    <View onLayout={event => {
      const { width: nextWidth, height } = event.nativeEvent.layout;
      setWidth(nextWidth);
      setBoardHeight(height);
    }}>
      {width > 0 && <ActivityBoardWidth.Provider value={width}>
        <PracticeBoard part={part} source={source} seed={source === 'memory' ? number : number - 1} cardWidth={width}
          level={worksheetLevel(source, number)} disabled showAnswer onCorrect={ignoreAnswer} />
      </ActivityBoardWidth.Provider>}
    </View>
    {!hasChoiceAnswer && <View style={styles.complete}><Text style={styles.completeText}>✓ 완료</Text></View>}
  </View>;
}

function ignoreAnswer() {}

const styles = StyleSheet.create({
  picture: { padding: 8, gap: 8, backgroundColor: '#FFFDF7', borderRadius: 15 },
  complete: { alignSelf: 'flex-end', paddingHorizontal: 11, paddingVertical: 5, borderRadius: 14, backgroundColor: '#2E7040' },
  completeText: { fontFamily: fonts.bold, fontSize: 15, color: '#FFFFFF' },
});
