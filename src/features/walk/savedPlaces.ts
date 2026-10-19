import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';
import { createPlacesStore } from './places';

export const savedPlaces = createPlacesStore(AsyncStorage, randomUUID);
