import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useWalk } from './WalkContext';
import { locateMapPosition } from './mapLocation';
import { buildRoadRecommendations, roadConditionsKey, RoadRouteError } from './roadRoutes';
import { checkRoadRouting, fetchRoadLeg } from './roadRoutingApi';
import { withDeadline } from '../../utils/async';

export function useRoadRecommendations() {
  const { plan, selectedPlaces, selectedAvoidPlaces, roadRecommendation, setRoadRecommendation, setSelectedId } = useWalk();
  const input = { plan, visits: selectedPlaces, avoids: selectedAvoidPlaces };
  const key = roadConditionsKey(input);
  const active = useRef<AbortController | null>(null);
  const [stage, setStage] = useState<'idle' | 'connecting' | 'locating' | 'routing'>('idle');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [error, setError] = useState('');
  const busy = stage !== 'idle';
  const cancel = useCallback(() => {
    active.current?.abort(); active.current = null; setStage('idle');
  }, []);
  useEffect(() => {
    if (!busy) return;
    const started = Date.now();
    setElapsedSeconds(0);
    const timer = setInterval(() => setElapsedSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [busy]);
  useFocusEffect(useCallback(() => {
    setError('');
    const subscription = AppState.addEventListener('change', state => { if (state === 'background') cancel(); });
    return () => { subscription.remove(); cancel(); };
  }, [key, cancel]));
  async function refresh() {
    if (active.current) return;
    const controller = new AbortController(); active.current = controller;
    setStage('connecting'); setElapsedSeconds(0); setError(''); setSelectedId(null); setRoadRecommendation(null);
    try {
      // Wake a sleeping cloud service before starting the bounded GPS/route search.
      await checkRoadRouting(controller.signal);
      if (active.current !== controller || controller.signal.aborted) return;
      setStage('locating');
      const result = await withDeadline(async signal => {
        const position = await locateMapPosition(signal, true);
        if (!position || Date.now() - position.timestamp > 120000 || position.timestamp > Date.now() + 10000)
          throw new RoadRouteError('LOCATION_STALE', '현재 위치를 다시 확인해 주세요.');
        if (signal.aborted || active.current !== controller) throw new Error('취소된 요청입니다.');
        setStage('routing');
        return buildRoadRecommendations(input, position, fetchRoadLeg, signal);
      }, controller.signal, 60000);
      if (active.current === controller && !controller.signal.aborted) setRoadRecommendation(result);
    } catch (failure) {
      if (active.current === controller && !controller.signal.aborted) setError(failure instanceof Error ? failure.message : '산책길을 찾지 못했어요. 다시 시도해 주세요.');
    } finally {
      if (active.current === controller) { active.current = null; setStage('idle'); }
    }
  }
  return { input, result: roadRecommendation?.conditionsKey === key ? roadRecommendation : null,
    busy, stage, elapsedSeconds, error, refresh, cancel };
}
