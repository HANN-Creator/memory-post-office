import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';

const rows = [[1, 2, 3], [4, 5, 6], [7, 8, 9], [0, 'delete']] as const;

export function NumberKeypad({ onDigit, onDelete, canDelete, disabled }: {
  onDigit: (digit: number) => void;
  onDelete: () => void;
  canDelete: boolean;
  disabled?: boolean;
}) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  return <View style={styles.pad}>
    {rows.map((row, index) => <View key={index} style={styles.row}>
      {row.map(key => {
        const deleteKey = key === 'delete';
        const inactive = !!disabled || (deleteKey && !canDelete);
        return <Pressable key={key} accessibilityRole="button"
          accessibilityLabel={deleteKey ? '마지막 숫자 지우기' : `${key} 입력`}
          accessibilityState={{ disabled: inactive }} disabled={inactive}
          onPress={deleteKey ? onDelete : () => onDigit(key)}
          style={({ pressed }) => [styles.key, key === 0 && styles.zero, deleteKey && styles.deleteKey,
            inactive && styles.inactive, pressed && styles.pressed]}>
          <Text style={deleteKey ? styles.deleteLabel : styles.digit}>{deleteKey ? '지우기' : key}</Text>
        </Pressable>;
      })}
    </View>)}
  </View>;
}

const baseStyles = StyleSheet.create({
  pad: { alignSelf: 'center', width: '100%', maxWidth: 460, gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  key: { flex: 1, minWidth: 0, minHeight: 62, paddingVertical: 7, paddingHorizontal: 3, borderRadius: 15,
    justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#829D7D', backgroundColor: '#FFFFFF' },
  zero: { flex: 2 },
  deleteKey: { backgroundColor: '#F3F1E8' },
  digit: { fontFamily: fonts.bold, fontSize: 31, lineHeight: 40, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  deleteLabel: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 25, color: colors.ink, textAlign: 'center', includeFontPadding: false },
  pressed: { backgroundColor: '#E4EFDF' },
  inactive: { opacity: 0.55 },
});

const tabletStyles = {
  pad: { maxWidth: 520, gap: 10 },
  row: { gap: 10 },
  key: { minHeight: 76 },
};
