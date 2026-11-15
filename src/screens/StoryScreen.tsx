import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { stories } from '../data/stories';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, fonts } from '../theme';
import { useAppLayout } from '../layout';

type Props = NativeStackScreenProps<RootStackParamList, 'Story'>;

export function StoryScreen({ navigation, route }: Props) {
  const isFocused = useIsFocused();
  const { width, height, fontScale } = useAppLayout();
  const insets = useSafeAreaInsets();
  const scale = Math.min(width, 480) / 390;
  const wide = width >= 700 && fontScale <= 1.25;
  const shortLandscape = wide && height < 500;
  const imageSize = wide ? Math.min(390, (width - 100) / 2, shortLandscape ? height - 100 : 390) : Math.min(width - 40, 348.4 * scale);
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
      contentContainerStyle={[styles.content, { minHeight: height, paddingTop: wide ? Math.max(shortLandscape ? 20 : 48, insets.top + (shortLandscape ? 12 : 24)) : Math.max(97.5 * scale, insets.top + 24), paddingBottom: Math.max(wide ? shortLandscape ? 20 : 48 : 80.8 * scale, insets.bottom + 24) }]}>
      {isFocused && <StatusBar hidden />}
      <View accessible accessibilityLabel={`전체 4단계 중 ${step + 1}단계, 추억우체국 이야기`} style={[styles.progress, { marginBottom: shortLandscape ? 16 : wide ? 36 : 25.6 * scale }]}>
        {[0, 1, 2, 3].map((index) => <View key={index} style={[styles.dot, index === step && styles.activeDot]} />)}
      </View>
      <View style={[styles.storyPanel, wide ? styles.wideStoryPanel : styles.narrowStoryPanel]}>
        <Image source={story.image} accessibilityLabel={story.imageDescription} accessible
          style={{ width: imageSize, height: imageSize, borderRadius: 16 * scale }} resizeMode="cover" />
        <View style={[styles.storyText, wide && styles.wideStoryText]}>
          <Text accessibilityRole="header" style={[styles.copy, wide && styles.wideCopy, { marginTop: wide ? 0 : 26 * scale, fontSize: shortLandscape ? 18 : wide ? 21 : Math.max(16.4, 16.4 * scale), lineHeight: shortLandscape ? 29 : wide ? 34 : Math.max(24.8, 24.8 * scale) }]}>{story.introduction}</Text>
          <Text style={[styles.copy, wide && styles.wideCopy, { marginTop: shortLandscape ? 14 : wide ? 24 : 25.4 * scale, fontSize: shortLandscape ? 16 : wide ? 18 : Math.max(16.4, 16.4 * scale), lineHeight: shortLandscape ? 27 : wide ? 31 : Math.max(24.8, 24.8 * scale) }]}>{story.body}</Text>
          <PrimaryButton title="다음" variant="story" onPress={next}
            accessibilityHint={step === stories.length - 1 ? '로그인 화면으로 이동합니다' : '다음 이야기로 이동합니다'}
            style={{ marginTop: shortLandscape ? 20 : wide ? 32 : 32.3 * scale, width: wide ? '100%' : 316.4 * scale, maxWidth: 340, minHeight: shortLandscape ? 52 : Math.max(51.2, 51.2 * scale) }} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  content: { alignItems: 'center', paddingHorizontal: 20 },
  storyPanel: { width: '100%', maxWidth: 980, alignItems: 'center' },
  narrowStoryPanel: { maxWidth: 520 },
  wideStoryPanel: { flexDirection: 'row', justifyContent: 'center', gap: 44 },
  storyText: { width: '100%', alignItems: 'center' },
  wideStoryText: { width: undefined, flex: 1, alignItems: 'flex-start', justifyContent: 'center' },
  progress: { height: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#DFDFDF' },
  activeDot: { width: 32, backgroundColor: colors.storyYellow },
  copy: { width: '92%', fontFamily: fonts.regular, textAlign: 'center', color: colors.body, includeFontPadding: false },
  wideCopy: { width: '100%', textAlign: 'left' },
});
