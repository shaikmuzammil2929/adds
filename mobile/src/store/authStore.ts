import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { SupportedLang } from '../i18n/translations';

export interface UserSession {
  id: string;
  username: string;
  displayName: string;
  email?: string | null;
  phone?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  role: string;
  language: SupportedLang;
  isVerified: boolean;
  categories: string[];
}

interface AuthState {
  user: UserSession | null;
  accessToken: string | null;
  language: SupportedLang;
  coinBalance: number;
  setSession: (user: UserSession, token: string) => Promise<void>;
  setLanguage: (lang: SupportedLang) => void;
  setCoinBalance: (coins: number) => void;
  clearSession: () => Promise<void>;
  hydrate: () => Promise<void>;
}

async function saveItem(key: string, value: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }
  return SecureStore.getItemAsync(key);
}

async function removeItem(key: string) {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: null,
  language: 'en',
  coinBalance: 0,
  setSession: async (user, token) => {
    await saveItem('tf_token', token);
    await saveItem('tf_user', JSON.stringify(user));
    set({ user, accessToken: token, language: (user.language as SupportedLang) || 'en' });
  },
  setLanguage: (language) => set({ language }),
  setCoinBalance: (coinBalance) => set({ coinBalance }),
  clearSession: async () => {
    await removeItem('tf_token');
    await removeItem('tf_user');
    set({ user: null, accessToken: null, coinBalance: 0 });
  },
  hydrate: async () => {
    const [token, rawUser] = await Promise.all([getItem('tf_token'), getItem('tf_user')]);
    if (token && rawUser) {
      try {
        const user = JSON.parse(rawUser) as UserSession;
        set({ user, accessToken: token, language: (user.language as SupportedLang) || 'en' });
      } catch {
        // ignore corrupted cache
      }
    }
  },
}));
