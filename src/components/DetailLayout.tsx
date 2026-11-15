import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from './AppIcon';
import { colors, fonts } from '../theme';
import { DrawingNativeScrollContext, DrawingScrollContext, type DrawingScrollController } from './DrawingScrollLock';

type Props = { title: string; description?: string; badge?: string; onBack: () => void; children: ReactNode };

export function DetailLayout({ title, description, badge = '미리보기', onBack, children }: Props) {
  const insets = useSafeAreaInsets();
  const scrollGesture = useMemo(() => Gesture.Native(), []);
  const scrollRef = useRef<ScrollView>(null);
  const drawingTouches = useRef(new Set<symbol>());
  const [scrollEnabled, setScrollEnabled] = useState(true);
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
  return (
    <DrawingScrollContext.Provider value={setDrawingActive}>
    <DrawingNativeScrollContext.Provider value={scrollGesture}>
    <GestureDetector gesture={scrollGesture}>
    <ScrollView ref={scrollRef} scrollEnabled={scrollEnabled} keyboardShouldPersistTaps="handled" style={styles.screen} contentContainerStyle={{ paddingTop: Math.max(16, insets.top + 8), paddingBottom: insets.bottom + 32 }}>
      <StatusBar style="dark" />
      <View style={styles.frame}>
        <Pressable accessibilityRole="button" accessibilityLabel="뒤로 가기" onPress={onBack} style={styles.back}>
          <AppIcon name="back" color={colors.ink} /><Text style={styles.backText}>뒤로</Text>
        </Pressable>
        <View style={styles.content}>
          {!!badge && <Text style={styles.badge}>{badge}</Text>}
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          {!!description && <Text style={styles.description}>{description}</Text>}
          {children}
        </View>
      </View>
    </ScrollView>
    </GestureDetector>
    </DrawingNativeScrollContext.Provider>
    </DrawingScrollContext.Provider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  frame: { width: '100%', maxWidth: 760, alignSelf: 'center' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, alignSelf: 'flex-start', paddingHorizontal: 20 },
  backText: { fontFamily: fonts.medium, color: colors.ink, fontSize: 16 },
  content: { paddingHorizontal: 24, paddingTop: 20 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: '#FFF0BF', color: colors.goldInk, fontFamily: fonts.medium, fontSize: 15, lineHeight: 23, marginBottom: 14 },
  title: { fontFamily: fonts.bold, fontSize: 27, lineHeight: 40, color: colors.ink },
  description: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: colors.body, marginTop: 10, marginBottom: 24 },
});
