import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivitiesScreen } from '../screens/ActivitiesScreen';
import { ActivityDetailScreen } from '../screens/ActivityDetailScreen';
import { WorksheetLibraryScreen } from '../screens/WorksheetLibraryScreen';
import { WorksheetPlayScreen } from '../screens/WorksheetPlayScreen';
import { DailyPracticeScreen } from '../screens/DailyPracticeScreen';
import { PictureMatchScreen } from '../screens/PictureMatchScreen';
import { ActivityPlayScreen } from '../screens/ActivityPlayScreen';
import { ActivityCompleteScreen } from '../screens/ActivityCompleteScreen';
import { AttentionLessonsScreen } from '../screens/AttentionLessonsScreen';
import { RpsColoringScreen } from '../screens/RpsColoringScreen';
import { GostopScoreScreen } from '../screens/GostopScoreScreen';
import { SpatialLessonsScreen } from '../screens/SpatialLessonsScreen';
import { ShapeConnectScreen } from '../screens/ShapeConnectScreen';
import { FlowerShadowScreen } from '../screens/FlowerShadowScreen';
import type { ActivityStackParamList } from './types';

const Stack = createNativeStackNavigator<ActivityStackParamList>();

export function ActivityNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#FFFDF8' } }}>
    <Stack.Screen name="Activities" component={ActivitiesScreen} />
    <Stack.Screen name="ActivityDetail" component={ActivityDetailScreen} />
    <Stack.Screen name="WorksheetLibrary" component={WorksheetLibraryScreen} />
    <Stack.Screen name="WorksheetPlay" component={WorksheetPlayScreen} />
    <Stack.Screen name="DailyPractice" component={DailyPracticeScreen} />
    <Stack.Screen name="PictureMatch" component={PictureMatchScreen} />
    <Stack.Screen name="ActivityPlay" component={ActivityPlayScreen} />
    <Stack.Screen name="ActivityComplete" component={ActivityCompleteScreen} />
    <Stack.Screen name="AttentionLessons" component={AttentionLessonsScreen} />
    <Stack.Screen name="RpsColoring" component={RpsColoringScreen} />
    <Stack.Screen name="GostopScore" component={GostopScoreScreen} />
    <Stack.Screen name="SpatialLessons" component={SpatialLessonsScreen} />
    <Stack.Screen name="ShapeConnect" component={ShapeConnectScreen} />
    <Stack.Screen name="FlowerShadow" component={FlowerShadowScreen} />
  </Stack.Navigator>;
}
