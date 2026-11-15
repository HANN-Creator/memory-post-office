import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WalkFooter } from '../components/WalkChrome';
import { WalkMap } from '../components/WalkMap';
import { PrimaryButton } from '../components/PrimaryButton';
import { AppIcon } from '../components/AppIcon';
import { avoidOptions } from '../data/walks';
import { useWalk } from '../features/walk/WalkContext';
import { NearbyMap } from '../features/walk/NearbyMap';
import { recommendWalkCourses, canStartWalkCourse } from '../features/walk/walkRecommendations';
import { AVOID_RADIUS_METERS } from '../features/walk/routeAvoidance';
import { styles } from '../features/walk/routeStyles';
import { RoadRoutesScreen } from './RoadRoutesScreen';
import type { WalkScreenProps } from '../navigation/types';

export function WalkRoutesScreen(props: WalkScreenProps<'WalkRoutes'>) {
  const [preview, setPreview] = useState(false);
  const { selectedPlaces, selectedAvoidPlaces } = useWalk();
  return preview && !selectedPlaces.length && !selectedAvoidPlaces.length
    ? <PreviewRoutes {...props} onRealRoutes={() => setPreview(false)} />
    : <RoadRoutesScreen {...props} onPreview={() => setPreview(true)} />;
}

function PreviewRoutes({ navigation, onRealRoutes }: WalkScreenProps<'WalkRoutes'> & { onRealRoutes: () => void }) {
  const { plan, selectedId, setSelectedId, selectedPlaces, selectedAvoidPlaces } = useWalk();
  const focused = useIsFocused();
  const { height, width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const recommendations = useMemo(() => recommendWalkCourses(plan, selectedAvoidPlaces), [plan, selectedAvoidPlaces]);
  const { courses, blockedCount, needsRoadData } = recommendations;
  const selectedIndex = courses.findIndex(course => course.id === selectedId);
  const selected = courses[selectedIndex];
  useEffect(() => { if (selectedId && !selected) setSelectedId(null); }, [selectedId, selected, setSelectedId]);
  const mapHeight = Math.max((height < 600 && fontScale <= 1.25 ? 220 : 310) + insets.top, height - 456 - insets.bottom);
  const cardWidth = fontScale > 1.25 ? 216 : Math.min(176, Math.max(152, (Math.min(width, 480) - 58) / 2));

  return <View style={styles.screen}>
    {focused && <StatusBar style="dark" />}
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View>
        {needsRoadData ? <View style={{ height: mapHeight }}><NearbyMap position={null} places={selectedPlaces} avoidPlaces={selectedAvoidPlaces}
          detailed={false} topInset={insets.top + 80} recenterVersion={0} /></View>
          : <WalkMap key={selected?.id ?? 'overview'} height={mapHeight} course={selected} showNotice={false} />}
        <View pointerEvents="box-none" style={[styles.mapHeader, { paddingTop: insets.top + 10 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="산책 준비로 돌아가기" onPress={() => navigation.goBack()} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
            <AppIcon name="back" size={24} color="#4F5947" />
          </Pressable>
          <View style={styles.headingCopy}>
            <Text accessibilityRole="header" style={styles.mapTitle}>{needsRoadData ? '회피할 길 확인' : '추천 산책길'}</Text>
            <Text style={styles.mapSubtitle}>{needsRoadData ? `× 핀 ${selectedAvoidPlaces.length}곳 · 반경 ${AVOID_RADIUS_METERS}m` : `왕복 ${plan.minutes}분 · 코스 미리보기`}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="내 주변 실제 산책길 찾기" onPress={onRealRoutes} style={({ pressed }) => [styles.nearby, pressed && styles.pressed]}>
            <AppIcon name="map" size={19} color="#59654D" /><Text style={styles.nearbyLabel}>실제 길찾기</Text>
          </Pressable>
        </View>
        {!needsRoadData && <View pointerEvents="none" style={styles.routeLabel}>
          <View style={styles.routeDot} />
          <Text accessibilityLiveRegion="polite" style={styles.routeLabelText}>{selected ? `${selectedIndex + 1}번 · ${selected.title}` : courses.length ? '코스를 고르면 경로가 보여요' : '조건을 바꿔 다른 길을 찾아보세요'}</Text>
        </View>}
      </View>

      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />
        <View style={styles.sheetHeading}>
          <View style={styles.headingCopy}>
            <Text accessibilityRole="header" style={styles.title}>{needsRoadData ? '회피 여부를 확인할 경로가 없어요' : courses.length ? '어떤 길로 걸어볼까요?' : '산책 조건을 바꿔볼까요?'}</Text>
            <Text style={styles.subtitle}>{needsRoadData ? '피할 지점을 통과하지 않는 길만 추천해요.' : courses.length ? `${courses.length}개의 코스를 옆으로 넘겨보세요` : '선택한 조건에 맞는 예시 코스가 없어요.'}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="산책 조건 바꾸기" onPress={() => navigation.goBack()} style={({ pressed }) => [styles.change, pressed && styles.pressed]}>
            <Text style={styles.changeLabel}>조건 변경</Text>
          </Pressable>
        </View>

        {courses.length > 0 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.courseStrip}
          contentContainerStyle={styles.courses} snapToInterval={cardWidth + 12} decelerationRate="fast" snapToAlignment="start"
          accessibilityRole="radiogroup" accessibilityLabel="산책 코스 선택">
          {courses.map((course, index) => {
            const checked = selected?.id === course.id;
            return <Pressable key={course.id} accessibilityRole="radio"
              accessibilityLabel={`${index + 1}번 ${course.title}, 약 ${course.minutes}분, ${course.distance}킬로미터, ${course.obstacles.length ? course.obstacles.map(id => avoidOptions.find(option => option.id === id)?.label).join(', ') : '평지 위주'}, 횡단보도 ${course.crossings}곳`}
              accessibilityHint="선택하면 지도에 이 코스의 경로가 표시됩니다" accessibilityState={{ checked }} aria-checked={checked}
              onPress={() => setSelectedId(course.id)} style={({ pressed }) => [styles.card, { width: cardWidth }, checked && styles.selected, pressed && styles.pressed]}>
              <View style={styles.cardTop}>
                <Text style={[styles.number, checked && styles.selectedInk]}>{index + 1}</Text>
                {index < 2 && <Text style={[styles.recommend, checked && styles.recommendSelected]}>추천</Text>}
                {checked && <View style={styles.selectionCheck}><AppIcon name="check" size={14} color="#76591F" /></View>}
              </View>
              <Text style={[styles.courseTitle, checked && styles.selectedInk]}>{course.title}</Text>
              <View style={styles.metrics}>
                <Text style={[styles.time, checked && styles.selectedInk]}>약 {course.minutes}분</Text>
                <Text style={[styles.distance, checked && styles.selectedInk]}>{course.distance} km</Text>
              </View>
              <View style={[styles.divider, checked && styles.dividerSelected]} />
              <Text style={[styles.detail, checked && styles.selectedInk]}>{course.obstacles.length ? course.obstacles.map(id => avoidOptions.find(option => option.id === id)?.label).join(' · ') : '평지 위주'}{'\n'}횡단보도 {course.crossings}곳</Text>
            </Pressable>;
          })}
        </ScrollView> : <View style={styles.empty}>
          <AppIcon name="map" size={32} color="#99A083" />
          <Text style={styles.emptyCopy}>{needsRoadData ? '이 지역의 실제 도보 경로를 준비 중이에요.\n확인되지 않은 코스는 추천하지 않아요.' : '걷는 시간이나 가고 싶은 곳, 피할 길을\n조금 바꾸면 다른 코스를 볼 수 있어요.'}</Text>
        </View>}

        <View style={styles.notice}>
          {needsRoadData ? <Text style={styles.noticeText}>× 핀 주변 {AVOID_RADIUS_METERS}m 안을 지나는 길은 제외해요.</Text> : <>
            {blockedCount > 0 && <Text accessibilityLiveRegion="polite" style={styles.avoidanceNotice}>× 회피 구역을 지나는 코스 {blockedCount}개를 제외했어요.</Text>}
            <Text style={styles.noticeText}>예시 지도와 코스예요. 내 주변 경로는 ‘실제 길찾기’에서 확인해 주세요.</Text>
            {selectedPlaces.length > 0 && <Text style={styles.noticeText}>직접 고른 장소 {selectedPlaces.length}곳은 예시 경로에 반영되지 않아요. ‘내 주변’에서 핀을 확인할 수 있어요.</Text>}
          </>}
        </View>
      </View>
    </ScrollView>
    <WalkFooter>
      <PrimaryButton title="모험 시작" disabled={!selected} style={styles.start}
        accessibilityHint={selected ? `${selectedIndex + 1}번 ${selected.title} 코스로 산책 화면을 체험합니다` : '위의 코스 카드를 먼저 선택해주세요'}
        onPress={() => { if (selected && canStartWalkCourse(selected, plan, selectedAvoidPlaces)) navigation.navigate('WalkSession', { courseId: selected.id }); }} />
    </WalkFooter>
  </View>;
}
