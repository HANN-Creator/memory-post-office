import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Image, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { stories } from '../data/stories';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, fonts } from '../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Story'>;

export function StoryScreen({ navigation, route }: Props) {
  const isFocused = useIsFocused();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scale = Math.min(width, 480) / 390;
  const step = Math.max(0, Math.min(stories.length - 1, route.params.step));
  const story = stories[step];
  const advancing = useRef(false);

  useEffect(() => navigation.addListener('focus', () => { advancing.current = false; }), [navigation]);
  useEffect(() => { AccessibilityInfo.announceForAccessibility(`추억우체국 이야기 ${step + 1}장`); }, [step]);

  function next() {
    if (advancing.current) return;
    advancing.current = true;
    if (step < stories.length - 1) navigation.push('Story', { step: step + 1 });
    else navigation.navigate('Login');
  }

  return (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.content, { minHeight: height, paddingTop: Math.max(97.5 * scale, insets.top + 24), paddingBottom: Math.max(80.8 * scale, insets.bottom + 24) }]}>
      {isFocused && <StatusBar hidden />}
      <View accessible accessibilityLabel={`전체 4단계 중 ${step + 1}단계, 추억우체국 이야기`} style={[styles.progress, { marginBottom: 25.6 * scale }]}>
        {[0, 1, 2, 3].map((index) => <View key={index} style={[styles.dot, index === step && styles.activeDot]} />)}
      </View>
      <Image source={story.image} accessibilityLabel={story.imageDescription} accessible
        style={{ width: 348.4 * scale, height: 348.4 * scale, borderRadius: 16 * scale }} resizeMode="cover" />
      <Text accessibilityRole="header" style={[styles.copy, { marginTop: 26 * scale, fontSize: Math.max(16.4, 16.4 * scale), lineHeight: Math.max(24.8, 24.8 * scale) }]}>{story.introduction}</Text>
      <Text style={[styles.copy, { marginTop: 25.4 * scale, fontSize: Math.max(16.4, 16.4 * scale), lineHeight: Math.max(24.8, 24.8 * scale) }]}>{story.body}</Text>
      <PrimaryButton title="다음" variant="story" onPress={next}
        accessibilityHint={step === stories.length - 1 ? '로그인 화면으로 이동합니다' : '다음 이야기로 이동합니다'}
        style={{ marginTop: 32.3 * scale, width: 316.4 * scale, minHeight: Math.max(51.2, 51.2 * scale) }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { alignItems: 'center' },
  progress: { height: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#DFDFDF' },
  activeDot: { width: 32, backgroundColor: colors.storyYellow },
  copy: { width: '92%', fontFamily: fonts.regular, textAlign: 'center', color: colors.body, includeFontPadding: false },
});
