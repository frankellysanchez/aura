import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import {
  darkShadow,
  darkShadowLg,
  darkTokens,
  lightShadow,
  lightShadowLg,
  lightTokens,
  type ThemeTokens,
} from './tokens';

export type ThemeMode = 'system' | 'light' | 'dark';

type ThemeShape = {
  t: ThemeTokens;
  dark: boolean;
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  shadow: typeof lightShadow;
  shadowLg: typeof lightShadowLg;
};

const STORAGE_KEY = 'miterapia:theme-mode';
const ThemeCtx = createContext<ThemeShape | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [hydrated, setHydrated] = useState(false);

  // Load persisted preference on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw === 'light' || raw === 'dark' || raw === 'system') {
          setModeState(raw);
        }
      })
      .finally(() => setHydrated(true));
  }, []);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    // Fire-and-forget persist — don't block UI if storage is slow
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const dark =
    mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

  const value = useMemo<ThemeShape>(
    () => ({
      t: dark ? darkTokens : lightTokens,
      dark,
      mode,
      setMode,
      shadow: dark ? darkShadow : lightShadow,
      shadowLg: dark ? darkShadowLg : lightShadowLg,
    }),
    [dark, mode, setMode]
  );

  // Wait for hydration so the first paint matches the persisted choice
  if (!hydrated) return null;

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme(): ThemeShape {
  const v = useContext(ThemeCtx);
  if (!v) throw new Error('useTheme must be used inside <ThemeProvider>');
  return v;
}
