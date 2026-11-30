import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ActivityId } from '../data/activities';
import type { ActivityCompletion } from '../data/exercises';

export type HomeStackParamList = {
  HomeOverview: undefined;
  DanceAlong: undefined;
  DanceComplete: undefined;
};

export type ActivityStackParamList = {
  Activities: undefined;
  ActivityDetail: { id: ActivityId };
  WorksheetLibrary: { id: ActivityId };
  WorksheetPlay: { id: string };
  DailyPractice: { id: string; review?: boolean; checkpoint?: number; originalFinishedThisSession?: boolean };
  PictureMatch: undefined;
  ActivityPlay: { id: ActivityId; startExerciseId?: string };
  ActivityComplete: ActivityCompletion;
  HandExercise: undefined;
  AttentionLessons: undefined;
  AlternatingHands: undefined;
  RpsColoring: undefined;
  GostopScore: undefined;
  SpatialLessons: undefined;
  ShapeConnect: undefined;
  FlowerShadow: undefined;
};

export type MainTabParamList = {
  Home: NavigatorScreenParams<HomeStackParamList> | undefined;
  History: undefined;
  Activity: NavigatorScreenParams<ActivityStackParamList> | undefined;
  Profile: undefined;
};

export type FeatureKey = 'membership';

export type RootStackParamList = {
  Welcome: undefined;
  Story: { step: number };
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  Feature: { feature: FeatureKey };
  Account: undefined;
  CompletedActivities: undefined;
  FamilySharing: { entry: 'receive' } | undefined;
  Help: undefined;
  Checkout: undefined;
  Orders: undefined;
  OrderDetail: { id: string };
};

export type MainTabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, T>,
  MainTabScreenProps<'Home'>
>;

export type ActivityStackScreenProps<T extends keyof ActivityStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<ActivityStackParamList, T>,
  MainTabScreenProps<'Activity'>
>;
