import { useEffect, useEffectEvent } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { roundFeedbackDelayMs } from '../data/practiceSequence';

export function useAfterRoundFeedback(ready: boolean, complete: () => void) {
  const focused = useIsFocused();
  const finish = useEffectEvent(complete);

  useEffect(() => {
    if (!focused || !ready) return;
    const timer = setTimeout(() => finish(), roundFeedbackDelayMs);
    return () => clearTimeout(timer);
  }, [focused, ready]);
}
