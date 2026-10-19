import { useEffect, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { dataService, type Postcard } from '../services/data';
import { useSession } from '../services/session';
import { authErrorMessage } from '../services/auth';
import { playSound } from '../features/sound/sounds';
import { colors, fonts } from '../theme';
import type { RootStackParamList } from '../navigation/types';

export function PostcardEditorScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'PostcardEditor'>) {
  const session = useSession();
  const id = route.params?.id;
  const [title, setTitle] = useState(route.params?.draft?.title ?? ''); const [message, setMessage] = useState(route.params?.draft?.message ?? '');
  const [theme, setTheme] = useState<Postcard['theme']>(route.params?.draft?.theme ?? 'postoffice'); const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(false); const [loading, setLoading] = useState(!!id); const [notice, setNotice] = useState(''); const [loaded, setLoaded] = useState(!id);
  useEffect(() => { let active = true; if (id && session) { dataService.postcard(id).then(card => { if (active) { setTitle(card.title); setMessage(card.message); setTheme(card.theme); setVersion(card.version); setLoaded(true); } }).catch(error => { if (active) setNotice(authErrorMessage(error)); }).finally(() => { if (active) setLoading(false); }); } return () => { active = false; }; }, [id, session]);
  async function save() {
    if (busy || loading || !loaded) return;
    if (!title.trim() || !message.trim()) { setNotice('제목과 이야기를 적어주세요.'); return; }
    Keyboard.dismiss(); setBusy(true); setNotice('');
    try { const values = { title: title.trim(), message: message.trim(), theme }; const card = id ? await dataService.updatePostcard(id, { ...values, version }) : await dataService.createPostcard(values); void playSound('saved'); if (id) navigation.popTo('Postcard', { id: card.id }); else navigation.replace('Postcard', { id: card.id }); }
    catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><DetailLayout title={id ? '엽서 수정하기' : '엽서 쓰기'} badge="추억 엽서" description="오늘 기억하고 싶은 이야기를 적어보세요." onBack={() => navigation.goBack()}>
    {!session ? <PrimaryButton title="로그인하러 가기" onPress={() => navigation.navigate('Login')} /> : <View style={styles.form}>
      <Text style={styles.label}>제목</Text><TextInput accessibilityLabel="엽서 제목" value={title} onChangeText={setTitle} maxLength={80} editable={!busy && !loading} style={styles.input} placeholder="오늘의 작은 추억" placeholderTextColor="#7D806F" />
      <Text style={styles.label}>이야기</Text><TextInput accessibilityLabel="엽서 이야기" value={message} onChangeText={setMessage} maxLength={2000} multiline editable={!busy && !loading} style={[styles.input, styles.message]} placeholder="어떤 일이 기억에 남으셨나요?" placeholderTextColor="#7D806F" />
      <Text style={styles.label}>엽서 그림</Text><View accessibilityRole="radiogroup" accessibilityLabel="엽서 그림" style={styles.themes}>{([{ id: 'postoffice', label: '우체국' }, { id: 'walk', label: '산책길' }, { id: 'activities', label: '활동' }] as const).map(item => <Pressable key={item.id} accessibilityRole="radio" accessibilityLabel={item.label} accessibilityState={{ checked: theme === item.id }} aria-checked={theme === item.id} disabled={busy} onPress={() => setTheme(item.id)} style={[styles.theme, theme === item.id && styles.selected]}><Text style={styles.themeText}>{item.label}</Text></Pressable>)}</View>
      <ServiceNotice message={loading ? '엽서를 불러오고 있어요.' : notice} />
      <PrimaryButton title="엽서 저장" busy={busy} disabled={loading || !loaded} onPress={save} />
    </View>}
  </DetailLayout></KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ form: { gap: 12 }, label: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.ink }, input: { minHeight: 56, borderWidth: 1, borderColor: '#C8CBB9', borderRadius: 16, padding: 16, backgroundColor: '#FFFFFF', fontFamily: fonts.regular, fontSize: 18, lineHeight: 28, color: colors.ink }, message: { minHeight: 180, textAlignVertical: 'top' }, themes: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 10 }, theme: { minHeight: 50, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 16, backgroundColor: '#EEEFE7' }, selected: { backgroundColor: '#FFDA70' }, themeText: { fontFamily: fonts.medium, fontSize: 17, color: colors.ink } });
