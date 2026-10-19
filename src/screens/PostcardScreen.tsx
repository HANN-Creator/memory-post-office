import { useCallback, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { previewPostcards } from '../data/homePreview';
import { DetailLayout } from '../components/DetailLayout';
import { fonts } from '../theme';
import { useSession } from '../services/session';
import { dataService, postcardImages, type Postcard } from '../services/data';
import { authErrorMessage } from '../services/auth';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';

type Props = NativeStackScreenProps<RootStackParamList, 'Postcard'>;

export function PostcardScreen({ navigation, route }: Props) {
  const session = useSession();
  const preview = previewPostcards.find((item) => item.id === route.params.id);
  const [card, setCard] = useState<Postcard | null>(null);
  const [notice, setNotice] = useState(''); const [busy, setBusy] = useState(false); const [removing, setRemoving] = useState(false); const [reload, setReload] = useState(0);
  useFocusEffect(useCallback(() => {
    let active = true; setCard(null); setNotice(''); setRemoving(false);
    if (!preview && session) { setBusy(true); dataService.postcard(route.params.id).then(result => { if (active) setCard(result); }).catch(error => { if (active) setNotice(authErrorMessage(error)); }).finally(() => { if (active) setBusy(false); }); }
    return () => { active = false; };
  }, [route.params.id, session, preview, reload]));
  async function remove() {
    if (!card || busy) return; setBusy(true); setNotice('');
    try { await dataService.deletePostcard(card.id); navigation.popTo('Main', { screen: 'Album' }); }
    catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }
  const postcard = preview ?? (card ? { title: card.title, caption: card.message, image: postcardImages[card.theme] } : null);
  return (
    <DetailLayout title={postcard?.title ?? '추억 엽서'} badge={preview ? '미리보기' : '나의 엽서'} description={preview ? '미리 살펴보는 예시 엽서예요.' : card ? new Date(card.createdAt).toLocaleDateString('ko-KR') : undefined} onBack={() => navigation.goBack()}>
      {postcard && <View style={styles.postcard}><View style={styles.image}><Image source={postcard.image} accessible accessibilityLabel={postcard.title} resizeMode="cover" style={styles.imageContent} /></View><Text style={styles.caption}>{postcard.caption}</Text></View>}
      <ServiceNotice message={busy ? '처리하고 있어요.' : notice} />
      {!!notice && !card && <PrimaryButton title="다시 불러오기" onPress={() => setReload(value => value + 1)} />}
      {!preview && !session && <PrimaryButton title="로그인하러 가기" onPress={() => navigation.navigate('Login')} />}
      {card && session && <View style={{ gap: 12, marginTop: 20 }}>{removing ? <><Text style={styles.caption}>이 엽서를 삭제할까요?</Text><PrimaryButton title="엽서 삭제 확인" busy={busy} onPress={remove} /><PrimaryButton title="취소" disabled={busy} onPress={() => setRemoving(false)} style={{ backgroundColor: '#EEEFE4' }} /></> : <><PrimaryButton title="엽서 수정" onPress={() => navigation.navigate('PostcardEditor', { id: card.id })} /><PrimaryButton title="엽서 삭제" onPress={() => setRemoving(true)} style={{ backgroundColor: '#EEEFE4' }} /></>}</View>}
    </DetailLayout>
  );
}

const styles = StyleSheet.create({
  postcard: { backgroundColor: '#FFF8E5', padding: 16, borderRadius: 22, borderWidth: 1, borderColor: '#E8DFC7' },
  image: { width: '100%', aspectRatio: 1, borderRadius: 14, overflow: 'hidden' },
  imageContent: { width: '100%', height: '100%', position: 'absolute', top: 0, left: 0 },
  caption: { fontFamily: fonts.medium, fontSize: 19, lineHeight: 32, color: '#665C40', textAlign: 'center', marginVertical: 24 },
});
