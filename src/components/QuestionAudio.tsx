import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import * as Speech from 'expo-speech';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { normalizeQuestionSpeech } from '../data/questionSpeech';
import { useResponsiveTextStyles } from '../layout';
import { colors, fonts } from '../theme';
import { AppIcon } from './AppIcon';

const speechUnavailable = '문제를 읽어드리지 못했어요. 기기의 한국어 음성 설정을 확인해 주세요.';
const automaticSpeechBlocked = '브라우저에서 자동 읽기를 시작할 수 없어요. 문제 듣기를 눌러 주세요.';
let automaticReadingEnabled = true;

export const QuestionDetailContext = createContext<((text: string, page?: number) => void) | null>(null);

export function useQuestionDetail(text: string, page?: number) {
  const update = useContext(QuestionDetailContext);
  useLayoutEffect(() => {
    if (!update || !text) return;
    update(text, page);
    return () => update('');
  }, [update, text, page]);
}

export function QuestionAudio({ text, resetKey }: { text: string; resetKey?: string | null }) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const sequence = useRef(0);
  const current = useRef<number | null>(null);
  const pending = useRef<number | null>(null);
  const previousReset = useRef(resetKey);

  const cancel = useCallback(() => {
    if (pending.current !== null) {
      cancelAnimationFrame(pending.current);
      pending.current = null;
    }
    if (current.current === null) return;
    current.current = null;
    void Speech.stop().catch(() => {});
  }, []);

  const read = useCallback((manual: boolean) => {
    setError('');
    if (Platform.OS === 'web') {
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        setError(speechUnavailable);
        return;
      }
      if (!manual && window.navigator.userActivation?.hasBeenActive === false) {
        setError(automaticSpeechBlocked);
        return;
      }
    }
    const id = ++sequence.current;
    current.current = id;
    setReading(true);

    function finish(failed = false) {
      if (current.current !== id) return;
      current.current = null;
      setReading(false);
      if (failed) setError(speechUnavailable);
    }

    try {
      Speech.speak(normalizeQuestionSpeech(text), {
        language: 'ko-KR', rate: 0.79, pitch: 0.87, onDone: () => finish(), onStopped: () => finish(), onError: () => finish(true),
      });
    } catch {
      finish(true);
    }
  }, [text]);

  useFocusEffect(useCallback(() => {
    setReading(false);
    setError('');
    if (!automaticReadingEnabled) return cancel;
    // Wait until the worksheet has supplied the details for the visible question.
    pending.current = requestAnimationFrame(() => {
      pending.current = null;
      if (automaticReadingEnabled) read(false);
    });
    return cancel;
  }, [cancel, read]));

  useEffect(() => {
    if (previousReset.current === resetKey) return;
    previousReset.current = resetKey;
    cancel();
    setReading(false);
  }, [cancel, resetKey]);

  function toggle() {
    const wasReading = current.current !== null;
    cancel();
    if (wasReading) {
      automaticReadingEnabled = false;
      setReading(false);
    }
    else read(true);
  }

  return <View style={styles.container}>
    <Pressable accessibilityRole="button" onPress={toggle} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <View aria-hidden><AppIcon name={reading ? 'pause' : 'sound'} size={24} color="#FFFDF8" /></View>
      <Text style={styles.label}>{reading ? '읽기 멈추기' : '문제 듣기'}</Text>
    </Pressable>
    {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
  </View>;
}

const baseStyles = StyleSheet.create({
  container: { marginBottom: 18, gap: 8 },
  button: { alignSelf: 'flex-start', width: '100%', maxWidth: 330, minHeight: 60, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, borderRadius: 16, backgroundColor: '#23543A' },
  label: { flexShrink: 1, fontFamily: fonts.bold, fontSize: 23, lineHeight: 34, color: '#FFFDF8', textAlign: 'center' },
  error: { fontFamily: fonts.medium, fontSize: 19, lineHeight: 29, color: colors.error },
  pressed: { opacity: 0.78 },
});

const tabletStyles = { button: { maxWidth: 375, minHeight: 68 } };
