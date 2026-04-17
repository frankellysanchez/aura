import React, { createContext, useContext, useMemo } from 'react';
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

type ThemeShape = {
  t: ThemeTokens;
  dark: boolean;
  shadow: typeof lightShadow;
  shadowLg: typeof lightShadowLg;
};

const ThemeCtx = createContext<ThemeShape | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';

  const value = useMemo<ThemeShape>(
    () => ({
      t: dark ? darkTokens : lightTokens,
      dark,
      shadow: dark ? darkShadow : lightShadow,
      shadowLg: dark ? darkShadowLg : lightShadowLg,
    }),
    [dark]
  );

  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export function useTheme(): ThemeShape {
  const v = useContext(ThemeCtx);
  if (!v) throw new Error('useTheme must be used inside <ThemeProvider>');
  return v;
}
