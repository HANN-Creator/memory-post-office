import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from './AppIcon';
import { colors, fonts } from '../theme';

type Props = { title: string; description?: string; badge?: string; onBack: () => void; children: ReactNode };

export function DetailLayout({ title, description, badge = '미리보기', onBack, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={styles.screen} contentContainerStyle={{ paddingTop: Math.max(16, insets.top + 8), paddingBottom: insets.bottom + 32 }}>
      <StatusBar style="dark" />
      <Pressable accessibilityRole="button" accessibilityLabel="뒤로 가기" onPress={onBack} style={styles.back}>
        <AppIcon name="back" color={colors.ink} /><Text style={styles.backText}>뒤로</Text>
      </Pressable>
      <View style={styles.content}>
        {!!badge && <Text style={styles.badge}>{badge}</Text>}
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        {!!description && <Text style={styles.description}>{description}</Text>}
        {children}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, alignSelf: 'flex-start', paddingHorizontal: 20 },
  backText: { fontFamily: fonts.medium, color: colors.ink, fontSize: 16 },
  content: { paddingHorizontal: 24, paddingTop: 20 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: '#FFF0BF', color: colors.goldInk, fontFamily: fonts.medium, fontSize: 15, lineHeight: 23, marginBottom: 14 },
  title: { fontFamily: fonts.bold, fontSize: 27, lineHeight: 40, color: colors.ink },
  description: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: colors.body, marginTop: 10, marginBottom: 24 },
});
