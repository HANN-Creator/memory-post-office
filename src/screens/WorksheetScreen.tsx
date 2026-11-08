import { useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { activities } from '../data/activities';
import { worksheets } from '../data/worksheets';
import { authErrorMessage } from '../services/auth';
import { dataService } from '../services/data';
import { useSession } from '../services/session';
import { playSound } from '../features/sound/sounds';
import { fonts } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

export function WorksheetScreen({ navigation, route }: HomeStackScreenProps<'Worksheet'>) {
  const sheet = worksheets.find(item => item.id === route.params.id);
  const session = useSession();
  const { width } = useWindowDimensions();
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const requestId = useRef(randomUUID());
  if (!sheet) return <DetailLayout title="학습지를 찾을 수 없어요" onBack={() => navigation.goBack()}><PrimaryButton title="목록으로 돌아가기" onPress={() => navigation.goBack()} /></DetailLayout>;
  const currentSheet = sheet;
  const activityId = currentSheet.activityId;
  const activityTitle = activities.find(item => item.id === activityId)?.domain ?? currentSheet.categoryTitle;
  const pageWidth = Math.min(640, Math.max(250, width - 52)) * zoom;

  async function finish() {
    if (busy) return;
    setNotice('');
    if (session) {
      setBusy(true);
      try {
        await dataService.submitExercise(requestId.current, currentSheet.id, 'completed');
        void playSound('saved');
      } catch (error) {
        setNotice(authErrorMessage(error));
        setBusy(false);
        return;
      }
      setBusy(false);
    }
    void playSound('complete');
    navigation.replace('ActivityComplete', { activityId, count: 1, correct: 0, saved: !!session, worksheetTitle: currentSheet.title });
  }

  return <DetailLayout title={currentSheet.title} badge={currentSheet.categoryTitle} description="학습지를 천천히 살펴보세요. 필요하면 확대할 수 있어요." onBack={() => navigation.goBack()}>
    <View style={styles.noticeBox}><Text style={styles.noticeTitle}>종이 학습지를 그대로 담았어요</Text><Text style={styles.noticeText}>화면에서 확대해 보거나, 인쇄해서 연필로 풀어보세요. 다 살펴본 뒤 아래 버튼을 눌러 마치면 활동 기록에 남아요.</Text></View>
    <View style={styles.tools}>
      <Text style={styles.zoomLabel}>그림 크기</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="학습지 축소" accessibilityState={{ disabled: zoom <= 1 }} disabled={zoom <= 1} onPress={() => setZoom(value => Math.max(1, +(value - 0.25).toFixed(2)))} style={[styles.zoomButton, zoom <= 1 && styles.zoomDisabled]}><Text style={styles.zoomSymbol}>−</Text></Pressable>
      <Text accessibilityLiveRegion="polite" style={styles.zoomValue}>{Math.round(zoom * 100)}%</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="학습지 확대" accessibilityState={{ disabled: zoom >= 2 }} disabled={zoom >= 2} onPress={() => setZoom(value => Math.min(2, +(value + 0.25).toFixed(2)))} style={[styles.zoomButton, zoom >= 2 && styles.zoomDisabled]}><Text style={styles.zoomSymbol}>＋</Text></Pressable>
    </View>
    <ScrollView horizontal showsHorizontalScrollIndicator accessibilityLabel="확대된 학습지 좌우로 보기" contentContainerStyle={styles.pageScroll}>
      <Image source={currentSheet.image} accessibilityLabel={`${currentSheet.number}번 ${currentSheet.title} 원본 학습지`} resizeMode="stretch" style={[styles.page, { width: pageWidth, height: pageWidth * 1.414 }]} />
    </ScrollView>
    <Text style={styles.caption}>{currentSheet.number}번 · {activityTitle}</Text>
    <ServiceNotice message={busy ? '활동 기록을 저장하고 있어요.' : notice} />
    <PrimaryButton title="학습지 활동 마치기" busy={busy} onPress={() => void finish()} style={styles.finish} />
  </DetailLayout>;
}

const styles = StyleSheet.create({
  noticeBox: { marginBottom: 15, padding: 16, gap: 7, backgroundColor: '#F4F2E9', borderRadius: 18 },
  noticeTitle: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 26, color: '#4D5644', includeFontPadding: false },
  noticeText: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 26, color: '#666764', includeFontPadding: false },
  tools: { marginBottom: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 11 },
  zoomLabel: { marginRight: 'auto', fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: '#4D5644', includeFontPadding: false },
  zoomButton: { width: 48, height: 48, borderRadius: 15, backgroundColor: '#FFF0C5', alignItems: 'center', justifyContent: 'center' },
  zoomDisabled: { opacity: 0.45 },
  zoomSymbol: { fontFamily: fonts.medium, fontSize: 27, lineHeight: 34, color: '#65512A', includeFontPadding: false },
  zoomValue: { minWidth: 54, textAlign: 'center', fontFamily: fonts.bold, fontSize: 16, lineHeight: 24, color: '#4D5644', includeFontPadding: false },
  pageScroll: { paddingHorizontal: 2, alignItems: 'flex-start' },
  page: { borderRadius: 8, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E7E2D5' },
  caption: { marginTop: 10, marginBottom: 8, textAlign: 'center', fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, color: '#74786B', includeFontPadding: false },
  finish: { marginTop: 8 },
});
