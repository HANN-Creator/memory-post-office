import { useEffect, useState } from 'react';
import { useEvent, useEventListener } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useIsFocused } from '@react-navigation/native';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { useAppLayout, useResponsiveTextStyles } from '../layout';
import { DetailLayout } from '../components/DetailLayout';
import { fonts } from '../theme';
import type { HomeStackScreenProps } from '../navigation/types';

const videoSource = require('../../assets/videos/boyak-friend-dance.mp4');
const posterSource = require('../../assets/images/boyak-friend-dance.jpg');
const videoDuration = 129;

function timeLabel(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function DanceAlongScreen({ navigation }: HomeStackScreenProps<'DanceAlong'>) {
  const { width, height, tablet } = useAppLayout(true);
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const videoSize = tablet ? Math.min(width - 64, Math.max(420, Math.round(height * 0.66)), 680) : Math.min(Math.max(240, width - 48), 560);
  const focused = useIsFocused();
  const player = useVideoPlayer(videoSource, instance => {
    instance.loop = false;
    instance.timeUpdateEventInterval = 0.25;
  });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const [started, setStarted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [slow, setSlow] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(100);

  useEventListener(player, 'timeUpdate', event => setElapsed(event.currentTime));
  useEventListener(player, 'playToEnd', () => {
    if (navigation.isFocused()) navigation.replace('DanceComplete');
  });
  useEffect(() => { if (!focused) player.pause(); }, [focused, player]);

  function togglePlayback() {
    if (isPlaying) {
      player.pause();
      return;
    }
    setStarted(true);
    player.play();
  }

  function restart() {
    player.currentTime = 0;
    setElapsed(0);
    setStarted(true);
    player.play();
  }

  function changeVolume(amount: number) {
    const next = Math.max(0, Math.min(100, volume + amount));
    player.volume = next / 100;
    player.muted = false;
    setVolume(next);
    setMuted(false);
  }

  function toggleMute() {
    if (muted || volume === 0) {
      const next = volume === 0 ? 50 : volume;
      player.volume = next / 100;
      player.muted = false;
      setVolume(next);
      setMuted(false);
    } else {
      player.muted = true;
      setMuted(true);
    }
  }

  const duration = player.duration > 0 ? player.duration : videoDuration;
  const progress = Math.min(100, Math.max(0, (elapsed / duration) * 100));

  return <DetailLayout title="율동 따라하기" badge="몸 움직이기 · 약 2분" description="「보약같은 친구」 음악에 맞춰 편한 속도로 따라 해보세요." onBack={() => { player.pause(); navigation.goBack(); }}>
    <View style={styles.intro}>
      <Text style={styles.introTitle}>보약같은 친구</Text>
      <Text style={styles.introText}>영상을 보며 팔과 손을 천천히 움직여요.</Text>
    </View>

    <View style={[styles.videoFrame, { width: videoSize, height: videoSize }]}>
      <VideoView player={player} nativeControls={false} contentFit="contain" style={[styles.video, !started && styles.videoHidden]} />
      {!started && <Image source={posterSource} resizeMode="contain" style={styles.poster} accessible={false} />}
      {!started && <Pressable accessibilityRole="button" accessibilityLabel="율동 영상 재생하기" onPress={togglePlayback} style={({ pressed }) => [styles.posterPlay, pressed && styles.pressed]}>
        <AppIcon name="play" size={31} color="#65434A" />
      </Pressable>}
      {status === 'loading' && started && <View pointerEvents="none" style={styles.loading}><Text style={styles.loadingText}>영상 준비 중…</Text></View>}
    </View>

    <View style={styles.progressRow}>
      <Text style={styles.time}>{timeLabel(elapsed)}</Text>
      <Text style={styles.time}>전체 {timeLabel(duration)}</Text>
    </View>
    <View accessibilityRole="progressbar" accessibilityLabel="율동 영상 진행" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress) }} style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${progress}%` }]} />
    </View>

    {status === 'error' && <Text accessibilityLiveRegion="polite" style={styles.error}>영상을 재생할 수 없어요. 화면을 다시 열어 주세요.</Text>}

    <Pressable accessibilityRole="button" accessibilityLabel={isPlaying ? '영상 일시정지' : '영상 재생'} onPress={togglePlayback}
      style={({ pressed }) => [styles.mainButton, pressed && styles.pressed]}>
      <AppIcon name={isPlaying ? 'pause' : 'play'} size={28} color="#65434A" />
      <Text style={styles.mainButtonText}>{isPlaying ? '잠시 멈추기' : '영상 재생하기'}</Text>
    </Pressable>

    <View style={styles.controls}>
      <Pressable accessibilityRole="button" accessibilityLabel="영상 처음부터 다시 보기" onPress={restart} style={({ pressed }) => [styles.controlButton, pressed && styles.pressed]}>
        <AppIcon name="replay" size={24} color="#65434A" /><Text style={styles.controlText}>처음부터</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={slow ? '보통 속도로 보기' : '천천히 보기'} accessibilityState={{ selected: slow }}
        onPress={() => { const next = !slow; player.playbackRate = next ? 0.75 : 1; setSlow(next); }} style={({ pressed }) => [styles.controlButton, slow && styles.selectedControl, pressed && styles.pressed]}>
        <Text style={styles.speedMark}>{slow ? '1×' : '¾×'}</Text><Text style={styles.controlText}>{slow ? '보통 속도' : '천천히'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={muted || volume === 0 ? '소리 켜기' : '소리 끄기'} accessibilityState={{ selected: muted || volume === 0 }}
        onPress={toggleMute} style={({ pressed }) => [styles.controlButton, pressed && styles.pressed]}>
        <AppIcon name={muted || volume === 0 ? 'muted' : 'sound'} size={24} color="#65434A" /><Text style={styles.controlText}>{muted || volume === 0 ? '소리 켜기' : '소리 끄기'}</Text>
      </Pressable>
    </View>

    <View style={styles.volumeCard}>
      <View style={styles.volumeHeader}>
        <Text style={styles.volumeTitle}>소리 크기</Text>
        <Text accessibilityLiveRegion="polite" style={styles.volumeValue}>{muted ? '꺼짐' : `${volume}%`}</Text>
      </View>
      <View style={styles.volumeControls}>
        <Pressable accessibilityRole="button" accessibilityLabel="소리 10퍼센트 줄이기" accessibilityState={{ disabled: volume === 0 && !muted }} disabled={volume === 0 && !muted}
          onPress={() => changeVolume(-10)} style={({ pressed }) => [styles.volumeButton, volume === 0 && !muted && styles.volumeButtonDisabled, pressed && styles.pressed]}>
          <Text style={styles.volumeButtonText}>−</Text>
        </Pressable>
        <View accessibilityRole="progressbar" accessibilityLabel="현재 소리 크기" accessibilityValue={{ min: 0, max: 100, now: muted ? 0 : volume }} style={styles.volumeTrack}>
          <View style={[styles.volumeFill, { width: `${muted ? 0 : volume}%` }]} />
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="소리 10퍼센트 키우기" accessibilityState={{ disabled: volume === 100 && !muted }} disabled={volume === 100 && !muted}
          onPress={() => changeVolume(10)} style={({ pressed }) => [styles.volumeButton, volume === 100 && !muted && styles.volumeButtonDisabled, pressed && styles.pressed]}>
          <Text style={styles.volumeButtonText}>＋</Text>
        </Pressable>
      </View>
    </View>

    <Text style={styles.note}>동작이 힘들면 영상을 멈추고 편하게 쉬어가세요.</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="홈으로 돌아가기" onPress={() => { player.pause(); navigation.popTo('HomeOverview'); }} style={({ pressed }) => [styles.homeButton, pressed && styles.pressed]}>
      <Text style={styles.homeButtonText}>홈으로 돌아가기</Text>
    </Pressable>
  </DetailLayout>;
}

const baseStyles = StyleSheet.create({
  intro: { padding: 18, borderRadius: 22, backgroundColor: '#FFF2D7', gap: 4, marginBottom: 18 },
  introTitle: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 35, color: '#604B31' },
  introText: { fontFamily: fonts.regular, fontSize: 20, lineHeight: 32, color: '#665E50' },
  videoFrame: { alignSelf: 'center', overflow: 'hidden', borderRadius: 24, backgroundColor: '#F8DEE1' },
  video: { width: '100%', height: '100%' },
  videoHidden: { opacity: 0 },
  poster: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, width: '100%', height: '100%' },
  posterPlay: { position: 'absolute', left: '50%', top: '50%', marginLeft: -35, marginTop: -35, width: 70, height: 70, borderRadius: 35, backgroundColor: '#FFFDF8', alignItems: 'center', justifyContent: 'center', elevation: 2 },
  loading: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 18 },
  loadingText: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 14, overflow: 'hidden', backgroundColor: '#FFFAED', fontFamily: fonts.medium, fontSize: 17, color: '#65434A' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
  time: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 27, color: '#675F56' },
  progressTrack: { height: 12, borderRadius: 8, overflow: 'hidden', backgroundColor: '#F0E6DE', marginTop: 7 },
  progressFill: { height: '100%', borderRadius: 8, backgroundColor: '#D9949B' },
  error: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: '#A03B2E', marginTop: 12 },
  mainButton: { minHeight: 64, marginTop: 22, borderRadius: 20, backgroundColor: '#F5C8CD', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 16 },
  mainButtonText: { fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: '#65434A' },
  controls: { flexDirection: 'row', gap: 8, marginTop: 12 },
  controlButton: { flex: 1, minHeight: 70, borderWidth: 1, borderColor: '#EED8D9', borderRadius: 18, backgroundColor: '#FFFAF9', alignItems: 'center', justifyContent: 'center', padding: 5, gap: 2 },
  selectedControl: { backgroundColor: '#FBE7E9' },
  controlText: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 26, color: '#65434A', textAlign: 'center' },
  speedMark: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 27, color: '#65434A' },
  volumeCard: { marginTop: 14, padding: 16, borderRadius: 20, backgroundColor: '#FFF3F3', gap: 12 },
  volumeHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  volumeTitle: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#65434A' },
  volumeValue: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#65434A' },
  volumeControls: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  volumeButton: { width: 60, height: 60, borderRadius: 18, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E9C4C8', alignItems: 'center', justifyContent: 'center' },
  volumeButtonDisabled: { opacity: 0.45 },
  volumeButtonText: { fontFamily: fonts.bold, fontSize: 31, lineHeight: 42, color: '#65434A' },
  volumeTrack: { flex: 1, height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: '#EBCFD2' },
  volumeFill: { height: '100%', borderRadius: 7, backgroundColor: '#B76872' },
  note: { marginTop: 18, fontFamily: fonts.regular, fontSize: 18, lineHeight: 28, color: '#6E7063' },
  homeButton: { minHeight: 56, marginTop: 18, borderRadius: 18, backgroundColor: '#F0F1E8', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  homeButtonText: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: '#555E4E' },
  pressed: { opacity: 0.78 },
});

const tabletStyles = {
  mainButton: { minHeight: 68 },
  controlButton: { minHeight: 66 },
  volumeButton: { minHeight: 60, width: 60 },
} satisfies Partial<Record<keyof typeof baseStyles, object>>;
