import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ActivityId } from '../data/activities';
import type { ActivityCompletion } from '../data/exercises';
import type { WalkPlaceKind } from '../features/walk/places';

export type HomeStackParamList = {
  HomeOverview: undefined;
  Activities: undefined;
  ActivityDetail: { id: ActivityId };
  WorksheetLibrary: { id: ActivityId };
  WorksheetPlay: { id: string };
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
  Album: undefined;
  Profile: undefined;
};

export type FeatureKey = 'membership';

export type WalkStackParamList = {
  WalkPrepare: undefined;
  WalkNearby: undefined;
  WalkPlacePicker: { kind: WalkPlaceKind };
  WalkRoutes: undefined;
  WalkSession: { courseId: string };
  WalkComplete: { courseId: string; seconds: number };
};

export type RootStackParamList = {
  Story: { step: number };
  Login: undefined;
  Signup: undefined;
  Recovery: undefined;
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  Feature: { feature: FeatureKey };
  Walk: undefined;
  Postcard: { id: string };
  PostcardEditor: { id?: string; draft?: { title: string; message: string; theme: 'postoffice' | 'walk' | 'activities' } } | undefined;
  History: undefined;
  Account: undefined;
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

export type WalkScreenProps<T extends keyof WalkStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<WalkStackParamList, T>,
  NativeStackScreenProps<RootStackParamList, 'Walk'>
>;
