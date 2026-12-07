import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { detailFrame, koreanWordWrap, useResponsiveTextStyles } from '../layout';
import { AppIcon } from './AppIcon';
import { colors, fonts } from '../theme';
import { QuestionAudio } from './QuestionAudio';
import { DrawingNativeScrollContext, DrawingScrollContext, type DrawingScrollController } from './DrawingScrollLock';

type Props = { title: string; description?: string; badge?: string; onBack?: () => void; children: ReactNode; footer?: ReactNode; scrollToTopKey?: number; drawingGestures?: boolean; questionAudio?: string; questionPage?: number; questionResetKey?: string | null };

export const DetailScrollToContext = createContext<((target: View) => void) | null>(null);

export function DetailLayout({ title, description, badge = '미리보기', onBack, children, footer, scrollToTopKey = 0, drawingGestures = true,
  questionAudio, questionPage, questionResetKey }: Props) {
  const insets = useSafeAreaInsets();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const scrollGesture = useMemo(() => drawingGestures && Platform.OS !== 'web' ? Gesture.Native() : null, [drawingGestures]);
  const scrollRef = useRef<ScrollView>(null);
  const frameRef = useRef<View>(null);
  const paddingTop = Math.max(16, insets.top + 8);
  const drawingTouches = useRef(new Set<symbol>());
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const previousTopKey = useRef(scrollToTopKey);
  useEffect(() => {
    if (previousTopKey.current === scrollToTopKey) return;
    previousTopKey.current = scrollToTopKey;
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [scrollToTopKey]);
  const scrollTo = useCallback((target: View) => {
    const scroll = scrollRef.current;
    const frame = frameRef.current;
    if (!scroll || !frame) return;
    target.measureLayout(frame, (_, y) => scroll.scrollTo({ y: Math.max(0, y + paddingTop - 12), animated: true }));
  }, [paddingTop]);
  const setDrawingActive = useCallback<DrawingScrollController>((token, active) => {
    const wasLocked = drawingTouches.current.size > 0;
    if (active) drawingTouches.current.add(token);
    else drawingTouches.current.delete(token);
    const isLocked = drawingTouches.current.size > 0;
    if (wasLocked === isLocked) return;
    // Update the native scroll view immediately, before the next finger move.
    scrollRef.current?.setNativeProps({ scrollEnabled: !isLocked });
    setScrollEnabled(!isLocked);
  }, []);
  const scrollContent = (
    <ScrollView ref={scrollRef} scrollEnabled={scrollEnabled} keyboardShouldPersistTaps="handled" style={styles.scroll} contentContainerStyle={{ paddingTop, paddingBottom: footer ? 20 : insets.bottom + 32 }}>
      <StatusBar style="dark" />
      <View ref={frameRef} collapsable={false} style={styles.frame}>
        {onBack && <Pressable accessibilityRole="button" accessibilityLabel="뒤로 가기" onPress={onBack} style={styles.back}>
          <AppIcon name="back" color={colors.ink} /><Text style={styles.backText}>뒤로</Text>
        </Pressable>}
        <View style={styles.content}>
          {!!badge && <Text style={[styles.badge, questionAudio !== undefined && styles.questionBadge]}>{badge}</Text>}
          <Text accessibilityRole="header" lineBreakStrategyIOS="hangul-word"
            style={[styles.title, questionAudio !== undefined && [styles.questionTitle, koreanWordWrap]]}>{title}</Text>
          {!!description && <Text lineBreakStrategyIOS="hangul-word"
            style={[styles.description, questionAudio !== undefined && [styles.questionDescription, koreanWordWrap]]}>{description}</Text>}
          {!!questionAudio && <View style={!description && styles.audioAfterTitle}>
            <QuestionAudio key={questionPage} text={questionAudio} resetKey={questionResetKey} />
          </View>}
          <DetailScrollToContext.Provider value={scrollTo}>{children}</DetailScrollToContext.Provider>
        </View>
      </View>
    </ScrollView>
  );

  // The native gesture must attach to the ScrollView itself so it can yield to a drawing surface.
  const content = (
    <View style={styles.screen}>
      {scrollGesture ? (
        <DrawingNativeScrollContext.Provider value={scrollGesture}>
          <GestureDetector gesture={scrollGesture}>{scrollContent}</GestureDetector>
        </DrawingNativeScrollContext.Provider>
      ) : scrollContent}
      {footer && <View style={[styles.footer, { paddingBottom: Math.max(12, insets.bottom + 8) }]}>{footer}</View>}
    </View>
  );
  if (!drawingGestures) return content;
  return <DrawingScrollContext.Provider value={setDrawingActive}>{content}</DrawingScrollContext.Provider>;
}

const baseStyles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  scroll: { flex: 1 },
  footer: { width: '100%', paddingHorizontal: 16, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#D9E2D5', backgroundColor: '#FFFDF8' },
  frame: { width: '100%', maxWidth: detailFrame.compact.maxWidth, alignSelf: 'center' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, alignSelf: 'flex-start', paddingHorizontal: 20 },
  backText: { fontFamily: fonts.medium, color: colors.ink, fontSize: 18 },
  content: { paddingHorizontal: detailFrame.compact.paddingHorizontal, paddingTop: 20 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: '#FFF0BF', color: colors.goldInk, fontFamily: fonts.medium, fontSize: 17, lineHeight: 26, marginBottom: 14 },
  title: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 45, color: colors.ink },
  description: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 33, color: colors.body, marginTop: 10, marginBottom: 24 },
  questionBadge: { fontSize: 19, lineHeight: 28 },
  questionTitle: { fontSize: 34, lineHeight: 47 },
  questionDescription: { fontSize: 24, lineHeight: 36, color: colors.ink, marginBottom: 15 },
  audioAfterTitle: { marginTop: 13 },
});

const tabletStyles = {
  frame: { maxWidth: detailFrame.tablet.maxWidth },
  content: { paddingHorizontal: detailFrame.tablet.paddingHorizontal, paddingTop: 24 },
  back: { minHeight: 56, paddingHorizontal: 30 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
