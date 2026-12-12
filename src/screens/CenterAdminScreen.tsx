import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DetailLayout } from '../components/DetailLayout';
import { FormField } from '../components/FormField';
import { PrimaryButton } from '../components/PrimaryButton';
import { ServiceNotice } from '../components/ServiceNotice';
import { worksheetFor } from '../data/worksheetCatalog';
import { useResponsiveTextStyles } from '../layout';
import { authErrorMessage, authService } from '../services/auth';
import { centerService, type Center, type CenterPerson, type QuestionStats } from '../services/centers';
import { useSession } from '../services/session';
import { colors, fonts } from '../theme';

const pageSize = 15;
type Section = 'people' | 'statistics';
type Filter = 'correct' | 'incorrect';

export function CenterAdminScreen() {
  const session = useSession();
  const master = session?.user.role === 'MASTER';
  const styles = useResponsiveTextStyles(sheet);
  const [centers, setCenters] = useState<Center[]>([]);
  const [centerId, setCenterId] = useState<string | null>(session?.user.centerId ?? null);
  const [member, setMember] = useState<CenterPerson | null>(null);
  const [section, setSection] = useState<Section>(master ? 'statistics' : 'people');
  const [order, setOrder] = useState<Filter>('incorrect');
  const [limit, setLimit] = useState(pageSize);
  const [revision, setRevision] = useState(0);
  const [people, setPeople] = useState<CenterPerson[]>([]);
  const [stats, setStats] = useState<QuestionStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const working = useRef(false);
  const center = centers.find(item => item.id === centerId);

  useEffect(() => {
    let current = true;
    void centerService.centers().then(items => {
      if (current) setCenters(items);
    }, failure => {
      if (current) setError(authErrorMessage(failure));
    });
    return () => { current = false; };
  }, [revision]);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setPeople([]);
    setStats([]);
    const operation = section === 'people'
      ? (centerId ? centerService.people(centerId) : Promise.resolve([])).then(items => { if (current) setPeople(items); })
      : centerService.statistics(centerId, member?.id ?? null).then(items => { if (current) setStats(items); });
    void operation.catch(failure => { if (current) setError(authErrorMessage(failure)); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [centerId, member, revision, section]);

  function chooseCenter(id: string | null) {
    setCenterId(id);
    setMember(null);
    setLimit(pageSize);
    setError('');
    setNotice('');
    if (!id) setSection('statistics');
  }

  function showSection(next: Section) {
    setSection(next);
    setMember(null);
    setLimit(pageSize);
    setError('');
    setNotice('');
  }

  async function run(action: () => Promise<void>) {
    if (working.current) return false;
    working.current = true;
    setBusy(true);
    setError('');
    setNotice('');
    try { await action(); return true; }
    catch (failure) { setError(authErrorMessage(failure)); return false; }
    finally { working.current = false; setBusy(false); }
  }

  async function addCenter(name: string) {
    return run(async () => {
      const created = await centerService.createCenter(name);
      setCenters(items => [...items, created]);
      chooseCenter(created.id);
      setSection('people');
      setNotice('센터를 추가했어요.');
      setRevision(current => current + 1);
    });
  }

  const rows = stats.filter(row => row[order] > 0).sort((a,b) =>
    b[order] - a[order] || a.exerciseId.localeCompare(b.exerciseId) || a.questionNumber - b.questionNumber);
  const totals = stats.reduce((sum, row) => ({ correct: sum.correct + row.correct, incorrect: sum.incorrect + row.incorrect }), { correct: 0, incorrect: 0 });

  return <DetailLayout title={master ? '전체 센터 관리' : '센터 관리'} badge={master ? '마스터 관리자' : '센터 관리자'}
    description={center?.name ?? (master ? '모든 센터의 등록과 풀이 현황을 확인할 수 있어요.' : undefined)} drawingGestures={false}>
    <View style={styles.body}>
      {master && <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.heading}>센터 선택</Text>
        <View style={styles.options}>
          <Toggle title="전체 센터" selected={!centerId} disabled={busy} onPress={() => chooseCenter(null)} />
          {centers.map(item => <Toggle key={item.id} title={item.name} selected={centerId === item.id} disabled={busy} onPress={() => chooseCenter(item.id)} />)}
        </View>
        <AdminForm key="new-center" title="새 센터 등록" busy={busy} fields={[{ key: 'name', label: '센터 이름', maxLength: 80 }]} onSave={values => addCenter(values.name)} />
      </View>}
      <View style={styles.options}>
        {!!centerId && <Toggle title="이용자 관리" selected={section === 'people'} disabled={busy} onPress={() => showSection('people')} />}
        <Toggle title="문제 통계" selected={section === 'statistics'} disabled={busy} onPress={() => showSection('statistics')} />
      </View>
      {!!error && <ServiceNotice message={error} />}
      {!!notice && <Text accessibilityLiveRegion="polite" style={styles.text}>{notice}</Text>}
      <PrimaryButton title="새로고침" disabled={busy} onPress={() => { setError(''); setRevision(current => current + 1); }} />
      {section === 'people' && centerId ? <>
        <View style={styles.card}>
          <AdminForm key={centerId + ':member'} title="이용자 등록" busy={busy}
            fields={[{ key: 'name', label: '이용자 이름', maxLength: 60 }, { key: 'phone', label: '전화번호', phone: true, maxLength: 24 }]}
            onSave={values => run(async () => {
              await centerService.registerMember(centerId, values.name, values.phone);
              setNotice('이용자를 등록했어요. 등록한 이름과 전화번호로 로그인할 수 있어요.');
              setRevision(current => current + 1);
            })} />
          {master && <AdminForm key={centerId + ':admin'} title="센터 관리자 등록" busy={busy}
            fields={[{ key: 'name', label: '관리자 이름', maxLength: 60 }, { key: 'username', label: '관리자 아이디', maxLength: 20 },
              { key: 'password', label: '비밀번호 · 12자 이상', password: true, maxLength: 72 }]}
            onSave={values => run(async () => {
              await centerService.createAdmin(centerId, values.name, values.username, values.password);
              setNotice('센터 관리자를 등록했어요.');
              setRevision(current => current + 1);
            })} />}
        </View>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.heading}>등록 인원 {!loading && people.length + '명'}</Text>
          {loading && <Text style={styles.text}>목록을 불러오고 있어요.</Text>}
          {!loading && !error && !people.length && <Text style={styles.text}>아직 등록된 인원이 없어요.</Text>}
          {people.slice(0, limit).map(person => <View key={person.id} style={styles.row}>
            <Text style={styles.heading}>{person.name}</Text>
            <Text style={styles.text}>{person.role === 'CENTER_ADMIN' ? '센터 관리자 · ' + person.username : person.phone}</Text>
            {person.role === 'MEMBER' && <Toggle title="이용자의 풀이 통계" disabled={busy} onPress={() => {
              showSection('statistics');
              setMember(person);
            }} />}
          </View>)}
          {people.length > limit && <PrimaryButton title="인원 더 보기" onPress={() => setLimit(value => value + pageSize)} />}
        </View>
      </> : <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.heading}>{member ? member.name + ' 님 풀이 통계' : '문제별 풀이 통계'}</Text>
        {member && <Toggle title="이 센터 전체 통계" disabled={busy} onPress={() => { setMember(null); setLimit(pageSize); }} />}
        <Text style={styles.text}>문제를 열어 처음 판정된 풀이를 집계해요. 다시 풀면 별도 풀이로 기록돼요.</Text>
        {!!stats.length && <Text style={styles.heading}>정답 {totals.correct.toLocaleString()}건 · 오답 {totals.incorrect.toLocaleString()}건</Text>}
        <View style={styles.options}>
          <Toggle title="많이 맞힌 문제" selected={order === 'correct'} onPress={() => { setOrder('correct'); setLimit(pageSize); }} />
          <Toggle title="많이 틀린 문제" selected={order === 'incorrect'} onPress={() => { setOrder('incorrect'); setLimit(pageSize); }} />
        </View>
        {loading && <Text style={styles.text}>통계를 불러오고 있어요.</Text>}
        {!loading && !error && !rows.length && <Text style={styles.text}>
          {stats.length ? (order === 'incorrect' ? '기록된 오답이 없어요.' : '기록된 정답이 없어요.') : '아직 집계된 풀이가 없어요.'}
        </Text>}
        {rows.slice(0, limit).map(row => <View key={row.exerciseId + ':' + row.questionNumber} style={styles.row}>
          <Text style={styles.heading}>{row.exerciseId === 'daily-memory' ? '그림 기억하기' : worksheetFor(row.exerciseId)?.title ?? row.exerciseId} · {row.questionNumber}번</Text>
          <Text style={styles.text}>정답 {row.correct}건 · 오답 {row.incorrect}건 · 정답률 {Math.round(row.correct / (row.correct + row.incorrect) * 100)}%</Text>
        </View>)}
        {rows.length > limit && <PrimaryButton title="문제 더 보기" onPress={() => setLimit(value => value + pageSize)} />}
      </View>}
      <Toggle title="로그아웃" disabled={busy} onPress={() => { void run(async () => { await authService.logout(); }); }} />
    </View>
  </DetailLayout>;
}

