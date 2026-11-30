import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { playSound, setSoundEnabled, useSoundSettings } from '../features/sound/sounds';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { AppIcon } from './AppIcon';

export function SoundSettings() {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const { ready, enabled, message } = useSoundSettings();
  const [previewMessage, setPreviewMessage] = useState('');
  const [previewing, setPreviewing] = useState(false);
  const previewRequest = useRef(0);
  async function preview() {
    if (previewing) return;
    setPreviewing(true);
    const request = ++previewRequest.current;
    const played = await playSound('correct');
    if (request !== previewRequest.current) return;
    setPreviewMessage(played ? '소리를 재생했어요. 기기 버튼으로 음량을 조절할 수 있어요.' : '소리가 준비되지 않았어요. 잠시 뒤 다시 눌러주세요.');
    setPreviewing(false);
  }
  return <View style={styles.card}>
    <View style={styles.heading}><AppIcon name={enabled ? 'sound' : 'muted'} size={27} /><Text accessibilityRole="header" style={styles.title}>효과음</Text></View>
    <Text style={styles.description}>화면을 터치하거나 정답을 찾으면 짧은 소리가 나요.</Text>
    <Pressable accessibilityRole="switch" accessibilityLabel="효과음" accessibilityState={{ checked: enabled, disabled: !ready }} aria-checked={enabled} disabled={!ready} onPress={() => { previewRequest.current++; setPreviewing(false); setPreviewMessage(''); setSoundEnabled(!enabled); }} style={({ pressed }) => [styles.toggle, enabled && styles.enabled, pressed && { opacity: 0.8 }]}>
      <Text style={styles.toggleText}>{!ready ? '설정을 불러오고 있어요' : enabled ? '소리 켜짐' : '소리 꺼짐'}</Text>
      <View style={[styles.track, enabled && styles.trackEnabled]}><View style={[styles.thumb, enabled && { alignSelf: 'flex-end' }]} /></View>
    </Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="소리 들어보기" accessibilityState={{ disabled: !ready || !enabled || previewing }} disabled={!ready || !enabled || previewing} onPress={preview} style={({ pressed }) => [styles.preview, (!ready || !enabled) && { opacity: 0.5 }, pressed && { opacity: 0.7 }]}>
      <AppIcon name="play" size={18} /><Text style={styles.previewText}>소리 들어보기</Text>
    </Pressable>
    {!!(message || previewMessage) && <Text accessibilityLiveRegion="polite" style={styles.notice}>{message || previewMessage}</Text>}
  </View>;
}
const baseStyles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderWidth: 1, borderColor: '#E6E5D8', borderRadius: 22, padding: 20, marginBottom: 22, gap: 12 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 37, color: colors.ink },
  description: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 33, color: colors.body },
  toggle: { minHeight: 64, padding: 14, borderRadius: 16, backgroundColor: '#ECEEE6', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  enabled: { backgroundColor: '#FFF1C6' },
  toggleText: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, flexShrink: 1 },
  track: { width: 54, height: 32, borderRadius: 16, backgroundColor: '#92988B', padding: 4, flexShrink: 0 },
  trackEnabled: { backgroundColor: '#788B58' },
  thumb: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white },
  preview: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: 16, backgroundColor: '#F2F4EC' },
  previewText: { fontFamily: fonts.medium, fontSize: 20, lineHeight: 31, color: colors.ink },
  notice: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 30, color: colors.body },
});

const tabletStyles = {
  card: { padding: 24, gap: 14 },
  toggle: { minHeight: 72 },
  preview: { minHeight: 60 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
