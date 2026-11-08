import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { ActivitiesScreen } from '../screens/ActivitiesScreen';
import { ActivityDetailScreen } from '../screens/ActivityDetailScreen';
import { PictureMatchScreen } from '../screens/PictureMatchScreen';
import { ActivityPlayScreen } from '../screens/ActivityPlayScreen';
import { ActivityCompleteScreen } from '../screens/ActivityCompleteScreen';
import { WorksheetLibraryScreen } from '../screens/WorksheetLibraryScreen';
import { WorksheetScreen } from '../screens/WorksheetScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#FFFDF8' } }}>
    <Stack.Screen name="HomeOverview" component={HomeScreen} />
    <Stack.Screen name="Activities" component={ActivitiesScreen} />
    <Stack.Screen name="ActivityDetail" component={ActivityDetailScreen} />
    <Stack.Screen name="PictureMatch" component={PictureMatchScreen} />
    <Stack.Screen name="ActivityPlay" component={ActivityPlayScreen} />
    <Stack.Screen name="ActivityComplete" component={ActivityCompleteScreen} />
    <Stack.Screen name="WorksheetLibrary" component={WorksheetLibraryScreen} />
    <Stack.Screen name="Worksheet" component={WorksheetScreen} />
  </Stack.Navigator>;
}
