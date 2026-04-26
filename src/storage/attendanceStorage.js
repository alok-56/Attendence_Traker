import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEY } from '../constants';

export async function getRecords() {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveRecord(record) {
  try {
    const existing = await getRecords();
    const updated = [record, ...existing];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    throw new Error('Failed to save attendance record');
  }
}

export async function clearRecords() {
  await AsyncStorage.removeItem(STORAGE_KEY);
}