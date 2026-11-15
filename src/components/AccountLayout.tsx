import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { StatusBar } from 'expo-status-bar';
import { colors, fonts } from '../theme';

type Props = { title: string; description: string; onBack: () => void; children: ReactNode };

export function AccountLayout({ title, description, onBack, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="dark" />
      <ScrollView keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }}>
        <View style={styles.frame}>
          <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="로그인으로 돌아가기" style={styles.back}>
            <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={colors.ink} strokeWidth={1.8}><Path d="m14 5-7 7 7 7" /></Svg>
            <Text style={styles.backText}>로그인으로</Text>
          </Pressable>
          <View style={styles.content}>
            <View style={styles.stamp} accessible={false}>
              <Svg width={34} height={27} viewBox="0 0 34 27" fill="none"><Rect x={1} y={2} width={32} height={23} rx={4} fill="#FFF7DC" stroke="#9B7B35" strokeWidth={1.5} /><Path d="m3 5 14 10L31 5" stroke="#9B7B35" strokeWidth={1.5} /></Svg>
            </View>
            <Text style={styles.eyebrow}>추억우체국</Text>
            <Text accessibilityRole="header" style={styles.title}>{title}</Text>
            <Text style={styles.description}>{description}</Text>
            {children}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paleSage },
  frame: { width: '100%', maxWidth: 540, alignSelf: 'center' },
  back: { flexDirection: 'row', gap: 4, alignItems: 'center', alignSelf: 'flex-start', minHeight: 48, paddingHorizontal: 20 },
  backText: { color: colors.ink, fontFamily: fonts.medium, fontSize: 16 },
  content: { paddingHorizontal: 28, paddingTop: 24 },
  stamp: { width: 64, height: 64, borderRadius: 22, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  eyebrow: { color: colors.link, fontFamily: fonts.medium, fontSize: 15, lineHeight: 24, marginBottom: 6 },
  title: { color: colors.ink, fontFamily: fonts.bold, fontSize: 27, lineHeight: 40 },
  description: { color: colors.body, fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, marginTop: 10, marginBottom: 30 },
});
