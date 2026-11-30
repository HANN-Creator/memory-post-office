import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { AppIcon } from '../components/AppIcon';
import { ActivityFamilyShare } from '../components/ActivityFamilyShare';
import { CelebrationStamp } from '../components/CelebrationStamp';
import { PrimaryButton } from '../components/PrimaryButton';
import { activities } from '../data/activities';
import { displayName } from '../data/displayName';
import { useResponsiveTextStyles } from '../layout';
import type { ActivityStackScreenProps, HomeStackScreenProps } from '../navigation/types';
import { recordOriginal } from '../services/practiceProgress';
import { useSession } from '../services/session';
import { fonts } from '../theme';

export function ActivityCompleteScreen({ navigation, route }: ActivityStackScreenProps<'ActivityComplete'>) {
  const { activityId, count, correct, saved, activityTitle, summary, unscored, practiceId, nextPracticeId,
    nextPracticeCheckpoint, nextPracticeReview, nextPracticeNumber } = route.params;
  const nextId = practiceId ?? nextPracticeId;
  const title = activityTitle ?? activities.find(item => item.id === activityId)?.title ?? '두뇌 활동';
  const owner = useSession()?.user.id ?? 'local';
  useEffect(() => {
    if (practiceId) void recordOriginal(owner, practiceId, activityId).catch(() => {});
  }, [owner, practiceId, activityId]);

  return <CompletionPage title={title} summary={summary} saved={saved}
    score={unscored ? undefined : { count, correct }}
    onPractice={nextId ? () => navigation.replace('DailyPractice', {
      id: nextId,
      checkpoint: nextPracticeCheckpoint,
      review: nextPracticeReview,
      startNumber: nextPracticeNumber,
    }) : undefined}
    onHome={() => {
      navigation.popToTop();
      navigation.navigate('Home', { screen: 'HomeOverview' });
    }}
    onFamilySettings={() => navigation.navigate('FamilySharing')} />;
}

export function DanceCompleteScreen({ navigation }: HomeStackScreenProps<'DanceComplete'>) {
  return <CompletionPage title="율동 따라하기" summary="오늘도 음악과 함께 즐겁게 움직였어요."
    onHome={() => navigation.popToTop()} onFamilySettings={() => navigation.navigate('FamilySharing')} />;
}

export function CompletionPage({ title, summary, score, saved, onPractice, onHome, onFamilySettings,
  homeLabel = '홈으로 돌아가기' }: {
  title: string;
  summary?: string;
  score?: { count: number; correct: number };
  saved?: boolean;
  onPractice?: () => void;
  onHome: () => void;
  onFamilySettings?: () => void;
  homeLabel?: string;
}) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const insets = useSafeAreaInsets();
  const name = displayName(useSession()?.user.name);
  const salutation = name ? `${name} 어르신,` : '어르신,';

  return <View style={styles.screen}>
    <StatusBar style="dark" />
    <View pointerEvents="none" style={StyleSheet.absoluteFill} aria-hidden>
      <Svg width="100%" height="100%">
        <Defs>
          <LinearGradient id="completion-background" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#FBF9F2" />
            <Stop offset="50%" stopColor="#FFF6E1" />
            <Stop offset="100%" stopColor="#E6F1E7" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#completion-background)" />
      </Svg>
    </View>
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: Math.max(18, insets.top + 8), paddingBottom: Math.max(18, insets.bottom + 8) }]}>
      <View style={styles.center}>
        <CelebrationStamp />
        <Text aria-hidden style={styles.celebrationEmoji}>🎉</Text>
        <View accessible accessibilityRole="header" accessibilityLabel={`${salutation} 최고예요!`} style={styles.titleRow}>
          <Text style={styles.title}>{salutation}</Text>
          <Text style={styles.title}>최고예요!</Text>
        </View>
        <Text style={styles.subtitle}>{title} 활동을 마쳤어요!</Text>
        {!!summary && <Text style={styles.details}>{summary}</Text>}
        {(score || saved !== undefined) && <View style={styles.result}>
          {score && <Text style={styles.resultText}>맞힌 문제 {score.correct} / {score.count}</Text>}
          {saved !== undefined && <Text style={styles.resultText}>{saved ? '내 기록에 저장했어요.' : '미리보기 활동이에요.'}</Text>}
        </View>}
      </View>

      <View style={styles.actions}>
        {onPractice && <PrimaryButton title="다음 문제 풀기" onPress={onPractice} style={styles.practiceButton} />}
        {onFamilySettings && <ActivityFamilyShare activityTitle={title} onSettings={onFamilySettings} />}
        <Pressable accessibilityRole="button" accessibilityLabel={homeLabel}
          onPress={onHome} style={({ pressed }) => [styles.button, styles.homeButton, pressed && styles.pressed]}>
          <Text style={styles.homeLabel}>{homeLabel}</Text>
          <View aria-hidden><AppIcon name="home" size={24} color="#FFFFFF" /></View>
        </Pressable>
      </View>
    </ScrollView>
  </View>;
}

const baseStyles = StyleSheet.create({
  celebrationEmoji: { fontSize: 32, marginTop: 4 },
  screen: { flex: 1, backgroundColor: '#FBF8ED' },
  page: { flexGrow: 1, width: '100%', maxWidth: 780, alignSelf: 'center', paddingHorizontal: 12 },
  center: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 28, gap: 8 },
  titleRow: { width: '100%', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 8 },
  title: { maxWidth: '100%', fontFamily: fonts.bold, fontSize: 30, lineHeight: 43, color: '#24251D', textAlign: 'center' },
  subtitle: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 32, color: '#226D36', textAlign: 'center' },
  details: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: '#4C5649', textAlign: 'center' },
  result: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 2 },
  resultText: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 25, color: '#4C5649', textAlign: 'center' },
  actions: { width: '100%', maxWidth: 540, alignSelf: 'center', gap: 11 },
  button: { minHeight: 64, borderRadius: 24, paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  practiceButton: { minHeight: 64, borderRadius: 24, borderWidth: 1, borderColor: '#A7BCA8', backgroundColor: '#FAFCF7' },
  homeButton: { backgroundColor: '#2D7738' },
  homeLabel: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#FFFFFF', textAlign: 'center' },
  pressed: { opacity: 0.75 },
});

const tabletStyles = {
  page: { paddingHorizontal: 28 },
  center: { paddingVertical: 36, gap: 10 },
  actions: { maxWidth: 600, gap: 13 },
  button: { minHeight: 72 },
};
