import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { WalkProvider } from '../features/walk/WalkContext';
import { WalkPrepareScreen } from '../screens/WalkPrepareScreen';
import { WalkNearbyScreen } from '../screens/WalkNearbyScreen';
import { WalkPlacePickerScreen } from '../screens/WalkPlacePickerScreen';
import { WalkRoutesScreen } from '../screens/WalkRoutesScreen';
import { WalkSessionScreen } from '../screens/WalkSessionScreen';
import { WalkCompleteScreen } from '../screens/WalkCompleteScreen';
import type { WalkStackParamList } from './types';

const Stack = createNativeStackNavigator<WalkStackParamList>();
export function WalkNavigator() {
  return <WalkProvider><Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#F8F7F2' } }}>
    <Stack.Screen name="WalkPrepare" component={WalkPrepareScreen} />
    <Stack.Screen name="WalkNearby" component={WalkNearbyScreen} />
    <Stack.Screen name="WalkPlacePicker" component={WalkPlacePickerScreen} />
    <Stack.Screen name="WalkRoutes" component={WalkRoutesScreen} />
    <Stack.Screen name="WalkSession" component={WalkSessionScreen} />
    <Stack.Screen name="WalkComplete" component={WalkCompleteScreen} options={{ gestureEnabled: false }} />
  </Stack.Navigator></WalkProvider>;
}
