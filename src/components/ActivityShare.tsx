import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import type { ActivityShareQuestion } from '../data/practiceSequence';
import { singlePracticeQuestion } from '../data/singlePracticeQuestion';
import { useResponsiveTextStyles } from '../layout';
import { canShareActivityPictureOnWeb, canShareKakaoActivityCard, captureActivityPicture, shareActivityPicture } from '../services/activityPicture';
import { colors, fonts } from '../theme';
import { AppIcon } from './AppIcon';
import { ActivityQuestionPicture } from './ActivityQuestionPicture';

type Props = {
  activityTitle: string;
  question?: ActivityShareQuestion;
  record?: { createdAt: string; detail: string };
};

export function ActivityShare({ activityTitle, question, record }: Props) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const title = activityTitle.trim().slice(0, 120).replace(/[\uD800-\uDBFF]$/, '') || '두뇌 활동';
  const shareTitle = record ? '뇌춘시대 활동 기록' : '뇌춘시대 활동 완료';
  const recordDate = record ? new Date(record.createdAt) : null;
  const date = recordDate && Number.isFinite(recordDate.getTime())
    ? recordDate.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
  const part = useMemo(() => question ? singlePracticeQuestion(question.source, question.number) : undefined,
    [question?.source, question?.number]);
  const answer = part?.kind === 'pick' || part?.kind === 'memory' ? part.answer : undefined;
  const message = question
    ? [`${title} · ${question.number}번 문제를 풀었어요.`, part?.prompt, answer && `정답: ${answer}`, date].filter(Boolean).join('\n')
    : record
    ? [`뇌춘시대에서 ‘${title}’ 활동을 했어요.`, date, record.detail].filter(Boolean).join('\n')
    : `오늘 뇌춘시대에서 ‘${title}’ 활동을 마쳤어요! 저와 함께 기뻐해 주세요.`;
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const operation = useRef(false);
  const pictureRef = useRef<View>(null);
  const [pictureSize, setPictureSize] = useState<{ width: number; height: number }>();
  const [webPicture, setWebPicture] = useState<string>();
  const useWebFallback = Platform.OS === 'web' && (question ? !canShareActivityPictureOnWeb() : !window.navigator.share);
  const useKakaoCard = !!question && canShareKakaoActivityCard();

  useEffect(() => {
    const view = pictureRef.current;
    if (Platform.OS !== 'web' || !open || !view || !pictureSize) return;
    let cancelled = false;
    void captureActivityPicture(view, pictureSize).then(jpeg => {
      if (!cancelled) setWebPicture(jpeg);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [open, pictureSize]);

  function layoutPicture({ width, height }: { width: number; height: number }) {
    if (width < 1 || height < 1) return;
    setPictureSize(previous => previous?.height === height && previous.width === width ? previous : { width, height });
  }

  async function capturePicture() {
    if (webPicture) return webPicture;
    if (!pictureRef.current || !pictureSize) throw new Error('Question picture has not been laid out');
    return captureActivityPicture(pictureRef.current, pictureSize);
  }

  async function share() {
    if (operation.current) return;
    operation.current = true;
    setBusy(true);
    setNotice('');
    try {
      if (question) {
        const jpeg = await capturePicture();
        if (!await shareActivityPicture(jpeg, shareTitle, message)) await copyOnWeb(true);
        return;
      }
      if (Platform.OS !== 'web') {
        await Share.share({ title: shareTitle, message });
        return;
      }
      if (window.navigator.share) {
        await window.navigator.share({ title: shareTitle, text: message });
        return;
      }
      await copyOnWeb();
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      if (question) setNotice('활동 사진과 글을 공유하지 못했어요. 카카오톡 설정이나 연결 상태를 확인하고 다시 시도해 주세요.');
      else if (Platform.OS === 'web') await copyOnWeb();
      else setNotice('위 문구를 복사해 카카오톡 대화창에 붙여넣어 보내세요.');
    } finally {
      setBusy(false);
      operation.current = false;
    }
  }

  async function copyOnWeb(withPicture = false) {
    try {
      await window.navigator.clipboard.writeText(message);
      setNotice(withPicture ? '사진을 내려받고 문구를 복사했어요. 카카오톡에 문구를 붙여넣고 사진을 첨부해 주세요.'
        : '문구를 복사했어요. 카카오톡에서 보낼 대화창을 열고 붙여넣어 주세요.');
    } catch {
      setNotice(withPicture ? '사진을 내려받았어요. 위 문구를 복사한 뒤 카카오톡에서 사진과 함께 보내세요.'
        : '위 문구를 복사해 카카오톡 대화창에 붙여넣어 보내세요.');
    }
  }

  return <>
    <Pressable accessibilityRole="button" accessibilityHint={record ? `${title} 기록을 미리 볼 수 있어요` : undefined}
      onPress={() => {
        setNotice('');
        setOpen(true);
      }}
      style={({ pressed }) => [styles.button, styles.yellow, record && styles.recordButton, pressed && styles.pressed]}>
      <View aria-hidden><AppIcon name="chat" size={record ? 21 : 25} color="#262414" /></View>
      <Text style={[styles.buttonLabel, record && styles.recordButtonLabel]}>활동 공유하기</Text>
    </Pressable>
    <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={styles.overlay}>
        <ScrollView style={styles.viewport} contentContainerStyle={styles.modalScroll}>
          <View accessibilityViewIsModal style={styles.dialog}>
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.title}>{record ? '활동 기록 공유 미리보기' : '활동 공유 미리보기'}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="닫기" onPress={() => setOpen(false)} style={styles.close}>
                <Text aria-hidden style={styles.closeLabel}>×</Text>
              </Pressable>
            </View>
            <View style={styles.preview}>
              <Text style={styles.previewTitle}>뇌춘시대 두뇌 알림장</Text>
              <Text selectable style={styles.body}>{message}</Text>
            </View>
            {!!notice && <Text accessibilityLiveRegion="polite" style={styles.body}>{notice}</Text>}
            <Pressable accessibilityRole="button" accessibilityState={{ busy }} disabled={busy || (!!question && !pictureSize)}
              onPress={() => void share()} style={({ pressed }) => [styles.button, styles.yellow, pressed && styles.pressed]}>
              <Text style={styles.buttonLabel}>{busy ? '공유를 준비하고 있어요' : useWebFallback
                ? question ? '사진 내려받고 문구 복사하기' : '공유할 문구 복사하기'
                : useKakaoCard ? '카카오톡에 사진과 글 보내기' : '공유할 앱 선택하기'}</Text>
            </Pressable>
            {open && question && <ActivityQuestionPicture question={question} pictureRef={pictureRef} onReady={layoutPicture} />}
          </View>
        </ScrollView>
      </View>
    </Modal>
  </>;
}

const baseStyles = StyleSheet.create({
  button: { minHeight: 64, borderRadius: 22, paddingHorizontal: 14, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  recordButton: { minHeight: 48, maxWidth: '100%', alignSelf: 'flex-end', borderRadius: 14, paddingVertical: 8, gap: 7 },
  yellow: { backgroundColor: '#FEE500' },
  buttonLabel: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 21, lineHeight: 31, color: '#262414', textAlign: 'center' },
  recordButtonLabel: { fontSize: 17, lineHeight: 26 },
  pressed: { opacity: 0.75 },
  overlay: { flex: 1, backgroundColor: 'rgba(27, 33, 24, 0.58)', alignItems: 'center' },
  viewport: { width: '100%' },
  modalScroll: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 26 },
  dialog: { width: '100%', maxWidth: 510, backgroundColor: '#FFFDF7', borderColor: '#FEE500', borderWidth: 3, borderRadius: 25, padding: 16, gap: 13 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1, fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: colors.ink },
  close: { width: 48, height: 48, backgroundColor: '#E7EBE5', borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  closeLabel: { fontFamily: fonts.medium, fontSize: 30, lineHeight: 39, color: colors.ink },
  preview: { borderRadius: 16, padding: 15, backgroundColor: colors.white, borderWidth: 2, borderColor: '#D0DFEA', gap: 6 },
  previewTitle: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 28, color: '#945632' },
  body: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 29, color: colors.ink },
});

const tabletStyles = { dialog: { maxWidth: 600, padding: 24, gap: 16 }, button: { minHeight: 72 } };
