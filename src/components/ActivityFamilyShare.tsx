import { useEffect, useRef, useState } from 'react';
import { randomUUID } from 'expo-crypto';
import { ActivityIndicator, Modal, Platform, Pressable, ScrollView, Share, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import type { ActivityShareQuestion } from '../data/practiceSequence';
import { useResponsiveTextStyles } from '../layout';
import { captureActivityPicture, shareActivityPicture } from '../services/activityPicture';
import { ApiError } from '../services/api';
import { kakaoFamily, type FamilySettings } from '../services/kakaoFamily';
import { colors, fonts } from '../theme';
import { AppIcon } from './AppIcon';
import { ActivityQuestionPicture } from './ActivityQuestionPicture';

type Props = {
  activityTitle: string;
  question?: ActivityShareQuestion;
  onSettings: () => void;
  record?: { createdAt: string; detail: string };
};

export function ActivityFamilyShare({ activityTitle, question, onSettings, record }: Props) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const title = activityTitle.trim().slice(0, 120).replace(/[\uD800-\uDBFF]$/, '') || '두뇌 활동';
  const shareTitle = record ? '뇌춘시대 활동 기록' : '뇌춘시대 활동 완료';
  const recordDate = record ? new Date(record.createdAt) : null;
  const date = recordDate && Number.isFinite(recordDate.getTime())
    ? recordDate.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }) : '';
  const message = question
    ? [`뇌춘시대에서 ‘${title}’ 활동의 ${question.number}번 문제를 풀었어요!`, date].filter(Boolean).join('\n')
    : record
    ? [`뇌춘시대에서 ‘${title}’ 활동을 했어요.`, date, record.detail].filter(Boolean).join('\n')
    : `오늘 뇌춘시대에서 ‘${title}’ 활동을 마쳤어요! 저와 함께 기뻐해 주세요.`;
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState<FamilySettings>();
  const [busy, setBusy] = useState<'load' | 'send' | 'share' | null>(null);
  const [notice, setNotice] = useState('');
  const [sendResult, setSendResult] = useState<{ status: 'sent'; name: string } | { status: 'unknown' }>();
  const operation = useRef(false);
  const requestId = useRef<string | null>(null);
  const pictureRef = useRef<View>(null);
  const uploadedId = useRef<string | undefined>(undefined);
  const [pictureSize, setPictureSize] = useState<{ width: number; height: number }>();
  const [webPicture, setWebPicture] = useState<string>();
  const recipient = settings?.recipient;
  const canSend = !!recipient && !!settings?.canSend && !sendResult;

  useEffect(() => {
    const view = pictureRef.current;
    if (Platform.OS !== 'web' || !open || !view || !pictureSize) return;
    let cancelled = false;
    void captureActivityPicture(view, pictureSize).then(jpeg => {
      if (!cancelled) setWebPicture(jpeg);
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [open, pictureSize]);

  function layoutPicture(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout;
    if (width < 1 || height < 1) return;
    setPictureSize(previous => previous?.height === height && previous.width === width ? previous : { width, height });
  }

  async function capturePicture() {
    if (webPicture) return webPicture;
    if (!pictureRef.current || !pictureSize) throw new Error('Question picture has not been laid out');
    return captureActivityPicture(pictureRef.current, pictureSize);
  }

  async function showPreview() {
    if (operation.current) return;
    setOpen(true);
    setNotice('');
    operation.current = true;
    setBusy('load');
    setSettings(undefined);
    try {
      setSettings(await kakaoFamily.settings());
    } catch {
      setNotice('받을 가족을 불러오지 못했어요. 직접 받는 사람을 골라 공유할 수 있어요.');
    } finally {
      setBusy(null);
      operation.current = false;
    }
  }

  async function sendToRecipient() {
    if (!recipient || !canSend || operation.current) return;
    operation.current = true;
    setBusy('send');
    setNotice('');
    let sendingMessage = false;
    try {
      if (question && !uploadedId.current) {
        uploadedId.current = (await kakaoFamily.uploadPicture(await capturePicture())).id;
      }
      requestId.current ??= randomUUID();
      sendingMessage = true;
      await kakaoFamily.send(recipient.id, requestId.current, title,
        question && uploadedId.current ? { imageId: uploadedId.current, questionNumber: question.number } : undefined);
      setSendResult({ status: 'sent', name: recipient.name });
    } catch (error) {
      if (sendingMessage && error instanceof ApiError && (error.status === 0 || error.code === 'KAKAO_FAMILY_SEND_UNKNOWN')) {
        setSendResult({ status: 'unknown' });
      } else {
        setNotice(error instanceof ApiError ? error.message : '활동 사진을 준비하지 못했어요. 다시 시도해 주세요.');
        if (error instanceof ApiError && error.code === 'KAKAO_FAMILY_IMAGE_EXPIRED') uploadedId.current = undefined;
        if (error instanceof ApiError && ['KAKAO_FAMILY_CONSENT_REQUIRED', 'KAKAO_FAMILY_RECIPIENT_CHANGED', 'KAKAO_FAMILY_RECIPIENT_UNAVAILABLE'].includes(error.code)) {
          setSettings(current => current && { ...current, canSend: false });
        }
      }
    } finally {
      setBusy(null);
      operation.current = false;
    }
  }

  async function shareManually() {
    if (operation.current) return;
    operation.current = true;
    setBusy('share');
    setNotice('');
    try {
      if (question) {
        const jpeg = webPicture ?? await capturePicture();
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
      if (question) setNotice('활동 사진을 공유하지 못했어요. 다시 시도해 주세요.');
      else if (Platform.OS === 'web') await copyOnWeb();
      else setNotice('위 문구를 복사해 카카오톡 대화창에 붙여넣어 보내세요.');
    } finally {
      setBusy(null);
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

  function close() {
    if (busy !== 'send') setOpen(false);
  }

  const status = sendResult?.status === 'sent' ? `${sendResult.name} 님에게 카카오톡으로 보냈어요.`
    : sendResult?.status === 'unknown' ? '보냈는지 확인하지 못했어요. 다시 보내기 전에 카카오톡 대화창을 확인해 주세요.' : '';

  return <>
    <Pressable accessibilityRole="button" accessibilityHint={record ? `${title} 기록을 미리 볼 수 있어요` : undefined}
      onPress={() => void showPreview()}
      style={({ pressed }) => [styles.button, styles.yellow, record && styles.recordButton, pressed && styles.pressed]}>
      <View aria-hidden><AppIcon name="chat" size={record ? 21 : 25} color="#262414" /></View>
      <Text style={[styles.buttonLabel, record && styles.recordButtonLabel]}>{record ? '가족에게 공유하기' : '카카오톡으로 공유하기'}</Text>
    </Pressable>
    <Modal transparent visible={open} animationType="fade" onRequestClose={close}>
      <View style={styles.overlay}>
        <ScrollView style={styles.viewport} contentContainerStyle={styles.modalScroll}>
          <View accessibilityViewIsModal style={styles.dialog}>
            <View style={styles.header}>
              <Text accessibilityRole="header" style={styles.title}>{record ? '활동 기록 공유 미리보기' : '카카오톡 전송 미리보기'}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="닫기" disabled={busy === 'send'} onPress={close} style={styles.close}>
                <Text aria-hidden style={styles.closeLabel}>×</Text>
              </Pressable>
            </View>
            {busy === 'load' ? <ActivityIndicator color={colors.ink} accessibilityLabel="받을 가족을 확인하고 있어요" />
              : recipient && <View style={styles.recipient}><Text style={styles.recipientLabel}>받을 가족</Text><Text style={styles.recipientName}>{recipient.name}</Text></View>}
            <View style={styles.preview}>
              <Text style={styles.previewTitle}>뇌춘시대 두뇌 알림장</Text>
              <Text selectable style={styles.body}>{message}</Text>
            </View>
            {!!status && <Text accessibilityLiveRegion="polite" style={styles.status}>{status}</Text>}
            {!!notice && <Text accessibilityLiveRegion="polite" style={styles.body}>{notice}</Text>}
            {canSend && <Pressable accessibilityRole="button" accessibilityState={{ busy: busy === 'send' }} disabled={!!busy || (!!question && !pictureSize)}
              onPress={() => void sendToRecipient()} style={({ pressed }) => [styles.button, styles.yellow, pressed && styles.pressed]}>
              <Text style={styles.buttonLabel}>{busy === 'send' ? '보내는 중이에요' : `${recipient.name} 님에게 보내기`}</Text>
            </Pressable>}
            {(!sendResult || sendResult.status === 'sent') && busy !== 'load' && <Pressable accessibilityRole="button" disabled={!!busy || (!!question && !pictureSize)}
              onPress={() => void shareManually()}
              style={({ pressed }) => [styles.button, canSend || sendResult ? styles.outline : styles.yellow, pressed && styles.pressed]}>
              <Text style={styles.buttonLabel}>{Platform.OS === 'web' && !window.navigator.share
                ? question ? '사진 내려받고 문구 복사하기' : '카카오톡에 보낼 문구 복사하기'
                : '받는 사람 직접 골라 공유하기'}</Text>
            </Pressable>}
            {open && question && <ActivityQuestionPicture title={title} question={question} pictureRef={pictureRef} onLayout={layoutPicture} />}
            {onSettings && !canSend && settings?.available && !sendResult && <Pressable accessibilityRole="button" disabled={!!busy} onPress={() => {
              close();
              onSettings();
            }} style={styles.settings}>
              <Text style={styles.settingsLabel}>{recipient ? '가족 알림 설정 확인하기' : '받을 가족 등록하기'}</Text>
            </Pressable>}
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
  outline: { backgroundColor: colors.white, borderWidth: 1, borderColor: '#C9D3C8' },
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
  recipient: { borderRadius: 16, padding: 13, backgroundColor: '#E7F3E8', gap: 2 },
  recipientLabel: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: '#24643A' },
  recipientName: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#24643A' },
  preview: { borderRadius: 16, padding: 15, backgroundColor: colors.white, borderWidth: 2, borderColor: '#D0DFEA', gap: 6 },
  previewTitle: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 28, color: '#945632' },
  body: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 29, color: colors.ink },
  status: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 29, color: '#24643A' },
  settings: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  settingsLabel: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: '#24643A', textAlign: 'center', textDecorationLine: 'underline' },
});

const tabletStyles = { dialog: { maxWidth: 600, padding: 24, gap: 16 }, button: { minHeight: 72 } };
