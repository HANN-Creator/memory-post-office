import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from './AppIcon';
import { fonts } from '../theme';

export function WalkHeader({ title, step, onClose, onBack, overMap = false, minimal = false }: { title?: string; step?: string; onClose: () => void; onBack?: () => void; overMap?: boolean; minimal?: boolean }) {
  const insets = useSafeAreaInsets();
  return <View pointerEvents="box-none" style={[styles.header, { paddingTop: Math.max(minimal ? 28 : 44, insets.top + 8) }, minimal && styles.minimalHeader, overMap && styles.overMap]}>
    <Pressable accessibilityRole="button" accessibilityLabel={onBack ? '산책 준비로 돌아가기' : '산책 닫기'} onPress={onBack ?? onClose} style={({ pressed }) => [styles.iconButton, minimal && styles.minimalIcon, pressed && styles.pressed]}><AppIcon name={onBack && !minimal ? 'back' : 'close'} size={25} color="#555652" /></Pressable>
    {!!title && <Text accessibilityRole="header" style={styles.title}>{title}</Text>}
    {!!step && <Text style={styles.step}>{step}</Text>}
  </View>;
}

export function WalkFooter({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.footer, { paddingBottom: Math.max(20, insets.bottom + 8) }]}><View style={styles.footerContent}>{children}</View></View>;
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 22, paddingBottom: 12 },
  overMap: { position: 'absolute', top: 0, left: 0, right: 0 },
  iconButton: { width: 48, height: 48, borderRadius: 17, backgroundColor: '#FFFEF7', alignItems: 'center', justifyContent: 'center' },
  minimalHeader: { paddingHorizontal: 6, paddingBottom: 0 },
  minimalIcon: { backgroundColor: 'transparent', borderRadius: 24 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: '#4D5644', paddingVertical: 4 },
  step: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 23, color: '#766C4D', paddingHorizontal: 11, paddingVertical: 5, borderRadius: 12, backgroundColor: '#FFF4CE' },
  footer: { paddingTop: 12, paddingHorizontal: 22, backgroundColor: '#F8F7F4' },
  footerContent: { width: '100%', maxWidth: 760, alignSelf: 'center', gap: 10 },
  pressed: { opacity: 0.7 },
});
