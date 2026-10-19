import { useCallback, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { locateMapPosition } from './mapLocation';
import { createMapController } from './mapController';

export function useMapLocation() {
  const [controller] = useState(() => createMapController(locateMapPosition));
  const state = useSyncExternalStore(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
  useFocusEffect(useCallback(() => {
    // Existing permission can be reused; only the explicit location button opens a new prompt.
    void controller.refresh(false);
    const subscription = AppState.addEventListener('change', status => {
      if (status === 'background') controller.cancel();
      else if (status === 'active') void controller.refresh(false);
    });
    return () => { subscription.remove(); controller.cancel(); };
  }, [controller]));
  return { ...state, refresh: () => controller.refresh(true) };
}
