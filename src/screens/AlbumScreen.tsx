import { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppIcon } from '../components/AppIcon';
import { homePreview, previewPostcards } from '../data/homePreview';
import { colors, fonts } from '../theme';
import { useAppLayout } from '../layout';
import { useSession } from '../services/session';
import { dataService, postcardImages, type Postcard } from '../services/data';
import { authErrorMessage } from '../services/auth';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import type { MainTabScreenProps } from '../navigation/types';

export function AlbumScreen({ navigation }: MainTabScreenProps<'Album'>) {
  const { width, fontScale } = useAppLayout(true);
  const columns = width >= 700 && fontScale <= 1.25 ? 2 : 1;
  const layoutWidth = columns === 2 ? width : Math.min(width, 640);
  const cardWidth = columns === 2 ? (layoutWidth - 48 - 14) / 2 : layoutWidth - 48;
  const insets = useSafeAreaInsets();
  const session = useSession();
  const [cards, setCards] = useState<Postcard[]>([]);
  const [page, setPage] = useState(0); const [hasNext, setHasNext] = useState(false);
  const [busy, setBusy] = useState(false); const [notice, setNotice] = useState(''); const [reload, setReload] = useState(0);
  useFocusEffect(useCallback(() => {
    let active = true; setCards([]); setPage(0); setHasNext(false); setNotice('');
    if (session) { setBusy(true); dataService.postcards().then(result => { if (active) { setCards(result.items); setHasNext(result.hasNext); } }).catch(error => { if (active) setNotice(authErrorMessage(error)); }).finally(() => { if (active) setBusy(false); }); }
    return () => { active = false; };
  }, [session, reload]));
  async function more() {
    if (busy) return; setBusy(true); setNotice('');
    try { const result = await dataService.postcards(page + 1); setCards(old => [...old, ...result.items]); setPage(result.page); setHasNext(result.hasNext); }
    catch (error) { setNotice(authErrorMessage(error)); }
    finally { setBusy(false); }
  }
  const displayed = session ? cards.map(card => ({ ...card, image: postcardImages[card.theme] })) : previewPostcards;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { maxWidth: layoutWidth, paddingTop: Math.max(52, insets.top + 16) }]}>
      <StatusBar style="dark" />
      <Text accessibilityRole="header" style={styles.title}>추억앨범</Text>
      <Text style={styles.description}>{session ? '차곡차곡 모아둔\n나의 소중한 추억이에요.' : '산책과 활동에서 모을 추억을\n미리 살펴보세요.'}</Text>
      <View style={styles.summary}>
        <AppIcon name="envelope" color="#8D793D" />
        <Text style={styles.summaryText}>{session ? `저장한 엽서 ${cards.length}${hasNext ? '+' : ''}장` : `우표 ${homePreview.stamps}장 · 엽서 ${previewPostcards.length}장`}</Text>
      </View>
      <Text style={styles.example}>{session ? busy && !cards.length ? '엽서를 불러오고 있어요.' : !notice && !cards.length ? '첫 번째 추억 엽서를 써보세요.' : '엽서를 눌러 이야기를 읽어보세요.' : '아래 엽서는 예시예요.'}</Text>
      {session && <PrimaryButton title="새 엽서 쓰기" onPress={() => navigation.navigate('PostcardEditor')} style={{ marginBottom: 18 }} />}
      <ServiceNotice message={notice} />
      {!!notice && <PrimaryButton title="다시 불러오기" onPress={() => setReload(value => value + 1)} style={{ marginBottom: 18 }} />}
      <View style={styles.cardGrid}>{displayed.map((postcard) => (
        <Pressable key={postcard.id} accessibilityRole="button" accessibilityLabel={`${postcard.title}, ${session ? '' : '예시 '}엽서 보기`}
          onPress={() => navigation.navigate('Postcard', { id: postcard.id })} style={({ pressed }) => [styles.card, { width: cardWidth }, pressed && { opacity: 0.75 }]}>
          <Image source={postcard.image} accessible={false} style={styles.thumbnail} />
          <View style={styles.cardText}><Text style={styles.cardTitle}>{postcard.title}</Text><Text style={styles.cardHint}>엽서 보기</Text></View>
          <AppIcon name="chevron" size={20} />
        </Pressable>
      ))}</View>
      {session && hasNext && <PrimaryButton title="엽서 더 보기" busy={busy} onPress={more} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFFDF8' },
  content: { width: '100%', alignSelf: 'center', paddingHorizontal: 24, paddingBottom: 24 },
  cardGrid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14 },
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 40, color: colors.ink },
  description: { fontFamily: fonts.regular, fontSize: 17, lineHeight: 28, color: colors.body, marginTop: 12, marginBottom: 24 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 18, backgroundColor: '#FFF1C6', borderRadius: 18 },
  summaryText: { flex: 1, fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.goldInk },
  example: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 24, color: colors.body, marginTop: 14, marginBottom: 18 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 20, borderWidth: 1, borderColor: '#E6E5D8', backgroundColor: colors.white, marginBottom: 14 },
  thumbnail: { width: 90, height: 90, borderRadius: 13 },
  cardText: { flex: 1, gap: 8 },
  cardTitle: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 28, color: colors.ink },
  cardHint: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, color: '#788063' },
});
