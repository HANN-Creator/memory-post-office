import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { DanceAlongScreen } from '../screens/DanceAlongScreen';
import { DanceCompleteScreen } from '../screens/ActivityCompleteScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#FFFDF8' } }}>
    <Stack.Screen name="HomeOverview" component={HomeScreen} />
    <Stack.Screen name="DanceAlong" component={DanceAlongScreen} />
    <Stack.Screen name="DanceComplete" component={DanceCompleteScreen} />
  </Stack.Navigator>;
}
