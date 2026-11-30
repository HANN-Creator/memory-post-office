import { useActivityLayout, useResponsiveTextStyles } from '../layout';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { colors, fonts } from '../theme';

export type WeatherKind = 'partly' | 'sunny' | 'rainy';
const forecast: readonly { day: string; label: string; icon: WeatherKind }[] = [
  { day: '5일', label: '구름 낀 맑음', icon: 'partly' },
  { day: '6일', label: '맑음', icon: 'sunny' },
  { day: '7일', label: '비', icon: 'rainy' },
  { day: '8일', label: '맑음', icon: 'sunny' },
];
export const weather12Reading = forecast.map(item => `${item.day} ${item.label}`).join(', ');

function WeatherIcon({ kind, size }: { kind: WeatherKind; size: number }) {
  return <Svg width={size} height={size} viewBox="0 0 64 64" accessible={false}>
    {kind === 'sunny' && <>
      {Array.from({ length: 8 }, (_, index) => {
        const angle = index * Math.PI / 4;
        return <Line key={index} x1={32 + Math.cos(angle) * 20} y1={32 + Math.sin(angle) * 20}
          x2={32 + Math.cos(angle) * 27} y2={32 + Math.sin(angle) * 27}
          stroke="#ED9D21" strokeWidth={3.5} strokeLinecap="round" />;
      })}
      <Circle cx={32} cy={32} r={15} fill="#FFC45C" stroke="#E99521" strokeWidth={2} />
    </>}
    {kind === 'partly' && <>
      <Circle cx={44} cy={22} r={12} fill="#FFC45C" stroke="#E99521" strokeWidth={2} />
      <Path d="M 12 43 C 5 41 7 30 16 28 C 19 17 36 18 40 28 C 52 26 58 44 46 48 L 17 48 C 15 48 13 46 12 43 Z"
        fill="#BBDCF0" stroke="#6DA5CB" strokeWidth={2.5} />
    </>}
    {kind === 'rainy' && <>
      <Path d="M 7 31 Q 32 7 57 31 Q 45 26 32 31 Q 20 26 7 31 Z" fill="#F7AF4A" stroke="#C9792A" strokeWidth={2.5} />
      <Path d="M 32 31 L 32 49 Q 32 57 40 54" fill="none" stroke="#9A663E" strokeWidth={3} strokeLinecap="round" />
      <Path d="M 16 8 L 13 15 M 29 5 L 26 12 M 43 8 L 40 15" stroke="#64B6E4" strokeWidth={3.5} strokeLinecap="round" />
    </>}
  </Svg>;
}

export function Weather12Table({ days = forecast, month }: { days?: readonly { day: string; label: string; icon: WeatherKind }[]; month?: number }) {
  const { tablet } = useActivityLayout();
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  return <View style={styles.wrap}>
    <Text style={styles.title}>{month ? `${month}월 ` : ''}{days[0]?.day}부터 {days.at(-1)?.day}까지의 날씨</Text>
    <View style={styles.table} accessibilityLabel="날짜별 날씨 예보 표">
      <View style={styles.row}>
        {days.map((item, index) => <View key={item.day} style={[styles.dateCell, index < days.length - 1 && styles.cellDivider]}>
          <Text style={styles.date}>{item.day}</Text>
        </View>)}
      </View>
      <View style={styles.row}>
        {days.map((item, index) => <View key={item.day} accessible accessibilityLabel={`${item.day} ${item.label}`}
          style={[styles.weatherCell, index < days.length - 1 && styles.cellDivider]}>
          <WeatherIcon kind={item.icon} size={tablet ? 66 : 46} />
          <Text style={styles.weatherLabel}>{item.label}</Text>
        </View>)}
      </View>
    </View>
  </View>;
}

const baseStyles = StyleSheet.create({
  wrap: { marginTop: 17 },
  title: { marginBottom: 9, fontFamily: fonts.bold, fontSize: 22, lineHeight: 33, color: colors.ink, includeFontPadding: false },
  table: { overflow: 'hidden', borderRadius: 15, borderWidth: 2, borderColor: '#9BAA8F', backgroundColor: '#FFFFFF' },
  row: { flexDirection: 'row' },
  dateCell: { width: '25%', minHeight: 63, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: '#9BAA8F', backgroundColor: '#FFF0BE' },
  cellDivider: { borderRightWidth: 2, borderRightColor: '#9BAA8F' },
  date: { fontFamily: fonts.bold, fontSize: 27, lineHeight: 39, color: '#262C28', includeFontPadding: false },
  weatherCell: { width: '25%', minHeight: 114, paddingHorizontal: 2, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' },
  weatherLabel: { marginTop: 4, fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, textAlign: 'center', color: '#333C35', includeFontPadding: false },
});

const tabletStyles = { dateCell: { minHeight: 71 }, weatherCell: { minHeight: 134 } };
