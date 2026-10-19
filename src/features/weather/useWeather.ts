import { useCallback, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { fetchWeather } from './weather';
import { locateWeatherPlace } from './location';
import { createWeatherController } from './controller';

export function useWeather() {
  const [controller] = useState(() => createWeatherController({ locate: locateWeatherPlace, fetch: fetchWeather }));
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);

  useFocusEffect(useCallback(() => {
    void controller.refresh();
    // Check freshness frequently so network duration does not turn a 15-minute refresh into 30 minutes.
    const timer = setInterval(() => { if (AppState.currentState === 'active') void controller.refresh(); }, 60000);
    const subscription = AppState.addEventListener('change', status => {
      if (status === 'active') void controller.refresh();
      // iOS permission dialogs temporarily make the app inactive; keep that request alive.
      else if (status === 'background') controller.cancel();
    });
    return () => { clearInterval(timer); subscription.remove(); controller.cancel(); };
  }, [controller]));

  return { ...state, loading: state.phase !== 'idle', useCurrentLocation: controller.useCurrentLocation, cancel: controller.cancel };
}
