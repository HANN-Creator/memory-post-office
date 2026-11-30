import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppIcon } from '../components/AppIcon';
import { DetailLayout } from '../components/DetailLayout';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { useResponsiveTextStyles } from '../layout';
import type { RootStackParamList } from '../navigation/types';
import { ApiError } from '../services/api';
import { finishKakaoFamilyWebConnection, hasKakaoFamilyWebCallback, startKakaoFamilyConnection, type FamilyPurpose } from '../services/kakaoAuth';
import { kakaoFamily, type FamilyRecipient, type FamilySettings } from '../services/kakaoFamily';
import { colors, fonts } from '../theme';

export function FamilySharingScreen({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'FamilySharing'>) {
  const styles = useResponsiveTextStyles(baseStyles, tabletStyles);
  const [settings, setSettings] = useState<FamilySettings>();
  const [friends, setFriends] = useState<FamilyRecipient[]>();
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState<string | null>('load');
  const [receivingFirst, setReceivingFirst] = useState(route.params?.entry === 'receive');
  const operation = useRef(true);
  const opening = useRef<{ callback: boolean; result: Promise<{ settings: FamilySettings; purpose?: FamilyPurpose }> } | null>(null);

  useEffect(() => {
    let active = true;
    const callback = hasKakaoFamilyWebCallback();
    opening.current ??= {
      callback,
      result: callback ? finishKakaoFamilyWebConnection() : kakaoFamily.settings().then(settings => ({ settings })),
    };
    const request = opening.current;
    void request.result.then(async ({ settings: result, purpose }) => {
      if (!active) return;
      setSettings(result);
      if (purpose === 'receive') {
        setReceivingFirst(true);
        setNotice('가족 알림 받기에 동의했어요.');
      }
      if (purpose === 'send' && result.canSend) {
        const list = await kakaoFamily.friends();
        if (active) setFriends(list);
      }
    }).catch(async error => {
      if (!active) return;
      setNotice(message(error));
      if (!request.callback) return;
      const result = await kakaoFamily.settings().catch(() => undefined);
      if (active) setSettings(result);
    }).finally(() => {
      if (active) {
        operation.current = false;
        setBusy(null);
      }
    });
    return () => { active = false; };
  }, []);

  async function run(action: string, task: () => Promise<void>) {
    if (operation.current) return;
    operation.current = true;
    setBusy(action);
    setNotice('');
    try {
      await task();
    } catch (error) {
      setNotice(message(error));
      if (error instanceof ApiError && error.code === 'KAKAO_FAMILY_CONSENT_REQUIRED') {
        const result = await kakaoFamily.settings().catch(() => undefined);
        if (result) setSettings(result);
        setFriends(undefined);
      }
    } finally {
      operation.current = false;
      setBusy(null);
    }
  }

  function connect(purpose: FamilyPurpose) {
    void run(purpose, async () => {
      const result = await startKakaoFamilyConnection(purpose);
      if (result === 'cancelled') setNotice('카카오 동의를 취소했어요.');
      if (typeof result !== 'string') {
        setSettings(result);
        if (purpose === 'receive') setNotice('가족 알림을 받을 수 있도록 동의했어요.');
        if (purpose === 'send') setFriends(await kakaoFamily.friends());
      }
    });
  }

  function select(recipient: FamilyRecipient) {
    void run(recipient.id, async () => {
      setSettings(await kakaoFamily.select(recipient.id));
      setFriends(undefined);
      setNotice(`${recipient.name} 님을 받을 가족으로 저장했어요.`);
    });
  }

  const receiveCard = settings?.available && <View style={styles.card}>
    <Text accessibilityRole="header" style={styles.heading}>가족 알림 받기</Text>
    <Text style={styles.body}>가족분은 어르신과 카카오톡 친구인 계정으로 로그인해 주세요. 친구 목록 제공에 동의하면 어르신이 받을 가족으로 고를 수 있어요.</Text>
    <PrimaryButton title={settings.receiving ? '카카오 받기 동의 다시 확인' : '카카오 받기 동의'}
      busy={busy === 'receive'} disabled={busy !== null} onPress={() => connect('receive')} />
  </View>;

  return <DetailLayout title="가족 알림" badge="" drawingGestures={false}
    description="활동을 마친 뒤 카카오톡으로 가족에게 소식을 보낼 수 있어요."
    onBack={() => navigation.goBack()}>
    {busy === 'load' ? <ActivityIndicator color={colors.ink} accessibilityLabel="가족 알림 설정을 확인하고 있어요" /> : null}
    {busy !== 'load' && !settings && <PrimaryButton title="다시 불러오기" onPress={() => void run('load', async () => setSettings(await kakaoFamily.settings()))} />}
    {settings && !settings.available && <ServiceNotice message="가족 알림을 이용하려면 카카오 로그인이 필요해요. 카카오로 로그인하셨다면 서비스 연결 설정을 확인해 주세요." />}
    {settings?.available && <View style={styles.sections}>
      {receivingFirst && receiveCard}
      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.heading}>받을 가족 정하기</Text>
        {settings.recipient ? <View style={styles.saved}>
          <AppIcon name="chat" color="#24643A" size={25} />
          <Text style={styles.savedName}>{settings.recipient.name}</Text>
        </View> : <Text style={styles.body}>받을 가족을 한 번 골라 두면 활동을 마쳤을 때 바로 보낼 수 있어요.</Text>}
        <PrimaryButton title={settings.canSend ? (settings.recipient ? '받을 가족 바꾸기' : '받을 가족 고르기') : (settings.recipient ? '카카오 다시 연결하기' : '카카오로 보내기 연결')}
          busy={busy === 'send' || busy === 'friends'} disabled={busy !== null}
          onPress={() => settings.canSend ? void run('friends', async () => setFriends(await kakaoFamily.friends())) : connect('send')} />
        {friends && <View style={styles.list}>
          <Text accessibilityRole="header" style={styles.label}>카카오톡 친구 목록</Text>
          {friends.length === 0 && <Text style={styles.body}>고를 수 있는 친구가 아직 없어요. 가족이 뇌춘시대에 로그인한 뒤 아래의 ‘받기 동의’를 완료했는지 확인해 주세요.</Text>}
          {friends.map(friend => {
            const selected = settings.recipient?.id === friend.id;
            return <Pressable key={friend.id} accessibilityRole="button" accessibilityState={{ selected, disabled: busy !== null }}
              disabled={busy !== null} onPress={() => select(friend)}
              style={({ pressed }) => [styles.friend, selected && styles.saved, pressed && styles.pressed]}>
              <AppIcon name="profile" color="#24643A" size={24} />
              <Text style={styles.friendName}>{friend.name}</Text>
              <Text style={styles.choice}>{selected ? '등록됨' : '선택'}</Text>
            </Pressable>;
          })}
        </View>}
        {settings.recipient && <Pressable accessibilityRole="button" disabled={busy !== null}
          onPress={() => void run('remove', async () => {
            setSettings(await kakaoFamily.remove());
            setFriends(undefined);
            setNotice('등록한 가족을 해제했어요.');
          })} style={({ pressed }) => [styles.secondary, pressed && styles.pressed]}>
          <Text style={styles.secondaryLabel}>받을 가족 해제하기</Text>
        </Pressable>}
      </View>
      {!receivingFirst && receiveCard}
    </View>}
    <ServiceNotice message={notice} />
  </DetailLayout>;
}

