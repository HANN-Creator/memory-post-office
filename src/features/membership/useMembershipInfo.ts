import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { dataService } from '../../services/data';
import { useSession } from '../../services/session';
import { authErrorMessage } from '../../services/auth';
export function useMembershipInfo() {
  const session = useSession();
  const [plan, setPlan] = useState<Awaited<ReturnType<typeof dataService.plans>>[number] | null>(null);
  const [membership, setMembership] = useState<Awaited<ReturnType<typeof dataService.membership>> | null>(null);
  const [busy, setBusy] = useState(true); const [notice, setNotice] = useState(''); const [revision, setRevision] = useState(0);
  useFocusEffect(useCallback(() => {
    let active = true; setBusy(true); setNotice(''); setPlan(null); setMembership(null);
    Promise.all([dataService.plans(), session ? dataService.membership() : Promise.resolve(null)])
      .then(([plans, current]) => { if (active) { setPlan(plans[0] ?? null); setMembership(current); } })
      .catch(error => { if (active) setNotice(authErrorMessage(error)); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [session, revision]));
  return { plan, membership, busy, notice, reload: () => setRevision(value => value + 1) };
}
