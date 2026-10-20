import { Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';
import Constants from 'expo-constants';

// Standalone Android must not mount Google Maps without its native API key.
export const nativeMapsAvailable = Platform.OS === 'ios' || (Platform.OS === 'android'
  && (isRunningInExpoGo() || Constants.expoConfig?.extra?.maps?.androidConfigured === true));
