import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// Base URL of the SYMPACT backend (see /backend). Override at build/run time
// with EXPO_PUBLIC_API_URL, or by editing "extra.apiUrl" in app.json.
// Android emulators can't reach "localhost" of the host machine, hence the
// 10.0.2.2 alias fallback below.
function resolveApiUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL;
  if (fromEnv) return fromEnv;
  const fromConfig = Constants.expoConfig?.extra?.apiUrl as string | undefined;
  return fromConfig || 'http://localhost:5000/api';
}

export const API_URL = resolveApiUrl();
export const TOKEN_KEY = 'sympact_token';

export const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function setAuthToken(token: string | null) {
  if (token) {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } else {
    await AsyncStorage.removeItem(TOKEN_KEY);
  }
}

export async function getAuthToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

/** Extracts a human-readable message from a backend error response. */
export function apiErrorMessage(err: any, fallback: string) {
  return err?.response?.data?.message || err?.message || fallback;
}