function message(error: unknown) {
  return error instanceof ApiError ? error.message : '가족 알림을 준비하지 못했어요. 잠시 후 다시 시도해 주세요.';
}

const baseStyles = StyleSheet.create({
  sections: { gap: 16 },
  card: { padding: 18, gap: 14, borderRadius: 22, borderWidth: 1, borderColor: '#E6E5D8', backgroundColor: colors.white },
  heading: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 34, color: colors.ink },
  label: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: colors.ink },
  body: { fontFamily: fonts.regular, fontSize: 18, lineHeight: 29, color: colors.body },
  list: { gap: 10 },
  saved: { backgroundColor: '#E7F3E8', borderRadius: 15, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  savedName: { flex: 1, fontFamily: fonts.bold, fontSize: 22, lineHeight: 32, color: '#24643A' },
  friend: { minHeight: 58, borderWidth: 1, borderColor: '#CFDBCF', borderRadius: 15, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  friendName: { flex: 1, fontFamily: fonts.bold, fontSize: 20, lineHeight: 30, color: colors.ink },
  choice: { fontFamily: fonts.medium, fontSize: 17, lineHeight: 26, color: '#24643A' },
  secondary: { minHeight: 48, alignItems: 'center', justifyContent: 'center', padding: 6 },
  secondaryLabel: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 28, color: colors.ink, textDecorationLine: 'underline' },
  pressed: { opacity: 0.72 },
});

const tabletStyles = { card: { padding: 24, gap: 18 }, friend: { minHeight: 68 } };
