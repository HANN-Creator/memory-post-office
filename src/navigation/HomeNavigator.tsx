import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../screens/HomeScreen';
import { ActivitiesScreen } from '../screens/ActivitiesScreen';
import { ActivityDetailScreen } from '../screens/ActivityDetailScreen';
import { WorksheetLibraryScreen } from '../screens/WorksheetLibraryScreen';
import { WorksheetPlayScreen } from '../screens/WorksheetPlayScreen';
import { PictureMatchScreen } from '../screens/PictureMatchScreen';
import { ActivityPlayScreen } from '../screens/ActivityPlayScreen';
import { ActivityCompleteScreen } from '../screens/ActivityCompleteScreen';
import { HandExerciseScreen } from '../screens/HandExerciseScreen';
import { AttentionLessonsScreen } from '../screens/AttentionLessonsScreen';
import { AlternatingHandsScreen } from '../screens/AlternatingHandsScreen';
import { RpsColoringScreen } from '../screens/RpsColoringScreen';
import { GostopScoreScreen } from '../screens/GostopScoreScreen';
import { SpatialLessonsScreen } from '../screens/SpatialLessonsScreen';
import { ShapeConnectScreen } from '../screens/ShapeConnectScreen';
import { FlowerShadowScreen } from '../screens/FlowerShadowScreen';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

export function HomeNavigator() {
  return <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: '#FFFDF8' } }}>
    <Stack.Screen name="HomeOverview" component={HomeScreen} />
    <Stack.Screen name="Activities" component={ActivitiesScreen} />
    <Stack.Screen name="ActivityDetail" component={ActivityDetailScreen} />
    <Stack.Screen name="WorksheetLibrary" component={WorksheetLibraryScreen} />
    <Stack.Screen name="WorksheetPlay" component={WorksheetPlayScreen} />
    <Stack.Screen name="PictureMatch" component={PictureMatchScreen} />
    <Stack.Screen name="ActivityPlay" component={ActivityPlayScreen} />
    <Stack.Screen name="ActivityComplete" component={ActivityCompleteScreen} />
    <Stack.Screen name="HandExercise" component={HandExerciseScreen} />
    <Stack.Screen name="AttentionLessons" component={AttentionLessonsScreen} />
    <Stack.Screen name="AlternatingHands" component={AlternatingHandsScreen} />
    <Stack.Screen name="RpsColoring" component={RpsColoringScreen} />
    <Stack.Screen name="GostopScore" component={GostopScoreScreen} />
    <Stack.Screen name="SpatialLessons" component={SpatialLessonsScreen} />
    <Stack.Screen name="ShapeConnect" component={ShapeConnectScreen} />
    <Stack.Screen name="FlowerShadow" component={FlowerShadowScreen} />
  </Stack.Navigator>;
}