function Toggle({ title, selected, disabled, onPress }: { title: string; selected?: boolean; disabled?: boolean; onPress: () => void }) {
  const styles = useResponsiveTextStyles(sheet);
  return <Pressable accessibilityRole="button" accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.toggle, selected && styles.selected, (pressed || disabled) && styles.dimmed]}>
    <Text style={[styles.toggleLabel, selected && styles.selectedLabel]}>{title}</Text>
  </Pressable>;
}

type Field = { key: string; label: string; maxLength: number; phone?: boolean; password?: boolean };
function AdminForm({ title, fields, busy, onSave }: { title: string; fields: Field[]; busy: boolean; onSave: (values: Record<string, string>) => Promise<boolean> }) {
  const styles = useResponsiveTextStyles(sheet);
  const [values, setValues] = useState<Record<string, string>>({});
  function submit() { void onSave(values).then(saved => { if (saved) setValues({}); }); }
  const controls: ReactNode = fields.map(field => <FormField key={field.key} label={field.label} showLabel
    value={values[field.key] ?? ''} onChangeText={text => setValues(current => ({ ...current, [field.key]: text }))}
    editable={!busy} maxLength={field.maxLength} password={field.password} keyboardType={field.phone ? 'phone-pad' : 'default'} />);
  return <View style={styles.form}>
    <Text accessibilityRole="header" style={styles.heading}>{title}</Text>
    {controls}
    <PrimaryButton title={title} disabled={busy || fields.some(field => !values[field.key]?.trim())} onPress={submit} />
  </View>;
}

const sheet = StyleSheet.create({
  body: { gap: 16, paddingBottom: 18 },
  card: { borderWidth: 1, borderColor: '#D4E0CF', borderRadius: 18, padding: 16, gap: 13, backgroundColor: '#F1F6EF' },
  form: { gap: 9, paddingVertical: 8 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 29, color: colors.ink },
  text: { fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: colors.body },
  toggle: { minHeight: 46, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#B7C9B1', alignSelf: 'flex-start', backgroundColor: '#FFFFFF', maxWidth: '100%' },
  toggleLabel: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: '#23543A' },
  selected: { backgroundColor: '#23543A', borderColor: '#23543A' },
  selectedLabel: { color: '#FFFFFF' },
  dimmed: { opacity: 0.55 },
  row: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 12, gap: 6 },
});
