/**
 * Design tokens — port 1:1 from the MiTerapia AI prototype.
 * Values must stay identical: they define the entire visual language.
 */

export type ThemeTokens = {
  bg: string;
  bgSubtle: string;
  surface: string;
  surfaceSubtle: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  border: string;
  borderStrong: string;
  primary: string;
  primaryHover: string;
  primaryTint: string;
  sage: string;
  sageTint: string;
  coral: string;
  coralTint: string;
};

export const lightTokens: ThemeTokens = {
  bg: '#FAF7F2',
  bgSubtle: '#F2EDE5',
  surface: '#FFFFFF',
  surfaceSubtle: '#F5F1EA',
  text: '#2A2330',
  textMuted: '#6B6472',
  textSubtle: '#9B94A3',
  border: 'rgba(42,35,48,0.08)',
  borderStrong: 'rgba(42,35,48,0.14)',
  primary: '#6B5B95',
  primaryHover: '#5A4C80',
  primaryTint: 'rgba(107,91,149,0.08)',
  sage: '#9BAB96',
  sageTint: 'rgba(155,171,150,0.15)',
  coral: '#E8A598',
  coralTint: 'rgba(232,165,152,0.18)',
};

export const darkTokens: ThemeTokens = {
  bg: '#1A1823',
  bgSubtle: '#13111B',
  surface: '#26222E',
  surfaceSubtle: '#2F2B38',
  text: '#F5F1EA',
  textMuted: '#B5AEBD',
  textSubtle: '#7A7486',
  border: 'rgba(245,241,234,0.08)',
  borderStrong: 'rgba(245,241,234,0.14)',
  primary: '#9B8ACC',
  primaryHover: '#AC9CD9',
  primaryTint: 'rgba(155,138,204,0.14)',
  sage: '#A8B8A3',
  sageTint: 'rgba(168,184,163,0.16)',
  coral: '#F2B4A7',
  coralTint: 'rgba(242,180,167,0.18)',
};

/**
 * Platform shadows are specified in RN-native form (iOS) and elevation (Android).
 * Web uses boxShadow; we export both so screens can pick.
 */
export const lightShadow = {
  shadowColor: '#2A2330',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.06,
  shadowRadius: 24,
  elevation: 2,
};

export const lightShadowLg = {
  shadowColor: '#2A2330',
  shadowOffset: { width: 0, height: 24 },
  shadowOpacity: 0.08,
  shadowRadius: 48,
  elevation: 6,
};

export const darkShadow = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.4,
  shadowRadius: 24,
  elevation: 4,
};

export const darkShadowLg = {
  shadowColor: '#000000',
  shadowOffset: { width: 0, height: 24 },
  shadowOpacity: 0.5,
  shadowRadius: 48,
  elevation: 8,
};
