import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

export function ServiceNotice({ message }: { message: string }) {
  if (!message) return null;
  return <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.box}><Text style={styles.text}>{message}</Text></View>;
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.cream, padding: 16, borderRadius: 16, marginTop: 14 },
  text: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 24, color: colors.goldInk },
});
