import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { WalkFooter } from '../components/WalkChrome';
import { PrimaryButton } from '../components/PrimaryButton';
import { AppIcon } from '../components/AppIcon';
import { useWalk } from '../features/walk/WalkContext';
import { useRoadRecommendations } from '../features/walk/useRoadRecommendations';
import { canStartRoadCourse } from '../features/walk/roadRoutes';
import { NearbyMap } from '../features/walk/NearbyMap';
import { styles } from '../features/walk/routeStyles';
import type { WalkScreenProps } from '../navigation/types';

export function RoadRoutesScreen({ navigation, onPreview }: WalkScreenProps<'WalkRoutes'> & { onPreview: () => void }) {
  const { plan, selectedId, setSelectedId, selectedPlaces, selectedAvoidPlaces } = useWalk();
  const { input, result, busy, stage, elapsedSeconds, error, refresh, cancel } = useRoadRecommendations();
  const connecting = stage === 'connecting';
  const progressTitle = connecting ? '서버에 연결하고 있어요'
    : stage === 'locating' ? '현재 위치를 확인하고 있어요' : '걸을 수 있는 길을 찾고 있어요';
  const [startError, setStartError] = useState('');
  const focused = useIsFocused();
  const { height, width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const courses = result?.courses ?? [];
  const selected = courses.find(course => course.id === selectedId);
  const mapHeight = Math.max((height < 600 && fontScale <= 1.25 ? 220 : 310) + insets.top, height - 456 - insets.bottom);
  const hasPoints = !!result || selectedPlaces.length > 0 || selectedAvoidPlaces.length > 0;
  const cardWidth = fontScale > 1.25 ? 216 : Math.min(176, Math.max(152, (Math.min(width, 480) - 58) / 2));
  return <View style={styles.screen}>
    {focused && <StatusBar style="dark" />}
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={{ height: mapHeight, backgroundColor: '#EAECDD' }}>
        {hasPoints ? <NearbyMap position={result?.origin ?? null} places={selectedPlaces} avoidPlaces={selectedAvoidPlaces}
          routeCoordinates={selected?.coordinates} detailed={false} topInset={insets.top + 80} recenterVersion={0} />
          : <View style={[styles.empty, { flex: 1, paddingTop: insets.top + 100 }]}>
            {busy ? <ActivityIndicator size="large" color="#738A66" /> : <AppIcon name="map" size={48} color="#738A66" />}
            <Text style={styles.emptyCopy}>{busy ? progressTitle : '현재 위치에서 출발해\n다시 돌아오는 길을 찾아드려요.'}</Text>
          </View>}
        <View pointerEvents="box-none" style={[styles.mapHeader, { paddingTop: insets.top + 10 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="산책 준비로 돌아가기" onPress={() => navigation.goBack()} style={styles.back}><AppIcon name="back" size={24} color="#4F5947" /></Pressable>
          <View style={styles.headingCopy}><Text accessibilityRole="header" style={styles.mapTitle}>추천 산책길</Text>
            <Text style={styles.mapSubtitle}>왕복 {plan.minutes}분{selectedAvoidPlaces.length ? ` · × ${selectedAvoidPlaces.length}곳 회피` : ''}</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="내 주변 지도 보기" onPress={() => navigation.navigate('WalkNearby')} style={styles.nearby}><AppIcon name="map" size={19} color="#59654D" /><Text style={styles.nearbyLabel}>내 주변</Text></Pressable>
        </View>
      </View>
      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />
        <View style={styles.sheetHeading}>
          <View style={styles.headingCopy}><Text accessibilityRole="header" style={styles.title}>{busy ? progressTitle : courses.length ? '어떤 길로 걸어볼까요?' : result ? '조건에 맞는 길을 찾지 못했어요' : '내 주변 산책길 찾기'}</Text>
            <Text style={styles.subtitle}>{courses.length ? `${courses.length}개의 실제 도보 코스` : '× 핀 주변 50m를 지나는 경로는 제외해요.'}</Text></View>
          <Pressable accessibilityRole="button" onPress={() => navigation.goBack()} style={styles.change}><Text style={styles.changeLabel}>조건 변경</Text></Pressable>
        </View>
        {courses.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.courseStrip}
          contentContainerStyle={styles.courses} snapToInterval={cardWidth + 12} decelerationRate="fast" accessibilityRole="radiogroup" accessibilityLabel="실제 산책 코스 선택">
          {courses.map((course, index) => {
            const checked = selected?.id === course.id;
            return <Pressable key={course.id} accessibilityRole="radio" accessibilityState={{ checked }} aria-checked={checked}
              accessibilityLabel={`${index + 1}번 ${course.title}, 약 ${course.minutes}분, ${course.distance}킬로미터`}
              onPress={() => { setStartError(''); setSelectedId(course.id); }} style={[styles.card, { width: cardWidth }, checked && styles.selected]}>
              <View style={styles.cardTop}><Text style={[styles.number, checked && styles.selectedInk]}>{index + 1}</Text>
                {index === 0 && <Text style={[styles.recommend, checked && styles.recommendSelected]}>추천</Text>}
                {checked && <AppIcon name="check" size={18} color="#76591F" />}</View>
              <Text style={styles.courseTitle}>{course.title}</Text>
              <View style={styles.metrics}><Text style={styles.time}>약 {course.minutes}분</Text><Text style={styles.distance}>{course.distance} km</Text></View>
              <View style={styles.divider} />
              <Text style={styles.detail}>횡단보도 {course.crossings}곳{ '\n' }육교 {course.bridges} · 지하보도 {course.underpasses}{ '\n' }{selectedAvoidPlaces.length ? '× 회피 구역 검사 완료' : '출발지로 돌아오는 코스'}</Text>
            </Pressable>;
          })}
        </ScrollView>}
        <View style={[styles.notice, { paddingTop: 14, paddingBottom: 16, gap: 10 }]}>
          {busy && <Text style={styles.noticeText}>{elapsedSeconds}초 경과 · {connecting ? '1/3 서버 연결' : stage === 'locating' ? '2/3 현재 위치' : '3/3 경로 확인'}</Text>}
          {connecting && <Text accessibilityLiveRegion="polite" style={styles.noticeText}>{elapsedSeconds >= 15
            ? '연결이 늦어져 자동으로 다시 확인하고 있어요. 서버가 준비되는 데 시간이 걸릴 수 있어요.'
            : '서버 연결을 확인하고 있어요. 첫 연결은 잠시 걸릴 수 있어요.'}</Text>}
          {stage === 'locating' && <Text style={styles.noticeText}>위치 권한을 허용하고 잠시 기다려 주세요.</Text>}
          {!!error && <Text accessibilityRole="alert" style={styles.avoidanceNotice}>{error}</Text>}
          {!!startError && <Text accessibilityRole="alert" style={styles.avoidanceNotice}>{startError}</Text>}
          {result && !courses.length && <Text style={styles.noticeText}>시간·방문 장소·회피 구역을 모두 만족하는 후보가 없어요. 조건을 바꾸거나 다른 위치에서 다시 찾아주세요.</Text>}
          {!!result?.excludedCount && <Text style={styles.noticeText}>회피 구역이나 산책 조건을 만족하지 못한 경로는 제외했어요.</Text>}
          {result?.incomplete && <Text style={styles.noticeText}>일부 후보까지만 확인했어요. 확인을 마친 코스만 표시해요.</Text>}
          {result && <Text style={styles.noticeText}>도보 경로: TMAP · 시설 수는 제공된 안내 기준이에요. 현장 통행 상황과 다를 수 있어요.</Text>}
          <PrimaryButton title={connecting ? '길찾기 준비 중' : busy ? '산책길 찾는 중' : result ? '현재 위치에서 다시 찾기' : '현재 위치로 길찾기'} busy={busy}
            onPress={() => { setStartError(''); void refresh(); }} style={styles.start} />
          {busy && <Pressable accessibilityRole="button" accessibilityLabel="길찾기 취소" onPress={cancel} style={styles.change}><Text style={styles.changeLabel}>취소</Text></Pressable>}
          <Text style={styles.noticeText}>누르면 현재 위치와 선택한 방문 좌표를 길찾기 서버와 TMAP에 보내요. 회피 지점은 앱에서 검사하며, 필요하면 우회용 경유 좌표도 보내요.</Text>
          {!selectedPlaces.length && !selectedAvoidPlaces.length && <Pressable accessibilityRole="button" onPress={onPreview} style={styles.change}><Text style={styles.changeLabel}>예시 코스 둘러보기</Text></Pressable>}
        </View>
      </View>
    </ScrollView>
    <WalkFooter><PrimaryButton title="모험 시작" disabled={!selected || busy} style={styles.start} onPress={() => {
      if (canStartRoadCourse(selected, result, input)) navigation.navigate('WalkSession', { courseId: selected!.id });
      else { setSelectedId(null); setStartError('시간이 지났거나 조건이 바뀌었어요. 현재 위치에서 다시 찾아주세요.'); }
    }} /></WalkFooter>
  </View>;
}
