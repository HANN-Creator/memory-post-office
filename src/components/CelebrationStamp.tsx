import { useCallback, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { playSound } from '../features/sound/sounds';
import { useResponsiveTextStyles } from '../layout';
import { fonts } from '../theme';

const confetti = [
  { x: -116, y: -39, spin: -82, color: '#D88D32' },
  { x: -100, y: -80, spin: 110, color: '#CB525E' },
  { x: -62, y: -105, spin: -108, color: '#4D947D' },
  { x: -25, y: -124, spin: 90, color: '#ECB34B' },
  { x: 32, y: -117, spin: 144, color: '#D96473' },
  { x: 73, y: -98, spin: -130, color: '#6A98AC' },
  { x: 111, y: -69, spin: 95, color: '#E7A43D' },
  { x: 124, y: -22, spin: -99, color: '#CD616D' },
  { x: 111, y: 24, spin: 111, color: '#56947A' },
  { x: -108, y: 37, spin: 86, color: '#6A98AC' },
] as const;

export function CelebrationStamp() {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const celebrated = useRef(false);
  const [stamp] = useState(() => new Animated.Value(0));
  const [burst] = useState(() => new Animated.Value(0));

  useFocusEffect(useCallback(() => {
    if (celebrated.current) {
      stamp.setValue(2);
      burst.setValue(1);
      return;
    }

    let active = true;
    const useNativeDriver = Platform.OS !== 'web';
    const impact = Animated.timing(stamp, { toValue: 1, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver });
    const release = Animated.parallel([
      Animated.timing(stamp, { toValue: 2, duration: 240, easing: Easing.out(Easing.back(1.5)), useNativeDriver }),
      Animated.timing(burst, { toValue: 1, duration: 800, easing: Easing.out(Easing.cubic), useNativeDriver }),
    ]);

    function celebrate() {
      celebrated.current = true;
      void playSound('celebration');
    }

    function start(reduceMotion: boolean) {
      if (!active) return;
      if (reduceMotion) {
        stamp.setValue(2);
        burst.setValue(1);
        celebrate();
        return;
      }
      stamp.setValue(0);
      burst.setValue(0);
      impact.start(({ finished }) => {
        if (!finished || !active) return;
        celebrate();
        release.start();
      });
    }

    void AccessibilityInfo.isReduceMotionEnabled().then(start, () => start(false));
    return () => {
      active = false;
      impact.stop();
      release.stop();
    };
  }, [stamp, burst]));

  const stampMotion = {
    opacity: stamp.interpolate({ inputRange: [0, 0.65, 1], outputRange: [0, 0.75, 1], extrapolate: 'clamp' }),
    transform: [
      { translateY: stamp.interpolate({ inputRange: [0, 1, 2], outputRange: [-42, 4, 0] }) },
      { scale: stamp.interpolate({ inputRange: [0, 1, 2], outputRange: [1.5, 0.9, 1] }) },
    ],
  };
  const confettiOpacity = burst.interpolate({ inputRange: [0, 0.1, 0.64, 1], outputRange: [0, 1, 1, 0] });

  return <View style={styles.stage}>
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
      <Text allowFontScaling={false} style={[styles.flourish, styles.flourishLeft]}>✦</Text>
      <Text allowFontScaling={false} style={[styles.flourish, styles.flourishRight]}>✦</Text>
      <View style={[styles.sparkDot, styles.sparkDotLeft]} />
      <View style={[styles.sparkDot, styles.sparkDotRight]} />
    </View>
    <Animated.View accessible accessibilityRole="image" accessibilityLabel="칭찬 도장, 참 잘했어요" style={stampMotion}>
      <View style={styles.stamp}>
        <View style={styles.innerRing}>
          <Text allowFontScaling={false} style={styles.seal}>뇌춘시대</Text>
          <Text allowFontScaling={false} style={styles.words}>{'참 잘\n했어요!'}</Text>
          <View style={styles.stars} aria-hidden>
            <Text allowFontScaling={false} style={styles.smallStar}>✦</Text>
            <Text allowFontScaling={false} style={styles.mainStar}>★</Text>
            <Text allowFontScaling={false} style={styles.smallStar}>✦</Text>
          </View>
        </View>
      </View>
    </Animated.View>
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
      {confetti.map(({ x, y, spin, color }, index) =>
        <Animated.View key={`${x}:${y}`} style={[styles.piece, index % 3 === 0 && styles.roundPiece, {
          backgroundColor: color,
          opacity: confettiOpacity,
          transform: [
            { translateX: burst.interpolate({ inputRange: [0, 1], outputRange: [0, x] }) },
            { translateY: burst.interpolate({ inputRange: [0, 0.72, 1], outputRange: [0, y, y + 17] }) },
            { rotate: burst.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${spin}deg`] }) },
          ],
        }]} />
      )}
    </View>
  </View>;
}

const baseStyles = StyleSheet.create({
  stage: { width: 258, height: 190, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  stamp: {
    width: 176, height: 176, borderRadius: 88, borderWidth: 5, borderColor: '#B83243',
    backgroundColor: '#FFF3ED', padding: 5, transform: [{ rotate: '-11deg' }], elevation: 3,
    shadowColor: '#813545', shadowOpacity: 0.18, shadowRadius: 8, shadowOffset: { width: 0, height: 5 },
  },
  innerRing: {
    flex: 1, borderRadius: 80, borderWidth: 1.5, borderColor: '#D97C81',
    backgroundColor: '#FFF8F3', alignItems: 'center', justifyContent: 'center', gap: 2,
  },
  seal: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 21, color: '#8E3341', textAlign: 'center', includeFontPadding: false },
  words: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 37, color: '#AB263A', textAlign: 'center', includeFontPadding: false },
  stars: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  smallStar: { fontSize: 10, lineHeight: 16, color: '#C28236', includeFontPadding: false },
  mainStar: { fontSize: 16, lineHeight: 22, color: '#BE7527', includeFontPadding: false },
  flourish: { position: 'absolute', color: '#C88637', fontSize: 24, lineHeight: 30, includeFontPadding: false },
  flourishLeft: { left: 9, top: 42 },
  flourishRight: { right: 9, top: 112 },
  sparkDot: { position: 'absolute', width: 6, height: 6, borderRadius: 3, backgroundColor: '#D3868B' },
  sparkDotLeft: { left: 24, top: 127 },
  sparkDotRight: { right: 31, top: 44 },
  piece: { position: 'absolute', left: '50%', top: '50%', width: 7, height: 12, borderRadius: 2 },
  roundPiece: { width: 8, height: 8, borderRadius: 4 },
});

const tabletStyles = {
  stage: { width: 312, height: 224, marginBottom: 16 },
  stamp: { width: 208, height: 208, borderRadius: 104, borderWidth: 6, padding: 6 },
  innerRing: { borderRadius: 96 },
  flourishLeft: { left: 16, top: 49 },
  flourishRight: { right: 16, top: 128 },
  sparkDotLeft: { left: 39, top: 146 },
  sparkDotRight: { right: 40, top: 52 },
};
